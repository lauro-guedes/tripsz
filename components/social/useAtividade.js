"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { getSocialNotifications, markSocialNotificationsSeen } from "../../lib/socialClient";

/** Notificações da rede social. Ao carregar, marca tudo como visto (o sino zera); os itens continuam destacados até sair da tela. */
export function useAtividade() {
  const [state, setState] = useState({ status: "loading", items: [] });
  const alive = useRef(true);
  const retry = useCallback(async () => {
    setState({ status: "loading", items: [] });
    const r = await getSocialNotifications();
    if (!alive.current) return;
    if (!r.ok) return setState({ status: "error", items: [] });
    setState({ status: "ready", items: r.items });
    if (r.unread > 0) {
      await markSocialNotificationsSeen();
      window.dispatchEvent(new Event("tripsz:notifs")); // o sino atualiza o contador
    }
  }, []);
  useEffect(() => {
    alive.current = true;
    retry();
    return () => { alive.current = false; };
  }, [retry]);
  /** Muda um item depois de uma ação; `null` tira da lista. */
  const patch = (id, changes) => setState((st) => ({ ...st, items: changes ? st.items.map((n) => (n.id === id ? { ...n, ...changes } : n)) : st.items.filter((n) => n.id !== id) }));
  return { ...state, patch, retry };
}
