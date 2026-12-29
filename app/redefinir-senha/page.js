"use client";
import { useEffect, useState } from "react";
import { AuthError, AuthShell, PasswordCriteria, PasswordField } from "@/components/auth/AuthUi";
import { Button } from "@/components/ui/Button";
import { FontImports } from "@/components/ui/FontImports";
import { authMessage, passwordOk } from "@/lib/authMessages";
import { navigate } from "@/lib/navigate";
import { supabaseBrowser } from "@/lib/supabase";

const HEAD = {
  loading: ["Crie uma nova senha", "Confirmando seu link de redefinição..."],
  ready: ["Crie uma nova senha", "Escolha uma senha forte com pelo menos 8 caracteres."],
  invalid: ["Link inválido ou expirado", "Peça um novo link para criar sua senha."],
  success: ["Senha atualizada", "Pronto! Você já pode usar sua nova senha."],
};

export default function RedefinirSenhaPage() {
  const [status, setStatus] = useState("loading"); // loading | ready | invalid | success
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [tried, setTried] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Esta página não passa pelo app, que é quem retira a tela de carregamento do layout.
    document.getElementById("app-shell-loader")?.remove();
    const supabase = supabaseBrowser();
    // O Supabase processa o link de recuperação sozinho (vem na própria
    // URL) e dispara esse evento quando a sessão temporária de troca de
    // senha fica pronta pra usar.
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setStatus("ready");
    });

    // Se a sessão já tiver sido processada antes desse listener montar,
    // confirma direto.
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setStatus((s) => (s === "loading" ? "ready" : s));
    });

    const timeout = setTimeout(() => {
      setStatus((s) => (s === "loading" ? "invalid" : s));
    }, 4000);

    return () => {
      listener.subscription.unsubscribe();
      clearTimeout(timeout);
    };
  }, []);

  const passwordError = passwordOk(password) ? null : "A senha precisa atender aos critérios abaixo.";
  const confirmError = password === confirmPassword ? null : "As senhas não coincidem.";

  const submit = async (ev) => {
    ev.preventDefault();
    if (saving) return;
    setError(null);
    setTried(true);
    if (passwordError || confirmError) return;
    setSaving(true);
    try {
      const { error: updateError } = await supabaseBrowser().auth.updateUser({ password });
      if (updateError) throw updateError;
      setStatus("success");
    } catch (e) {
      setError(authMessage(e.message));
    } finally {
      setSaving(false);
    }
  };

  const [title, subtitle] = HEAD[status];
  return (
    <>
      <FontImports />
      <AuthShell photo="/foto-hero.jpg" title={title} subtitle={<span role="status">{subtitle}</span>} topTitle="Redefinir senha">
        {status === "invalid" && <Button fullWidth onClick={() => navigate("/esqueci-senha")}>Pedir novo link</Button>}
        {status === "success" && <Button fullWidth onClick={() => navigate("/entrar")}>Entrar no site</Button>}
        {status === "ready" && (
          <form className="vda-auth-form" noValidate onSubmit={submit}>
            <PasswordField label="Nova senha" name="new-password" autoComplete="new-password" placeholder="Mínimo de 8 caracteres" value={password} error={tried && passwordError} onChange={(e) => setPassword(e.target.value)} />
            <PasswordField label="Confirmar senha" name="confirm-password" autoComplete="new-password" placeholder="Repita a senha" value={confirmPassword} error={tried && confirmError} onChange={(e) => setConfirmPassword(e.target.value)} />
            <PasswordCriteria password={password} />
            <AuthError>{error}</AuthError>
            <div className="vda-auth-actions">
              <Button type="submit" fullWidth disabled={saving}>{saving ? "Salvando..." : "Salvar nova senha"}</Button>
            </div>
          </form>
        )}
      </AuthShell>
    </>
  );
}
