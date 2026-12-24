"use client";
import { FONT_DISPLAY, MUTED } from "../../lib/tokens";

/* Estado de carregamento padrão: símbolo do Vou de Arquibancada + texto, centralizados. */
export function Loading({ text = "Carregando...", compact = false, style }) {
  return (
    <div role="status" aria-live="polite" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: compact ? 10 : 16, padding: compact ? "20px 0" : "80px 24px", width: "100%", boxSizing: "border-box", ...style }}>
      <img src="/logo-vou-de-arquibancada.svg" alt="" width={compact ? 88 : 132} height={compact ? 40 : 60} style={{ display: "block", animation: "tripsz-pulse 1.4s ease-in-out infinite" }} />
      <p style={{ fontFamily: FONT_DISPLAY, fontSize: compact ? 13 : 14, color: MUTED, margin: 0, textAlign: "center" }}>{text}</p>
    </div>
  );
}
