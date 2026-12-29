"use client";
import { Mail } from "lucide-react";
import { useEffect, useState } from "react";
import { authMessage } from "../../lib/authMessages";
import { supabaseBrowser } from "../../lib/supabase";
import { BODY, FONT_DISPLAY, GREEN, GREEN_SOFT, TEXT } from "../../lib/tokens";
import { Button } from "../ui/Button";
import { AuthError, AuthStyles, SwitchLine } from "./AuthUi";

const WAIT = 60; // o Supabase só aceita um novo envio por minuto
const INBOX = [
  [/@(gmail|googlemail)\.com$/i, "https://mail.google.com/"],
  [/@(outlook|hotmail|live|msn)\./i, "https://outlook.live.com/mail/"],
  [/@(yahoo|ymail)\./i, "https://mail.yahoo.com/"],
  [/@(icloud|me|mac)\.com$/i, "https://www.icloud.com/mail"],
];

const CSS = `
.vda-check { min-height: 100vh; min-height: 100dvh; box-sizing: border-box; padding: 48px 80px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 20px; text-align: center; background: ${GREEN_SOFT}; font-family: ${FONT_DISPLAY}; }
.vda-check-icon { display: flex; padding: 28px; border-radius: 999px; background: #fff; }
.vda-check h1 { margin: 0; font-weight: 800; font-size: 40px; line-height: 1.2; letter-spacing: -0.01em; color: ${TEXT}; }
.vda-check-text { margin: 0; max-width: 560px; font-size: 18px; line-height: 28px; color: ${BODY}; overflow-wrap: anywhere; }
.vda-check-btns { display: flex; gap: 12px; }
@media (max-width: 768px) {
  .vda-check { padding: 32px; gap: 16px; }
  .vda-check h1 { font-weight: 700; font-size: 28px; }
  .vda-check-text { font-size: 14px; line-height: 1.4; }
  .vda-check-btns { flex-direction: column; align-self: stretch; }
}
`;

/** Conta criada por e-mail, esperando a confirmação. A sessão chega sozinha se o link for aberto neste navegador. */
export function VerifiqueEmail({ email, onOther, onLogin }) {
  const [wait, setWait] = useState(0);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const inbox = INBOX.find(([re]) => re.test(email || ""))?.[1];

  useEffect(() => {
    if (!wait) return undefined;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const resend = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const { error } = await supabaseBrowser().auth.resend({ type: "signup", email, options: { emailRedirectTo: window.location.origin } });
      setMsg(error ? { error: authMessage(error.message) } : { ok: "Enviamos de novo. Veja também a caixa de spam." });
      if (!error) setWait(WAIT);
    } catch {
      setMsg({ error: "Sem conexão. Tente de novo." });
    }
    setBusy(false);
  };

  return (
    <main className="vda-check">
      <AuthStyles />
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <span className="vda-check-icon"><Mail size={48} strokeWidth={2} color={GREEN} aria-hidden="true" /></span>
      <h1>Verifique seu e-mail</h1>
      <p className="vda-check-text">Enviamos um link de confirmação para {email ? <strong style={{ fontWeight: 600 }}>{email}</strong> : "o e-mail do seu cadastro"}. Clique nele para ativar a conta.</p>
      <div className="vda-check-btns">
        {inbox && <Button onClick={() => window.open(inbox, "_blank", "noopener")}>Abrir app de e-mail</Button>}
        {email && <Button variant={inbox ? "outline" : "primary"} disabled={busy || wait > 0} onClick={resend}>{busy ? "Enviando..." : wait > 0 ? `Reenviar em ${wait}s` : "Reenviar e-mail"}</Button>}
      </div>
      {msg?.ok && <p role="status" style={{ margin: 0, fontSize: 14, color: GREEN }}>{msg.ok}</p>}
      <AuthError>{msg?.error}</AuthError>
      <button type="button" className="vda-link" style={{ margin: "8px 0" }} onClick={onOther}>Usar outro e-mail</button>
      <SwitchLine text="Já confirmou?" action="Entrar" onClick={onLogin} />
    </main>
  );
}
