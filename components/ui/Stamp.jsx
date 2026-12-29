"use client";
import { Lock } from "lucide-react";
import { BG, BG_ALT, BORDER, FONT_DISPLAY, FONT_MONO, GREEN, GREEN_SOFT, GREEN_SOFT_BORDER, MUTED, TEXT } from "../../lib/tokens";
import { Icon, iconStroke } from "./Icon";

/**
 * Carimbo de estádio no Passaporte. state: "visited" (nome e data) ou "open" (tracejado, com cadeado).
 * `card` coloca o carimbo num cartão (mural); `compact` é o cartão do celular, sem data;
 * `tile` é o quadro verde-claro dos perfis públicos.
 */
export function Stamp({ name, date, state = "visited", card = false, compact = false, tile = false }) {
  const open = state === "open";
  if (tile) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, minWidth: 0, boxSizing: "border-box", padding: "18px 8px", borderRadius: 12, background: GREEN_SOFT, border: `1px solid ${GREEN_SOFT_BORDER}`, textAlign: "center" }}>
        <Icon name="stadium" size={30} color={TEXT} />
        <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 13, lineHeight: 1.3, color: TEXT, margin: 0, maxWidth: "100%", overflowWrap: "anywhere" }}>{name}</p>
        {date && <p style={{ fontFamily: FONT_MONO, fontSize: 11, color: MUTED, margin: 0 }}>{date}</p>}
      </div>
    );
  }
  const circle = compact ? 37 : card ? 52 : 88;
  const icon = compact ? 18 : card ? 24 : 34;
  const color = open ? MUTED : GREEN;
  const wrap = card || compact
    ? { background: open ? BG : "#fff", border: `1.5px ${open ? "dashed" : "solid"} ${open ? BORDER : GREEN}`, borderRadius: compact ? 12 : 16, padding: compact ? "10px 4px" : "16px 6px 14px", gap: compact ? 4 : 6 }
    : { padding: "0 4px", gap: 4 };
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: 0, boxSizing: "border-box", ...wrap }}>
      <div style={{ width: circle, height: circle, borderRadius: circle, boxSizing: "border-box", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: open ? BG_ALT : GREEN_SOFT, border: `2px ${open && !card && !compact ? "dashed" : "solid"} ${open ? (card || compact ? BORDER : MUTED) : GREEN}` }}>
        {open ? <Lock size={icon} color={color} strokeWidth={iconStroke(icon)} aria-hidden="true" /> : <Icon name="stadium" size={icon} color={color} />}
      </div>
      <p style={{ fontFamily: FONT_DISPLAY, fontWeight: card || compact ? 700 : 600, fontSize: compact ? 10 : card ? 12 : 13, lineHeight: 1.25, color: open ? MUTED : TEXT, textAlign: "center", margin: 0, maxWidth: "100%", overflowWrap: "anywhere" }}>{name}{open && <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}> (ainda não visitado)</span>}</p>
      {!compact && (date || (open && card)) && <p style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: card ? 10 : 11, color: MUTED, textTransform: "uppercase", margin: 0, whiteSpace: "nowrap" }}>{date || "—"}</p>}
    </div>
  );
}
