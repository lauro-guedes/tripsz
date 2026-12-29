"use client";
import { Check } from "lucide-react";
import { useState } from "react";
import { ANNUAL_SAVING_PERCENT, ANNUAL_SAVING_PRICE, PLAN_PRICES } from "../../lib/plans";
import { BODY, BRAND_DARK, BRAND_LIME, FONT_MONO, GREEN, MUTED, TEXT } from "../../lib/tokens";
import { PassportCheckout } from "../pagamento/PassportCheckout";
import { Button } from "../ui/Button";

const CSS = `
.vda-planos { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }
.vda-plano { display: flex; flex-direction: column; gap: 12px; }
.vda-plano.best { border: 2px solid ${GREEN}; }
.vda-plano-price { font-weight: 800; font-size: 32px; line-height: 1.2; color: ${TEXT}; }
.vda-plano-price span { font-weight: 500; font-size: 15px; color: ${MUTED}; }
.vda-incluido { list-style: none; margin: 16px 0 0; padding: 0; display: flex; flex-direction: column; gap: 12px; }
.vda-incluido li { display: flex; gap: 10px; align-items: flex-start; font-size: 14px; line-height: 1.45; color: ${BODY}; }
@media (max-width: 640px) { .vda-planos { grid-template-columns: minmax(0, 1fr); gap: 12px; } .vda-plano.best { order: -1; } }
`;

const INCLUIDO = ["Jogos ilimitados no Passaporte", "Importação de jogos em massa", "Histórico completo de jogos", "Conquistas, selos e níveis"];

export function Incluido({ title = "Incluído no plano" }) {
  return (
    <section className="vda-jg-card" aria-label={title}>
      <style>{CSS}</style>
      <h2>{title}</h2>
      <ul className="vda-incluido">{INCLUIDO.map((t) => <li key={t}><Check size={18} color={GREEN} aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }} />{t}</li>)}</ul>
    </section>
  );
}

/** Os dois planos do Passaporte no site (preços de lib/plans.js); o botão abre o pagamento de sempre. */
export function PlanosPassaporte() {
  const [plan, setPlan] = useState(null);
  return (
    <div className="vda-planos">
      <style>{CSS}</style>
      <section className="vda-jg-card vda-plano" aria-label="Plano mensal">
        <p className="vda-jg-label">Plano mensal</p>
        <p className="vda-plano-price">{PLAN_PRICES.monthly}<span> / mês</span></p>
        <p className="vda-jg-text" style={{ flex: 1 }}>Cobrança mensal no cartão. Cancele quando quiser.</p>
        <Button variant="secondary" fullWidth onClick={() => setPlan("monthly")}>Assinar mensal</Button>
      </section>
      <section className="vda-jg-card vda-plano best" aria-label="Plano anual">
        <p className="vda-jg-label" style={{ color: GREEN, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>Plano anual<span style={{ background: BRAND_LIME, color: BRAND_DARK, borderRadius: 999, padding: "4px 10px", fontFamily: FONT_MONO }}>Economize {ANNUAL_SAVING_PERCENT}%</span></p>
        <p className="vda-plano-price">{PLAN_PRICES.annual}<span> / ano</span></p>
        <p className="vda-jg-text" style={{ flex: 1 }}>{ANNUAL_SAVING_PRICE} a menos por ano. No cartão ou no Pix.</p>
        <Button fullWidth onClick={() => setPlan("annual")}>Assinar anual</Button>
      </section>
      {plan && <PassportCheckout plan={plan} onClose={() => setPlan(null)} />}
    </div>
  );
}
