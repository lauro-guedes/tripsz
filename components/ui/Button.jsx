"use client";
import { BG_ALT, BODY, BRAND_DARK, FEEDBACK_ERROR, FONT_DISPLAY, GREEN, GREEN_BUTTON, GREEN_BUTTON2, GREEN_SOFT, GREEN_SOFT_BORDER, RADIUS, SLATE } from "../../lib/tokens";

const VARIANTS = {
  primary: { background: GREEN_BUTTON, color: BRAND_DARK, border: "none" },
  primaryDark: { background: GREEN, color: "#fff", border: "none" },
  secondary: { background: GREEN_SOFT, color: GREEN, border: `1px solid ${GREEN_SOFT_BORDER}` },
  secondaryMuted: { background: BG_ALT, color: BODY, border: "none" },
  danger: { background: FEEDBACK_ERROR, color: "#fff", border: "none" },
  outline: { background: "#fff", color: GREEN, border: `1.5px solid ${GREEN_BUTTON2}` },
};

/** Botão do design system. `small` só em áreas densas do computador; no celular use o tamanho padrão (≥ 44 px de altura). */
export function Button({ children, icon, variant = "primary", onClick, small, disabled = false, fullWidth = false, type = "button", style }) {
  const look = disabled ? { background: BG_ALT, color: SLATE, border: "none" } : VARIANTS[variant];
  return (
    <button
      type={type}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      style={{ display: "inline-flex", gap: 8, alignItems: "center", justifyContent: "center", minHeight: small ? 36 : 45, width: fullWidth ? "100%" : undefined, padding: small ? "10px 20px" : "14px 24px", borderRadius: RADIUS.md, cursor: disabled ? "not-allowed" : "pointer", ...look, ...style }}
    >
      <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: small ? 13 : 14, lineHeight: 1.2, textTransform: "uppercase", whiteSpace: "nowrap" }}>{children}</span>
      {icon}
    </button>
  );
}
