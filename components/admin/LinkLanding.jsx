"use client";
/**
 * /admin/senha: chegada dos links que o SERVIDOR envia (convite da equipe e redefinição pedida pelo painel).
 * Eles trazem a sessão no próprio endereço, formato que o cliente do site não lê sozinho; aqui ela é aberta à mão.
 */
import { useEffect, useState } from "react";
import { authMessage, passwordOk } from "@/lib/authMessages";
import { supabaseBrowser } from "@/lib/supabase";
import { Gate } from "./Login";
import { Btn, C, Field, Note, txt } from "./ui";

// Lido e apagado do endereço assim que o arquivo carrega, antes de o cliente do Supabase olhar para ele.
let link = null;
if (typeof window !== "undefined" && window.location.pathname === "/admin/senha" && window.location.hash.length > 1) {
  link = Object.fromEntries(new URLSearchParams(window.location.hash.slice(1)));
  window.history.replaceState(null, "", "/admin/senha");
}

export function LinkLanding() {
  const [step, setStep] = useState("loading"); // loading | invalid | password
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  useEffect(() => {
    document.getElementById("app-shell-loader")?.remove();
    (async () => {
      if (!link?.access_token || !link.refresh_token) return setStep("invalid");
      const { error: err } = await supabaseBrowser().auth.setSession({ access_token: link.access_token, refresh_token: link.refresh_token });
      if (err) return setStep("invalid");
      // Torcedor redefinindo a senha: segue para a página do site, já com a sessão aberta.
      if (link.type !== "invite") return window.location.replace("/redefinir-senha");
      return setStep("password");
    })().catch(() => setStep("invalid"));
  }, []);
  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!passwordOk(password)) return setError("Use 8 ou mais caracteres, com maiúscula e minúscula.");
    if (password !== again) return setError("As senhas não são iguais.");
    setBusy(true); setError(null);
    try {
      const { error: err } = await supabaseBrowser().auth.updateUser({ password });
      if (err) return setError(authMessage(err.message));
      window.location.replace("/admin");
    } catch { setError("Não foi possível conectar. Tente de novo."); } finally { setBusy(false); }
  };
  if (step === "password") return (
    <Gate title="Crie a sua senha" text="Depois dela, você ativa o segundo fator e entra no painel.">
      <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Field label="Senha" type="password" autoComplete="new-password" value={password} onChange={setPassword} hint="8 ou mais caracteres, com maiúscula e minúscula." />
        <Field label="Repita a senha" type="password" autoComplete="new-password" value={again} onChange={setAgain} />
        {error && <Note tone="red">{error}</Note>}
        <Btn type="submit" kind="solid" full busy={busy} style={{ minHeight: 48 }}>Criar senha e continuar</Btn>
      </form>
    </Gate>
  );
  return <Gate title={step === "invalid" ? "Link inválido" : "Confirmando"} text={step === "invalid" ? "Este link expirou ou já foi usado. Peça um novo." : undefined}>{step === "loading" ? <p role="status" style={txt(14, 400, C.muted)}>Carregando…</p> : <Btn kind="solid" full onClick={() => window.location.assign("/esqueci-senha")}>Pedir novo link</Btn>}</Gate>;
}
