"use client";
import { ArrowLeft, Eye, EyeOff, X } from "lucide-react";
import { useId, useState } from "react";
import { STATS } from "../../lib/landingContent";
import { passwordChecks } from "../../lib/authMessages";
import { BG, BODY, BORDER, BRAND_LIME, FEEDBACK_ERROR_TEXT, FONT_DISPLAY, FONT_MONO, GREEN, GREEN_BUTTON2, MUTED, PALETTE_GREEN, TEXT } from "../../lib/tokens";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Spinner } from "../ui/Spinner";
import { Wordmark } from "../ui/Wordmark";

// No celular: topo branco com voltar, conteúdo em BG e as ações presas ao pé da tela.
const CSS = `
.vda-auth { display: flex; min-height: 100vh; min-height: 100dvh; background: #fff; font-family: ${FONT_DISPLAY}; }
.vda-auth-side { flex: 1 1 0; min-width: 0; box-sizing: border-box; padding: 48px 40px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 32px; }
.vda-auth-box { width: 100%; max-width: 420px; display: flex; flex-direction: column; gap: 20px; }
.vda-auth-form { display: flex; flex-direction: column; gap: 20px; margin: 0; }
.vda-auth-title { margin: 0; font-weight: 800; font-size: 32px; line-height: 1.2; letter-spacing: -0.01em; color: ${TEXT}; }
.vda-auth-sub { margin: 0; font-size: 16px; line-height: 24px; color: ${BODY}; }
.vda-auth-top { display: none; }
.vda-auth-photo { flex: 1 1 0; min-width: 0; position: sticky; top: 0; height: 100vh; height: 100dvh; box-sizing: border-box; padding: 64px; display: flex; flex-direction: column; justify-content: flex-end; gap: 20px; overflow: hidden; }
.vda-auth-photo img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.vda-auth-actions { display: flex; flex-direction: column; gap: 10px; }
.vda-input { width: 100%; box-sizing: border-box; height: 48px; padding: 0 16px; background: #fff; border: 1px solid ${BORDER}; border-radius: 8px; font: 400 15px ${FONT_DISPLAY}; color: ${TEXT}; }
.vda-input::placeholder { color: ${MUTED}; opacity: 1; }
.vda-input[aria-invalid="true"] { border-color: ${FEEDBACK_ERROR_TEXT}; }
.vda-input:focus { outline: 2px solid ${GREEN_BUTTON2}; outline-offset: -1px; box-shadow: 0 0 0 4px ${PALETTE_GREEN[100]}; }
.vda-link { background: none; border: none; padding: 0; margin: 0; font: 600 14px ${FONT_DISPLAY}; color: ${GREEN}; text-decoration: none; cursor: pointer; position: relative; }
.vda-link::after { content: ""; position: absolute; inset: -14px -6px; }
.vda-link:focus-visible, .vda-auth button:focus-visible, .vda-auth a:focus-visible { outline: 2px solid ${GREEN}; outline-offset: 2px; }
@media (max-width: 1100px) { .vda-auth-photo { padding: 40px; } }
@media (max-width: 900px) { .vda-auth-photo { display: none; } }
@media (max-width: 768px) {
  .vda-auth { background: ${BG}; }
  .vda-auth-side { padding: 0; justify-content: flex-start; align-items: stretch; gap: 0; }
  .vda-auth-logo { display: none; }
  .vda-auth-top { display: flex; align-items: center; gap: 12px; box-sizing: border-box; min-height: 56px; padding: 8px 16px; padding-top: calc(8px + env(safe-area-inset-top)); background: #fff; }
  .vda-auth-box { flex: 1; max-width: none; box-sizing: border-box; padding: 16px 16px 0; gap: 12px; }
  .vda-auth-form { flex: 1; gap: 12px; }
  .vda-auth-title { font-weight: 700; font-size: 28px; }
  .vda-auth-sub { font-size: 14px; line-height: 1.4; color: ${MUTED}; }
  .vda-auth-actions { position: sticky; bottom: 0; z-index: 2; margin: auto -16px 0; padding: 12px 16px calc(24px + env(safe-area-inset-bottom)); background: #fff; border-top: 1px solid ${BORDER}; }
  .vda-input { height: 44px; padding: 0 14px; font-size: 16px; scroll-margin-bottom: 150px; }
}
`;

export const AuthStyles = () => <style dangerouslySetInnerHTML={{ __html: CSS }} />;

