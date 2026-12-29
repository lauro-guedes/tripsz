"use client";
import { PLAN_FREE, PLAN_PAID } from "../../lib/landingContent";
import { ANNUAL_SAVING_PERCENT, PLAN_PRICES } from "../../lib/plans";
import { BRAND_DARK, BRAND_LIME, GREEN, MUTED, SAGE, SAGE_BORDER } from "../../lib/tokens";
import { CheckList, Cta, Heading, Section, mono, teko, ui } from "./LandingUi";

function PlanCard({ mobile, dark, name, tag, price, period, note, cta, onClick, items }) {
  const soft = dark ? "rgba(255,255,255,0.8)" : MUTED;
  return (
    <div className={dark ? "site-dark" : undefined} style={{ boxSizing: "border-box", minWidth: 0, background: dark ? BRAND_DARK : "#fff", border: `2px solid ${dark ? BRAND_DARK : SAGE_BORDER}`, borderRadius: 28, padding: mobile ? 24 : 38, display: "flex", flexDirection: "column", gap: mobile ? 18 : 22 }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center", minHeight: 22 }}>
        <h3 style={mono(13, dark ? BRAND_LIME : GREEN)}>{name}</h3>
        {tag && <span style={{ ...mono(10, BRAND_DARK, "0.06em"), background: BRAND_LIME, borderRadius: 999, padding: "4px 10px" }}>{tag}</span>}
      </div>
      <p style={{ ...ui(15, soft, 500, 1.2), display: "flex", flexWrap: "wrap", gap: "0 10px", alignItems: "baseline" }}><span style={teko(mobile ? 80 : "clamp(68px, 7.6vw, 110px)", dark ? "#fff" : BRAND_DARK)}>{price}</span> {period}</p>
      <p style={ui(mobile ? 14 : 16, soft, 500, 1.3)}>{note}</p>
      <Cta full look={dark ? "lime" : mobile ? "dark" : "outline"} onClick={onClick}>{cta}</Cta>
      <div style={{ height: 1, background: dark ? "rgba(255,255,255,0.2)" : SAGE_BORDER }} />
      <CheckList items={items} dark={dark} solid={!dark} />
    </div>
  );
}

export function PlansSection({ bp, onCreateAccount, onSubscribe }) {
  const mobile = bp === "mobile";
  return (
    <Section id="pricing" bp={bp} background={SAGE}>
      <Heading bp={bp} center tag="Planos" title="Comece de graça. Evolua" accent="quando quiser." lineHeight={0.96} />
      <div style={{ display: "grid", gridTemplateColumns: mobile ? "minmax(0, 1fr)" : "repeat(2, minmax(0, 1fr))", gap: mobile ? 18 : 24 }}>
        <PlanCard mobile={mobile} name="Gratuito" price="R$ 0" period="para sempre" note="sem cartão, sem prazo" cta="Criar conta grátis" onClick={onCreateAccount} items={PLAN_FREE} />
        <PlanCard mobile={mobile} dark name="Passaporte" tag="Mais popular" price={PLAN_PRICES.monthly} period="/mês" note={`ou ${PLAN_PRICES.annual}/ano · economize ${ANNUAL_SAVING_PERCENT}%`} cta="Assinar o Passaporte" onClick={onSubscribe} items={PLAN_PAID} />
      </div>
    </Section>
  );
}
