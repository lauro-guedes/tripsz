"use client";
import { useState } from "react";
import { EMAIL_RE } from "../../lib/authMessages";
import { supabaseBrowser } from "../../lib/supabase";
import { Button } from "../ui/Button";
import { useIsMobile } from "../ui/useIsMobile";
import { AuthField, AuthShell, SwitchLine } from "./AuthUi";

export function EsqueciSenha({ initialEmail = "", onLogin, onBack, onHome }) {
  const mobile = useIsMobile();
  const [email, setEmail] = useState(initialEmail);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (ev) => {
    ev.preventDefault();
    if (sending) return;
    const mail = email.trim();
    if (!EMAIL_RE.test(mail)) return setError("Digite um e-mail válido.");
    setError(null);
    setSending(true);
    try {
      await supabaseBrowser().auth.resetPasswordForEmail(mail, { redirectTo: `${window.location.origin}/redefinir-senha` });
    } catch {
      // Por segurança, não confirmamos se o e-mail existe ou não na base: a mensagem é sempre a mesma.
    }
    setSending(false);
    setSent(true);
  };

  const back = mobile ? <Button variant="secondaryMuted" fullWidth onClick={onLogin}>Voltar para entrar</Button> : <SwitchLine text="Lembrou?" action="Voltar para entrar" onClick={onLogin} />;
  return (
    <AuthShell
      title={sent ? "Confira seu e-mail" : "Esqueceu a senha?"}
      subtitle={sent ? <span role="status">Se <strong style={{ overflowWrap: "anywhere" }}>{email.trim()}</strong> estiver cadastrado, enviamos um link para criar uma nova senha. Veja também a caixa de spam.</span> : "Informe seu e-mail e enviaremos um link para criar uma nova."}
      topTitle="Recuperar senha"
      close
      onBack={onBack}
      onHome={onHome}
    >
      <form className="vda-auth-form" noValidate onSubmit={submit}>
        {!sent && <AuthField label="E-mail" type="email" name="email" autoComplete="email" autoCapitalize="none" placeholder="voce@email.com" value={email} error={error} onChange={(e) => setEmail(e.target.value)} />}
        <div className="vda-auth-actions">
          {sent ? <Button key="outro" variant="secondary" fullWidth onClick={() => setSent(false)}>Enviar de novo</Button> : <Button key="enviar" type="submit" fullWidth disabled={sending}>{sending ? "Enviando..." : "Enviar link"}</Button>}
          {mobile && back}
        </div>
      </form>
      {!mobile && back}
    </AuthShell>
  );
}
