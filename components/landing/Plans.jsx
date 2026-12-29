"use client";
import { Check, X } from "lucide-react";
import { useState } from "react";
import { PLAN_FREE, PLAN_PAID } from "../../lib/landingContent";
import { BG_ALT, BORDER, FONT_DISPLAY, FONT_MONO, GREEN, MUTED, TEXT } from "../../lib/tokens";
import { ANNUAL_SAVING_PERCENT, ANNUAL_SAVING_PRICE, PLAN_PRICES } from "../../lib/plans";

const ui = (size, color, weight = 400) => ({ fontFamily: FONT_DISPLAY, fontWeight: weight, fontSize: size, color, margin: 0 });

function PlanCard({ mobile, highlight, tag, price, period, note, cta, onClick, items }) {
  return (
    <div style={{ background: "#fff", border: highlight ? `2px solid ${GREEN}` : `1px solid ${BORDER}`, borderRadius: 16, padding: mobile ? 24 : 32, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-start" }}>
        <h3 style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, background: highlight ? GREEN : BG_ALT, color: highlight ? "#fff" : TEXT, borderRadius: 999, padding: "4px 12px", margin: 0 }}>{tag}</h3>
        <p style={ui(14, MUTED)}><span style={ui(28, TEXT, 800)}>{price}</span> {period}</p>
        <p style={ui(13, highlight ? GREEN : MUTED, highlight ? 600 : 400)}>{note}</p>
      </div>
      <button type="button" onClick={onClick} style={{ ...ui(14, highlight ? "#fff" : GREEN, 700), minHeight: 44, borderRadius: 999, border: `1.5px solid ${GREEN}`, background: highlight ? GREEN : "#fff", cursor: "pointer" }}>{cta}</button>
      <div style={{ height: 1, background: BORDER }} />
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 14 }}>
        {items.map(([label, ok]) => (
          <li key={label} style={{ ...ui(13, ok ? TEXT : MUTED), display: "flex", gap: 8, alignItems: "center" }}>
            {ok ? <Check size={16} color={GREEN} aria-hidden="true" /> : <X size={16} color={MUTED} aria-label="Não incluído:" role="img" />}
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Plans({ mobile, onStart, onSubscribe }) {
  const [annual, setAnnual] = useState(false);
  const label = (on) => ({ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, color: on ? TEXT : MUTED, margin: 0 });
  return (
    <>
      <div style={{ display: "flex", gap: 12, alignItems: "center", alignSelf: mobile ? "flex-start" : "center" }}>
        <span aria-hidden="true" style={label(!annual)}>MENSAL</span>
        <button type="button" role="switch" aria-checked={annual} aria-label="Ver o preço do plano anual" onClick={() => setAnnual((v) => !v)} style={{ width: 44, height: 24, borderRadius: 12, background: GREEN, position: "relative", cursor: "pointer", border: "none", padding: 0 }}>
          <span style={{ position: "absolute", top: 2, left: annual ? 22 : 2, width: 20, height: 20, borderRadius: 10, background: "#fff", transition: "left .15s" }} />
        </button>
        <span aria-hidden="true" style={label(annual)}>ANUAL (-{ANNUAL_SAVING_PERCENT}%)</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: mobile ? "1fr" : "1fr 1fr", gap: mobile ? 16 : 32, width: "100%", maxWidth: 876, margin: "0 auto", alignItems: "stretch" }}>
        <PlanCard mobile={mobile} tag="GRATUITO" price="R$ 0" period="para sempre" note="Comece sem cartão" cta="Começar grátis" onClick={onStart} items={PLAN_FREE} />
        <PlanCard mobile={mobile} highlight tag="MAIS POPULAR" price={annual ? PLAN_PRICES.annual : PLAN_PRICES.monthly} period={annual ? "/ ano" : "/ mês"} note={annual ? `Economia de ${ANNUAL_SAVING_PRICE} por ano` : `ou ${PLAN_PRICES.annual}/ano e economize ${ANNUAL_SAVING_PERCENT}%`} cta="Assinar agora" onClick={onSubscribe} items={PLAN_PAID.map((l) => [l, true])} />
      </div>
    </>
  );
}