/** Casca das telas de acesso: formulário de um lado e foto do outro (só o formulário no celular). */
export function AuthShell({ photo = "/foto-estadio.jpg", eyebrow, title, subtitle, topTitle, close = false, onBack, onHome, children }) {
  const numbers = [STATS[0][0], STATS[2][0]];
  return (
    <main className="vda-auth">
      <AuthStyles />
      <div className="vda-auth-side">
        <div className="vda-auth-top" style={topTitle ? { borderBottom: `1px solid ${BORDER}` } : undefined}>
          {onBack && (
            <button type="button" onClick={onBack} aria-label={close ? "Fechar" : "Voltar"} style={{ width: 44, height: 44, marginLeft: close ? -10 : 0, borderRadius: 999, background: "#fff", border: close ? "none" : `1px solid ${BORDER}`, display: "flex", alignItems: "center", justifyContent: "center", padding: 0, cursor: "pointer" }}>
              {close ? <X size={24} color={TEXT} aria-hidden="true" /> : <ArrowLeft size={20} color={TEXT} aria-hidden="true" />}
            </button>
          )}
          {topTitle && <p style={{ margin: 0, fontWeight: 600, fontSize: 16, color: TEXT }}>{topTitle}</p>}
        </div>
        <a className="vda-auth-logo" href="/" onClick={onHome ? (e) => { e.preventDefault(); onHome(); } : undefined}><Wordmark height={48 / 1.3} /></a>
        <div className="vda-auth-box">
          {eyebrow && <p style={{ margin: 0, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, color: GREEN, textTransform: "uppercase" }}>{eyebrow}</p>}
          <h1 className="vda-auth-title">{title}</h1>
          {subtitle && <p className="vda-auth-sub">{subtitle}</p>}
          {children}
        </div>
      </div>
      <div className="vda-auth-photo">
        <img src={photo} alt="" />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(rgba(11,61,46,0.6), rgba(11,61,46,0.78))" }} />
        <p style={{ position: "relative", margin: 0, fontWeight: 800, fontSize: 36, lineHeight: "42px", color: "#fff" }}>Cada estádio conta uma história. Comece a sua.</p>
        <div style={{ position: "relative", display: "flex", gap: 32 }}>
          {[[numbers[0], "estádios"], [numbers[1], "países"]].map(([n, label]) => (
            <p key={label} style={{ margin: 0, fontWeight: 800, fontSize: 24, lineHeight: 1.2, color: BRAND_LIME }}>{n}<span style={{ display: "block", marginTop: 2, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, color: "#fff", textTransform: "uppercase" }}>{label}</span></p>
          ))}
        </div>
      </div>
    </main>
  );
}

export const fieldLabel = { fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 13, color: TEXT, margin: 0 };
export const fieldNote = (error) => ({ fontFamily: FONT_DISPLAY, fontSize: 12, lineHeight: 1.4, color: error ? FEEDBACK_ERROR_TEXT : MUTED, margin: 0 });

/** Campo com rótulo, dica e erro ligados ao input. `right`: algo dentro do campo, à direita. */
export function AuthField({ label, hint, error, right, ...input }) {
  const id = useId();
  const note = error || hint;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, width: "100%" }}>
      <label htmlFor={id} style={fieldLabel}>{label}</label>
      <div style={{ position: "relative" }}>
        <input id={id} className="vda-input" aria-invalid={!!error} aria-describedby={note ? `${id}-n` : undefined} style={right ? { paddingRight: 48 } : undefined} {...input} />
        {right}
      </div>
      {note && <p id={`${id}-n`} style={fieldNote(error)}>{note}</p>}
    </div>
  );
}

export function PasswordField(props) {
  const [show, setShow] = useState(false);
  return (
    <AuthField
      {...props}
      type={show ? "text" : "password"}
      right={
        <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Ocultar senha" : "Mostrar senha"} aria-pressed={show} style={{ position: "absolute", right: 2, top: "50%", transform: "translateY(-50%)", width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", background: "none", border: "none", padding: 0, color: MUTED, cursor: "pointer" }}>
          {show ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
        </button>
      }
    />
  );
}

export function CriteriaDot({ ok, label }) {
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center", width: "100%" }}>
      <div aria-hidden="true" style={{ width: 6, height: 6, borderRadius: 3, background: ok ? GREEN : MUTED, flexShrink: 0 }} />
      <p style={{ fontFamily: FONT_DISPLAY, fontSize: 12, color: ok ? GREEN : MUTED, margin: 0 }}>{label}</p>
    </div>
  );
}

export function PasswordCriteria({ password }) {
  const c = passwordChecks(password);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, width: "100%" }}>
      <p style={{ ...fieldLabel, fontSize: 12, color: BODY }}>Critérios da senha</p>
      <CriteriaDot ok={c.upper} label="Pelo menos 1 letra maiúscula" />
      <CriteriaDot ok={c.lower} label="Pelo menos 1 letra minúscula" />
      <CriteriaDot ok={c.len} label="No mínimo 8 caracteres" />
    </div>
  );
}

export function OrDivider({ children = "ou" }) {
  const line = <div style={{ flex: 1, height: 1, background: BORDER }} />;
  return <div style={{ display: "flex", gap: 12, alignItems: "center" }}>{line}<p style={{ margin: 0, fontSize: 13, color: MUTED }}>{children}</p>{line}</div>;
}

export function GoogleButton({ google, onClick, mobile }) {
  return (
    <Button fullWidth variant={mobile ? "secondaryMuted" : "outline"} onClick={google.loading ? undefined : onClick}>
      <span aria-busy={google.loading} style={{ display: "inline-flex", alignItems: "center", gap: 10, height: 17 }}>
        {google.loading ? <Spinner size={20} /> : <Icon name="google" size={20} />}
        {google.loading ? "Conectando ao Google..." : "Continuar com Google"}
      </span>
    </Button>
  );
}

export const AuthError = ({ children }) => (children ? <p role="alert" style={{ margin: 0, fontSize: 13, lineHeight: 1.4, color: FEEDBACK_ERROR_TEXT }}>{children}</p> : null);

/** "Ainda não tem conta? Criar conta" */
export const SwitchLine = ({ text, action, onClick }) => (
  <p style={{ margin: 0, textAlign: "center", fontSize: 14, color: BODY }}>{text} <button type="button" className="vda-link" onClick={onClick}>{action}</button></p>
);
