"use client";
import { useState } from "react";
import { signInWithGoogle } from "@/lib/nativeApp";
import { authMessage } from "../../lib/authMessages";
import { supabaseBrowser } from "../../lib/supabase";
import { Button } from "../ui/Button";
import { useIsMobile } from "../ui/useIsMobile";
import { AuthError, AuthField, AuthShell, GoogleButton, OrDivider, PasswordField, SwitchLine } from "./AuthUi";
import { useGoogleLoading } from "./useGoogleLoading";

/**
 * Tela de entrar. Não navega depois do login de propósito: quem ouve a sessão (App) decide para onde ir.
 * `onBeforeLogin`: guarda o destino antes de sair do site (o Google recarrega a página).
 */
export function Entrar({ onBeforeLogin, onCreateAccount, onForgot, onUnconfirmed, onBack, onHome }) {
  const mobile = useIsMobile();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const google = useGoogleLoading();

  const withGoogle = () =>
    google.run(async () => {
      setError(null);
      onBeforeLogin();
      const { error: e } = await signInWithGoogle(supabaseBrowser());
      if (e) setError(authMessage(e.message));
      return !!e; // sem erro: a página já está indo pro Google
    });

  const submit = async (ev) => {
    ev.preventDefault();
    if (loading) return;
    setError(null);
    const mail = email.trim();
    if (!mail || !password) return setError("Preencha e-mail e senha para continuar.");
    setLoading(true);
    try {
      onBeforeLogin();
      const { error: e } = await supabaseBrowser().auth.signInWithPassword({ email: mail, password });
      if (!e) return;
      if (/email not confirmed/i.test(e.message)) return onUnconfirmed(mail);
      setError(authMessage(e.message));
    } catch {
      setError("Não foi possível conectar com o servidor de contas. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const googleBtn = <GoogleButton key="google" google={google} onClick={withGoogle} mobile={mobile} />;
  const or = <OrDivider key="ou">{mobile ? "ou com e-mail" : "ou"}</OrDivider>;
  const toSignup = <SwitchLine key="criar" text="Ainda não tem conta?" action="Criar conta" onClick={onCreateAccount} />;
  const form = (
    <form key="form" className="vda-auth-form" noValidate onSubmit={submit}>
      <AuthField label="E-mail" type="email" name="email" autoComplete="email" autoCapitalize="none" placeholder="voce@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      <PasswordField label="Senha" name="password" autoComplete="current-password" placeholder="Sua senha" value={password} onChange={(e) => setPassword(e.target.value)} />
      <AuthError>{error}</AuthError>
      <div style={{ display: "flex", justifyContent: mobile ? "flex-start" : "flex-end", padding: mobile ? "8px 0" : 0 }}>
        <button type="button" className="vda-link" onClick={() => onForgot(email.trim())}>Esqueci minha senha</button>
      </div>
      <div className="vda-auth-actions">
        <Button type="submit" fullWidth disabled={loading}>{loading ? "Entrando..." : "Entrar"}</Button>
        {mobile && toSignup}
      </div>
    </form>
  );
  return (
    <AuthShell title="Que bom te ver de volta" subtitle="Entre para ver o feed, seus jogos e seu Passaporte." onBack={onBack} onHome={onHome}>
      {mobile ? [googleBtn, or, form] : [form, or, googleBtn, toSignup]}
    </AuthShell>
  );
}
