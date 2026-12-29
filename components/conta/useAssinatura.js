"use client";
import { useEffect, useState } from "react";
import { authFetch } from "../../lib/authFetch";
import { checkPassportAccess } from "../../lib/passportAccess";
import { planPriceLabel } from "../../lib/plans";
import { supabaseBrowser } from "../../lib/supabase";

const dayMonthYear = (d) => d.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });

/** Dados e ações da assinatura, usados pelo site (AssinaturaSite) e pelo app (MinhaAssinatura). `access` nulo = carregando. */
export function useAssinatura() {
  const [user, setUser] = useState({ name: "", avatar: null });
  const [access, setAccess] = useState(null);
  const [canceling, setCanceling] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [checkoutPlan, setCheckoutPlan] = useState(null);
  const [error, setError] = useState(null);
  const [invoices, setInvoices] = useState(null);

  const load = async () => {
    const acc = await checkPassportAccess();
    setAccess(acc);
    const supabase = supabaseBrowser();
    const { data: userData } = await supabase.auth.getUser();
    setUser({ name: userData.user?.user_metadata?.name || userData.user?.email || "", avatar: userData.user?.user_metadata?.avatar_url || null });

    if (acc.userId) {
      try {
        const res = await authFetch(`/api/subscribe/invoices?userId=${acc.userId}`);
        const data = await res.json();
        setInvoices(res.ok ? data.invoices : []);
      } catch {
        setInvoices([]);
      }
    }
  };

  useEffect(() => {
    load();
  }, []);

  const requestCancel = async (fallback) => {
    const res = await authFetch("/api/subscribe/cancel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: access.userId }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || fallback);
  };

  /** Cancela a assinatura. Devolve true se deu certo. */
  const cancel = async () => {
    setCanceling(true);
    setError(null);
    try {
      await requestCancel("Não foi possível cancelar.");
      await load();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setCanceling(false);
    }
  };

  // Trocar de plano hoje funciona cancelando o antigo e criando um novo —
  // o Mercado Pago não tem uma troca direta de valor/frequência numa
  // assinatura já ativa, então esse é o jeito real de fazer isso.
  const switchPlan = async (newPlan) => {
    setSwitching(true);
    setError(null);
    try {
      await requestCancel("Não foi possível cancelar o plano atual.");
      setCheckoutPlan(newPlan);
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setSwitching(false);
    }
  };

  const sub = access?.subscription;
  const isPix = sub?.payment_method_id === "pix";
  const isStore = sub?.payment_method_id === "apple" || sub?.payment_method_id === "google"; // comprada no app: gerenciada na loja
  // Próxima cobrança estimada a partir da data de início — o Mercado Pago
  // não devolve essa data pronta pra gente exibir, então calculamos com
  // base na frequência do plano (mensal = +1 mês, anual = +1 ano).
  const nextBilling = !isPix && sub?.created_at
    ? (() => {
        const d = new Date(sub.created_at);
        if (sub.plan === "annual") d.setFullYear(d.getFullYear() + 1);
        else d.setMonth(d.getMonth() + 1);
        return dayMonthYear(d);
      })()
    : null;

  return {
    user, access, sub, invoices, error, setError, load, canceling, cancel, switching, switchPlan, checkoutPlan, setCheckoutPlan,
    isPix, isStore, nextBilling,
    price: planPriceLabel(sub?.plan),
    storeName: sub?.payment_method_id === "apple" ? "App Store" : "Google Play",
    storeUrl: sub?.payment_method_id === "apple" ? "https://apps.apple.com/account/subscriptions" : "https://play.google.com/store/account/subscriptions",
    validUntil: sub?.current_period_end ? dayMonthYear(new Date(`${sub.current_period_end}T12:00:00`)) : null,
  };
}
