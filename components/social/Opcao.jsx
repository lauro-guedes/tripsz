"use client";
import { ChevronRight } from "lucide-react";
import { BORDER, FEEDBACK_ERROR_TEXT, FONT_DISPLAY, GREEN, GREEN_SOFT, MUTED, TEXT } from "../../lib/tokens";

/** Linha de escolha das folhas do site: título, explicação e a seta. Com `on` (true/false), vira opção de uma lista em que uma está marcada. */
export function Opcao({ title, sub, icon, danger, on, onClick }) {
  const choice = on !== undefined;
  return (
    <button type="button" aria-pressed={choice ? on : undefined} onClick={onClick} style={{ width: "100%", boxSizing: "border-box", minHeight: 60, flexShrink: 0, display: "flex", gap: 12, alignItems: "center", padding: "10px 16px", background: on ? GREEN_SOFT : "#fff", border: `1px solid ${on ? GREEN : BORDER}`, borderRadius: 12, cursor: "pointer", textAlign: "left", fontFamily: FONT_DISPLAY }}>
      {icon}
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: "block", fontSize: 15, fontWeight: 600, lineHeight: 1.35, color: danger ? FEEDBACK_ERROR_TEXT : TEXT, overflowWrap: "anywhere" }}>{title}</span>
        {sub && <span style={{ display: "block", fontSize: 13, lineHeight: 1.4, color: MUTED, marginTop: 2 }}>{sub}</span>}
      </span>
      {!choice && <ChevronRight size={20} color={MUTED} aria-hidden="true" />}
    </button>
  );
}
