"use client";
import { ArrowLeft } from "lucide-react";
import { BODY, BORDER, BRAND_DARK, BRAND_LIME, FEEDBACK_ERROR_TEXT, FONT_DISPLAY, FONT_MONO, GREEN, MUTED, TEXT } from "../../lib/tokens";

/** Estilos comuns às telas de jogos do site: Meus jogos, Calendário e Buscar jogos. */
const CSS = `
.vda-jg { max-width: 1120px; margin: 0 auto; padding: 40px 0 72px; display: flex; flex-direction: column; gap: 24px; font-family: ${FONT_DISPLAY}; }
.vda-jg p, .vda-jg h1, .vda-jg h2 { margin: 0; }
.vda-jg h1 { font-weight: 800; font-size: 40px; line-height: 1.2; letter-spacing: -0.01em; color: ${TEXT}; }
.vda-jg h2 { font-weight: 800; font-size: 18px; line-height: 1.3; color: ${TEXT}; }
.vda-jg-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; }
.vda-jg-back { display: inline-flex; gap: 8px; align-items: center; min-height: 44px; padding: 0; margin-top: -16px; border: none; background: none; cursor: pointer; font: 600 14px ${FONT_DISPLAY}; color: ${GREEN}; }
.vda-jg-cols { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 32px; align-items: start; }
.vda-jg-stack { display: flex; flex-direction: column; gap: 20px; min-width: 0; }
.vda-jg-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 20px; }
.vda-jg-card { background: #fff; border: 1px solid ${BORDER}; border-radius: 16px; padding: 24px; box-sizing: border-box; }
.vda-jg-label { font-family: ${FONT_MONO}; font-weight: 700; font-size: 11px; line-height: 1.4; color: ${MUTED}; text-transform: uppercase; }
.vda-jg-text { font-size: 14px; line-height: 1.5; color: ${MUTED}; }
.vda-jg-link { min-height: 44px; margin: -10px 0; padding: 0; border: none; background: none; cursor: pointer; font: 600 13px ${FONT_DISPLAY}; color: ${GREEN}; text-align: left; }
.vda-jg-link.red { color: ${FEEDBACK_ERROR_TEXT}; }
.vda-jg-link:disabled { opacity: .6; cursor: default; }
.vda-jg-chips { display: flex; gap: 8px; flex-wrap: wrap; }
.vda-jg-chip { min-height: 44px; padding: 0 16px; border: 1px solid ${BORDER}; border-radius: 999px; background: #fff; color: ${BODY}; font: 600 14px ${FONT_DISPLAY}; white-space: nowrap; cursor: pointer; }
.vda-jg-chip[aria-pressed="true"] { background: ${BRAND_LIME}; border-color: ${BRAND_LIME}; color: ${BRAND_DARK}; }
.vda-jg-field { height: 48px; width: 100%; min-width: 0; box-sizing: border-box; padding: 0 14px; background: #fff; border: 1px solid ${BORDER}; border-radius: 8px; font: 400 16px ${FONT_DISPLAY}; color: ${TEXT}; }
.vda-jg-field:focus { outline: 2px solid ${GREEN}; outline-offset: -1px; }
.vda-jg-actions { display: flex; gap: 12px; flex-wrap: wrap; }
.vda-jg-actions > * { flex: 1 1 200px; }
@media (max-width: 1200px) { .vda-jg { margin: 0 40px; } }
@media (max-width: 1000px) { .vda-jg-cols { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 768px) {
  .vda-jg { margin: 0; padding: 0 0 32px; gap: 16px; }
  .vda-jg > * { margin-left: 16px; margin-right: 16px; }
  .vda-jg h1 { font-size: 28px; }
  .vda-jg-head { margin: 0; padding: 20px 16px 4px; background: #fff; }
  .vda-jg-head > button { display: none !important; }
  .vda-jg-tabs { background: #fff; }
  .vda-jg-stack, .vda-jg-list { gap: 12px; }
  .vda-jg-main { margin: 0; }
  .vda-jg-main > .vda-jg-stack > * { margin-left: 16px; margin-right: 16px; }
  .vda-jg-main .vda-jg-head { margin: 0; }
  .vda-jg-main .vda-jg-tabs { margin: -12px 0 4px; }
  .vda-jg-side { display: none; }
  .vda-jg-card { border-radius: 12px; padding: 16px; }
  .vda-jg-sub { margin: 0; padding: 0 16px; min-height: 56px; background: #fff; border-bottom: 1px solid ${BORDER}; position: relative; justify-content: flex-start; align-items: center; }
  .vda-jg-sub h1 { font-size: 16px; font-weight: 600; letter-spacing: 0; padding-left: 38px; }
  .vda-jg-sub .vda-jg-back { position: absolute; left: 6px; top: 6px; width: 44px; justify-content: center; margin: 0; color: ${TEXT}; }
  .vda-jg-sub .vda-jg-back span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
}
`;

/** Só os estilos, para telas com outra moldura (questionário do roteiro). */
export const JogosStyles = () => <style>{CSS}</style>;

/** Conteúdo das telas de jogos, com os estilos em comum. */
export function JogosPage({ className = "", children }) {
  return <div className={`vda-jg ${className}`}><style>{CSS}</style>{children}</div>;
}

/** Título de uma tela dentro de Meus jogos, com o caminho de volta. No celular vira a barra de cima. */
export function SubHead({ title, backLabel = "Voltar para Meus jogos", onBack, children }) {
  return (
    <div className="vda-jg-head vda-jg-sub">
      <div>
        <button type="button" className="vda-jg-back" onClick={onBack}><ArrowLeft size={20} aria-hidden="true" /><span>{backLabel}</span></button>
        <h1>{title}</h1>
      </div>
      {children}
    </div>
  );
}

export function Chip({ on, onClick, children }) {
  return <button type="button" className="vda-jg-chip" aria-pressed={on} onClick={onClick}>{children}</button>;
}

/** Aviso de erro. */
export function ErrorNote({ children }) {
  return children ? <p role="alert" style={{ fontSize: 14, lineHeight: 1.4, color: FEEDBACK_ERROR_TEXT }}>{children}</p> : null;
}

/** Caixa de lista vazia: título, explicação e o que fazer. */
export function EmptyBox({ title, text, children }) {
  return (
    <div className="vda-jg-card" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center" }}>
      <p style={{ fontWeight: 700, fontSize: 18, lineHeight: 1.3, color: TEXT }}>{title}</p>
      {text && <p className="vda-jg-text">{text}</p>}
      {children}
    </div>
  );
}
