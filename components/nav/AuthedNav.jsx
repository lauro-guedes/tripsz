"use client";
import { authFetch } from "../../lib/authFetch";
import { fetchCompanionRequests } from "../../lib/companionsClient";
import { getSocialNotifications } from "../../lib/socialClient";
import { supabaseBrowser } from "../../lib/supabase";
import { FONT_DISPLAY, FONT_MONO, GOLD, GOLD_BG, GREEN, TEXT } from "../../lib/tokens";
import { press } from "../ui/press";
import { Wordmark } from "../ui/Wordmark";
import { useEffect, useState } from "react";
import { isNativeApp } from "../../lib/nativeApp";
import { Bell } from "lucide-react";
import { SiteNav } from "./SiteNav";

export { AvatarCircle } from "./AvatarCircle";

/** Topo das telas da conta. No site é o SiteNav; no app, a logo e o sino. */
export function AuthedNav({ active, userName, userAvatar, onNavigate, onLogout }) {
  // Quantos avisos de "te marcaram em um jogo" esperam resposta (bolinha vermelha na foto).
  const [notifCount, setNotifCount] = useState(0);
  useEffect(() => {
    let alive = true;
    const load = () => Promise.all([fetchCompanionRequests(), isNativeApp() ? getSocialNotifications() : null]).then(([c, soc]) => {
      if (!alive) return;
      const marks = c && c.ok ? (c.requests || []).length : 0;
      const social = soc && soc.ok ? soc.unread || 0 : 0; // só no app: curtidas, comentários e seguidores novos
      setNotifCount(marks + social);
    }).catch(() => {});
    load();
    window.addEventListener("tripsz:notifs", load);
    return () => {
      alive = false;
      window.removeEventListener("tripsz:notifs", load);
    };
  }, []);

  // País da pessoa: se o perfil ainda não tem, o servidor preenche pelo país da conexão (uma tentativa por sessão do navegador).
  useEffect(() => {
    try {
      if (sessionStorage.getItem("tripsz:auto-country")) return;
      sessionStorage.setItem("tripsz:auto-country", "1");
    } catch {
      /* sem sessionStorage: tenta mesmo assim */
    }
    authFetch("/api/profile/auto-country", { method: "POST" }).catch(() => {});
  }, []);

  // Lembrete de confirmação de e-mail — não bloqueia nada, só avisa e
  // deixa reenviar o link de confirmação.
  const [emailConfirmed, setEmailConfirmed] = useState(true);
  const [userEmailForBanner, setUserEmailForBanner] = useState("");
  const [resendStatus, setResendStatus] = useState("idle"); // idle | sending | sent
  useEffect(() => {
    (async () => {
      const supabase = supabaseBrowser();
      const { data } = await supabase.auth.getUser();
      setEmailConfirmed(!!data.user?.email_confirmed_at);
      setUserEmailForBanner(data.user?.email || "");
    })();
  }, []);
  const handleResendConfirmation = async () => {
    setResendStatus("sending");
    try {
      const supabase = supabaseBrowser();
      await supabase.auth.resend({ type: "signup", email: userEmailForBanner });
    } catch {
      // segue mesmo assim — não é crítico se falhar silenciosamente aqui
    } finally {
      setResendStatus("sent");
    }
  };

  const emailBanner = !emailConfirmed && (
    <div style={{ background: GOLD_BG, borderBottom: `1px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 12, padding: "10px 16px", flexWrap: "wrap" }}>
      <p style={{ fontFamily: FONT_DISPLAY, fontSize: 13, color: GOLD, margin: 0, textAlign: "center" }}>Confirme seu e-mail ({userEmailForBanner}) pra garantir o acesso à sua conta.</p>
      <p {...press(resendStatus === "sending" ? undefined : handleResendConfirmation)} style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 13, color: GOLD, textDecoration: "underline", margin: 0, cursor: resendStatus === "sending" ? "default" : "pointer" }}>
        {resendStatus === "sent" ? "E-mail reenviado ✓" : resendStatus === "sending" ? "Enviando..." : "Reenviar e-mail"}
      </p>
    </div>
  );

  // APP: cabeçalho enxuto (logo + sino). As abas de cima (Jogos, Assinatura...) saíram: o acesso fica no Perfil.
  if (isNativeApp()) {
    return (
      <div>
        <div style={{ background: "#fff", display: "flex", alignItems: "center", justifyContent: "space-between", height: 56, padding: "0 16px", boxSizing: "border-box" }}>
          <div style={{ cursor: "pointer", display: "flex" }} onClick={() => onNavigate("feed")}><Wordmark height={28} /></div>
          <div onClick={() => onNavigate("notificacoes")} role="button" aria-label="Notificações" style={{ position: "relative", width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
            <Bell size={22} color={active === "notificacoes" ? GREEN : TEXT} />
            {notifCount > 0 && <span style={{ position: "absolute", top: 2, right: 2, background: "#ef4444", color: "#fff", border: "2px solid #fff", borderRadius: 999, minWidth: 18, height: 18, padding: "0 4px", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 10, lineHeight: 1 }}>{notifCount > 9 ? "9+" : notifCount}</span>}
          </div>
        </div>
        {emailBanner}
      </div>
    );
  }

  return (
    <>
      <SiteNav active={active} userName={userName} userAvatar={userAvatar} notifCount={notifCount} onNavigate={onNavigate} onLogout={onLogout} />
      {emailBanner}
    </>
  );
}
