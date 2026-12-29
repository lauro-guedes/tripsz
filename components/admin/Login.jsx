"use client";
/** Entrada do painel: senha ou Google, e depois o segundo fator (aplicativo autenticador), obrigatório para toda a equipe. */
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Wordmark } from "@/components/ui/Wordmark";
import { authMessage } from "@/lib/authMessages";
import { supabaseBrowser } from "@/lib/supabase";
import { FONT_TITLE } from "@/lib/tokens";
import { Btn, C, Field, Note, txt } from "./ui";

export function Gate({ title, text, children }) {
  return (
    <main style={{ background: C.dark, minHeight: "100dvh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24, padding: 16 }}>
      <Wordmark white height={52} />
      <div style={{ background: "#fff", borderRadius: 16, padding: 24, width: "100%", maxWidth: 420, display: "flex", flexDirection: "column", gap: 16 }}>
        <div><h1 style={{ fontFamily: FONT_TITLE, fontWeight: 700, fontSize: 34, lineHeight: 1.1, textTransform: "uppercase", color: C.text, margin: 0 }}>{title}</h1>{text && <p style={{ ...txt(14, 400, C.muted), marginTop: 4 }}>{text}</p>}</div>
        {children}
      </div>
    </main>
  );
}
const big = { minHeight: 48, fontSize: 14 };

export function Login({ onDone }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!email.trim() || !password) return setError("Preencha o e-mail e a senha.");
    setBusy(true); setError(null);
    try {
      const { error: err } = await supabaseBrowser().auth.signInWithPassword({ email: email.trim(), password });
      if (err) return setError(authMessage(err.message));
      await onDone();
    } catch { setError("Não foi possível conectar. Tente de novo."); } finally { setBusy(false); }
  };
  const google = async () => {
    setError(null);
    const { error: err } = await supabaseBrowser().auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/admin` } });
    if (err) setError(authMessage(err.message));
  };
  return (
    <Gate title="Entrar no painel" text="Acesso só para a equipe.">
      <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Field label="E-mail" type="email" autoComplete="username" value={email} onChange={setEmail} />
        <Field label="Senha" type="password" autoComplete="current-password" value={password} onChange={setPassword} />
        {error && <Note tone="red">{error}</Note>}
        <Btn type="submit" kind="solid" full busy={busy} style={big}>Entrar</Btn>
      </form>
      <Btn full onClick={google} style={big}><span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}><Icon name="google" size={18} color="#000" />Entrar com Google</span></Btn>
    </Gate>
  );
}

/** Segundo fator: quem ainda não tem cadastra pelo QR Code; quem já tem só digita o código. */
export function SecondFactor({ onDone, logout }) {
  const [step, setStep] = useState({ kind: "loading" });
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const started = useRef(false);

  const start = async () => {
    setError(null);
    setStep({ kind: "loading" });
    try {
      const { mfa } = supabaseBrowser().auth;
      const { data, error: err } = await mfa.listFactors();
      if (err) throw err;
      const ready = (data.all || []).find((f) => f.factor_type === "totp" && f.status === "verified");
      if (ready) return setStep({ kind: "verify", factorId: ready.id });
      // Um cadastro começado e não terminado fica pendurado e impede um novo: sai antes.
      for (const f of (data.all || []).filter((x) => x.status !== "verified")) await mfa.unenroll({ factorId: f.id });
      const { data: made, error: bad } = await mfa.enroll({ factorType: "totp", issuer: "Vou de Arquibancada", friendlyName: "Painel" });
      if (bad) throw bad;
      setStep({ kind: "enroll", factorId: made.id, qr: made.totp.qr_code, secret: made.totp.secret });
    } catch (e) {
      console.error("[admin/2fa]", e?.message);
      setStep({ kind: "failed" });
    }
    return undefined;
  };
  useEffect(() => { if (!started.current) { started.current = true; start(); } }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (busy || code.length !== 6) return;
    setBusy(true); setError(null);
    try {
      const { error: err } = await supabaseBrowser().auth.mfa.challengeAndVerify({ factorId: step.factorId, code });
      if (err) { setCode(""); return setError("Código errado ou vencido. Confira o relógio do celular e tente o código atual."); }
      await onDone();
    } catch { setError("Não foi possível conectar. Tente de novo."); } finally { setBusy(false); }
  };
  const enrolling = step.kind === "enroll";
  return (
    <Gate title={enrolling ? "Ative o segundo fator" : "Segundo fator"} text={enrolling ? "É obrigatório para a equipe. Leia o código com um aplicativo autenticador e digite os 6 números que ele mostrar." : step.kind === "verify" ? "Digite os 6 números do seu aplicativo autenticador." : undefined}>
      {step.kind === "loading" && <p role="status" style={txt(14, 400, C.muted)}>Carregando…</p>}
      {step.kind === "failed" && <><Note tone="red">Não foi possível abrir o segundo fator agora.</Note><Btn kind="solid" full onClick={start} style={big}>Tentar de novo</Btn></>}
      {enrolling && <>
        <img src={step.qr} alt="QR Code para o aplicativo autenticador" width={184} height={184} style={{ alignSelf: "center" }} />
        <p style={{ ...txt(13, 400, C.muted), overflowWrap: "anywhere" }}>Sem câmera? Digite esta chave no aplicativo: <strong style={{ color: C.text }}>{step.secret}</strong></p>
      </>}
      {(enrolling || step.kind === "verify") && (
        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Field label="Código de 6 números" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(v) => setCode(v.replace(/\D/g, ""))} />
          {error && <Note tone="red">{error}</Note>}
          <Btn type="submit" kind="solid" full busy={busy} disabled={code.length !== 6} style={big}>Confirmar</Btn>
        </form>
      )}
      <Btn full onClick={logout} style={big}>Sair</Btn>
    </Gate>
  );
}
