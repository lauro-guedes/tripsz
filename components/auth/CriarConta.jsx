"use client";
import { useState } from "react";
import { signInWithGoogle } from "@/lib/nativeApp";
import { EMAIL_RE, authMessage, isRepeatedSignup, passwordOk } from "../../lib/authMessages";
import { supabaseBrowser } from "../../lib/supabase";
import { MUTED } from "../../lib/tokens";
import { Button } from "../ui/Button";
import { useIsMobile } from "../ui/useIsMobile";
import { AuthError, AuthField, AuthShell, GoogleButton, OrDivider, PasswordCriteria, PasswordField, SwitchLine } from "./AuthUi";
import { NomeUsuarioFields } from "./NomeUsuarioFields";
import { useGoogleLoading } from "./useGoogleLoading";

/**
 * Cadastro. Se o projeto pede confirmação de e-mail, chama `onConfirmEmail(email, rascunho)`;
 * se a sessão já nasce no cadastro, quem ouve a sessão (App) leva a pessoa adiante.
 * `texts`: título, subtítulo e passo, quando o cadastro é o começo de um roteiro.
 * `draft`: o que ela já tinha digitado (sem senha), quando volta para trocar o e-mail.
 */
export function CriarConta({ texts, draft, onBeforeLogin, onConfirmEmail, onLogin, onBack, onHome }) {
  const mobile = useIsMobile();
  const [firstName, setFirstName] = useState(draft?.firstName || "");
  const [lastName, setLastName] = useState(draft?.lastName || "");
  const [username, setUsername] = useState(draft?.username || "");
  const [nameState, setNameState] = useState({});
  const [tried, setTried] = useState(false);
  const [email, setEmail] = useState(draft?.email || "");
  const [whatsapp, setWhatsapp] = useState(draft?.whatsapp || "");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const formatWhatsapp = (raw) => {
    const digits = raw.replace(/\D/g, "").slice(0, 11);
    if (digits.length <= 2) return digits.replace(/^(\d*)/, "($1");
    if (digits.length <= 7) return digits.replace(/^(\d{2})(\d*)/, "($1) $2");
    return digits.replace(/^(\d{2})(\d{5})(\d*)/, "($1) $2-$3");
  };

  const mail = email.trim();
  const whatsappDigits = whatsapp.replace(/\D/g, "");
  const emailError = EMAIL_RE.test(mail) ? null : "Digite um e-mail válido.";
  const whatsappError = whatsappDigits.length === 10 || whatsappDigits.length === 11 ? null : "Digite um WhatsApp válido, com DDD.";
  const passwordError = passwordOk(password) ? null : "A senha precisa atender aos critérios abaixo.";
  const confirmError = passwordConfirm === password ? null : "As senhas não coincidem.";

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
    setTried(true);
    const form = ev.currentTarget;
    const invalid = (text) => {
      setError(text);
      // Leva a pessoa ao primeiro campo com problema (o botão fica no pé da tela no celular).
      setTimeout(() => form.querySelector('[aria-invalid="true"]')?.focus(), 0);
    };
    if (!nameState.firstOk || !nameState.lastOk) return invalid("Preencha nome e sobrenome.");
    if (nameState.checking) return setError("Aguarde a verificação do nome de usuário.");
    if (!nameState.usernameValid) return invalid("Escolha um nome de usuário válido e disponível.");
    const problem = emailError || whatsappError || passwordError || confirmError;
    if (problem) return invalid(problem);

    setLoading(true);
    try {
      onBeforeLogin();
      const first = firstName.trim();
      const last = lastName.trim();
      const { data, error: e } = await supabaseBrowser().auth.signUp({
        email: mail,
        password,
        options: { data: { name: `${first} ${last}`.trim(), first_name: first, last_name: last, username, whatsapp }, emailRedirectTo: window.location.origin },
      });
      if (e) return setError(authMessage(e.message));
      if (isRepeatedSignup(data)) return setError(authMessage("already registered"));
      if (!data.session) onConfirmEmail(mail, { firstName, lastName, username, email: mail, whatsapp });
    } catch {
      setError("Não foi possível conectar com o servidor de contas. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const googleBtn = <GoogleButton key="google" google={google} onClick={withGoogle} mobile={mobile} />;
  const or = <OrDivider key="ou">{mobile ? "ou com e-mail" : "ou"}</OrDivider>;
  const toLogin = <SwitchLine key="entrar" text="Já tem conta?" action="Entrar" onClick={onLogin} />;
  const legal = { color: "inherit", textDecoration: "underline" };
  const form = (
    <form key="form" className="vda-auth-form" noValidate onSubmit={submit}>
      <NomeUsuarioFields
        firstName={firstName}
        lastName={lastName}
        username={username}
        showErrors={tried}
        onValidity={setNameState}
        onChange={(k, v) => (k === "firstName" ? setFirstName(v) : k === "lastName" ? setLastName(v) : setUsername(v))}
      />
      <AuthField label="E-mail" type="email" name="email" autoComplete="email" autoCapitalize="none" placeholder="voce@email.com" value={email} error={tried && emailError} onChange={(e) => setEmail(e.target.value)} />
      <AuthField label="WhatsApp" type="tel" name="tel" inputMode="numeric" autoComplete="tel-national" placeholder="(99) 99999-9999" value={whatsapp} error={tried && whatsappError} onChange={(e) => setWhatsapp(formatWhatsapp(e.target.value))} />
      <div style={{ display: "grid", gridTemplateColumns: mobile ? "minmax(0, 1fr)" : "repeat(2, minmax(0, 1fr))", gap: "inherit", columnGap: 12, alignItems: "start" }}>
        <PasswordField label="Senha" name="new-password" autoComplete="new-password" placeholder={mobile ? "Mínimo de 8 caracteres" : "8+ caracteres"} value={password} error={tried && passwordError} onChange={(e) => setPassword(e.target.value)} />
        <PasswordField label="Confirmar senha" name="confirm-password" autoComplete="new-password" placeholder="Repita a senha" value={passwordConfirm} error={tried && confirmError} onChange={(e) => setPasswordConfirm(e.target.value)} />
      </div>
      <PasswordCriteria password={password} />
      <p style={{ margin: 0, paddingBottom: mobile ? 16 : 0, fontSize: 12, lineHeight: 1.5, color: MUTED }}>
        Ao criar a conta você aceita os <a href="/termos" target="_blank" rel="noopener" style={legal}>Termos de uso</a> e a <a href="/privacidade" target="_blank" rel="noopener" style={legal}>Política de privacidade</a>.
      </p>
      <div className="vda-auth-actions">
        <AuthError>{error}</AuthError>
        <Button type="submit" fullWidth disabled={loading}>{loading ? "Criando conta..." : "Criar conta"}</Button>
        {mobile && toLogin}
      </div>
    </form>
  );
  return (
    <AuthShell photo="/foto-hero.jpg" eyebrow={texts?.step} title={texts?.title || "Crie sua conta"} subtitle={texts?.subtitle || "Grátis para começar. Todos os campos são obrigatórios."} topTitle={texts?.top || "Criar conta"} onBack={onBack} onHome={onHome}>
      {mobile ? [googleBtn, or, form] : [form, or, googleBtn, toLogin]}
    </AuthShell>
  );
}
