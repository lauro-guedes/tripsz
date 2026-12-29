"use client";
import { X } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { supabaseBrowser } from "../../lib/supabase";
import { teamLabel } from "../../lib/textUtils";
import { budgetLabel, dateRange, joinNames, travelersLabel } from "../../lib/roteiroTexto";
import { BG, BODY, BORDER, BRAND_LIME, FEEDBACK_ERROR_TEXT, FONT_DISPLAY, FONT_MONO, GREEN, GREEN_SOFT, MUTED, TEXT } from "../../lib/tokens";
import { AuthedFooter } from "../nav/AuthedFooter";
import { AuthedNav } from "../nav/AuthedNav";
import { useAuthedUser } from "../jogos/acompanhantes/useAcompanhantes";
import { JogosStyles } from "../jogos/siteKit";
import { Button } from "../ui/Button";
import { Wordmark } from "../ui/Wordmark";
import { useIsMobile } from "../ui/useIsMobile";

// No computador: formulário à esquerda e o resumo ao lado. Até 1000 px, os botões ficam presos ao pé da tela.
const CSS = `
.vda-wz { max-width: 1040px; margin: 0 auto; padding: 40px 0 72px; display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 32px; align-items: start; font-family: ${FONT_DISPLAY}; }
.vda-wz p, .vda-wz h1, .vda-wz h2 { margin: 0; }
.vda-wz h1 { font-weight: 800; font-size: 40px; line-height: 1.2; letter-spacing: -0.01em; color: ${TEXT}; }
.vda-wz h2 { font-weight: 800; font-size: 20px; line-height: 1.25; color: ${TEXT}; }
.vda-wz-form { display: flex; flex-direction: column; gap: 28px; min-width: 0; }
.vda-wz-step { font-family: ${FONT_MONO}; font-weight: 700; font-size: 12px; line-height: 1.4; color: ${GREEN}; text-transform: uppercase; }
.vda-wz-segs, .vda-wz-bar { display: none; }
.vda-wz-side { position: sticky; top: 24px; display: flex; flex-direction: column; gap: 16px; background: #fff; border: 1px solid ${BORDER}; border-radius: 16px; padding: 24px; }
.vda-wz-group { min-width: 0; margin: 0; }
.vda-wz-group > legend { padding: 0; margin: 0 0 16px; font-weight: 800; font-size: 20px; line-height: 1.25; color: ${TEXT}; }
.vda-wz-grid { display: grid; grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); gap: 12px; }
.vda-wz-opt { position: relative; display: flex; cursor: pointer; }
.vda-wz-opt > span { flex: 1; min-width: 0; min-height: 48px; box-sizing: border-box; display: flex; flex-direction: column; justify-content: center; gap: 4px; padding: 14px; background: #fff; border: 1px solid ${BORDER}; border-radius: 12px; font-weight: 600; font-size: 14px; line-height: 1.3; color: ${TEXT}; }
.vda-wz-opt small { font-weight: 400; font-size: 12px; line-height: 1.4; color: ${MUTED}; }
.vda-wz-opt input:checked + span { background: ${GREEN_SOFT}; border-color: ${BRAND_LIME}; box-shadow: inset 0 0 0 1px ${BRAND_LIME}; }
.vda-wz-opt input:focus-visible + span { outline: 3px solid ${GREEN}; outline-offset: 2px; }
.vda-wz-step-btn { width: 44px; height: 44px; border: none; background: none; padding: 0; cursor: pointer; display: flex; align-items: center; justify-content: center; color: ${GREEN}; }
.vda-wz-step-btn:disabled { color: ${MUTED}; opacity: .5; cursor: default; }
@media (max-width: 1120px) { .vda-wz { margin: 0 40px; } }
@media (max-width: 1000px) {
  .vda-wz { grid-template-columns: minmax(0, 1fr); padding-bottom: 0; }
  .vda-wz-side { bottom: 0; top: auto; z-index: 20; margin: 0 -40px; padding: 12px 40px calc(16px + env(safe-area-inset-bottom)); gap: 8px; border-width: 1px 0 0; border-radius: 0; }
  .vda-wz-sum { display: none; }
}
@media (max-width: 768px) {
  .vda-wz { display: flex; flex-direction: column; align-items: stretch; gap: 0; min-height: 100dvh; margin: 0; padding: 0; }
  .vda-wz h1 { font-weight: 700; font-size: 28px; }
  .vda-wz-bar { display: flex; align-items: center; gap: 4px; min-height: 56px; box-sizing: border-box; padding: 0 16px 0 6px; background: #fff; border-bottom: 1px solid ${BORDER}; font: 600 16px ${FONT_DISPLAY}; color: ${TEXT}; }
  .vda-wz-form { flex: 1; gap: 16px; padding: 0 16px 24px; }
  .vda-wz-head { display: flex; flex-direction: column; gap: 6px; margin: 0 -16px; padding: 12px 16px 8px; background: #fff; }
  .vda-wz-step { font-size: 11px; color: ${MUTED}; }
  .vda-wz-segs { display: flex; gap: 4px; }
  .vda-wz-segs i { flex: 1; height: 4px; border-radius: 2px; background: ${BORDER}; }
  .vda-wz-segs i.on { background: ${BRAND_LIME}; }
  .vda-wz-form .vda-wz-card { padding: 0; background: none; border: none; border-radius: 0; }
  .vda-wz-card h2, .vda-wz-group > legend { font-family: ${FONT_MONO}; font-weight: 700; font-size: 11px; line-height: 1.4; color: ${MUTED}; text-transform: uppercase; }
  .vda-wz-group > legend { margin-bottom: 10px; }
  .vda-wz-grid { grid-template-columns: repeat(var(--cols-m), minmax(0, 1fr)); gap: 10px; }
  .vda-wz-side { margin: 0; padding: 12px 16px calc(16px + env(safe-area-inset-bottom)); }
}
`;

/** Grupo de opções em cartões: uma só (`multi` = várias). Setas e espaço funcionam pelo teclado. */
export function Opcoes({ legend, options, value, onChange, cols = 3, colsMobile = 1, multi = false }) {
  const name = useId();
  return (
    <fieldset className="vda-wz-group vda-jg-card vda-wz-card">
      {/* O título fica dentro do cartão: um legend solto subiria para a borda. */}
      <legend style={{ float: "left", width: "100%" }}>{legend}</legend>
      <div className="vda-wz-grid" style={{ clear: "both", "--cols": cols, "--cols-m": colsMobile }}>
        {options.map((o) => (
          <label key={o.id} className="vda-wz-opt">
            <input type={multi ? "checkbox" : "radio"} name={name} className="vda-sr" checked={multi ? value.includes(o.id) : value === o.id} onChange={() => onChange(o.id)} />
            <span>{o.icon}{o.label}{o.detail && <small>{o.detail}</small>}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Resumo({ answers }) {
  const teams = (answers.favoriteTeams || []).map(teamLabel);
  const lines = [
    ["Países", joinNames(answers.countries || [])],
    ["Times", teams.length ? joinNames(teams) : answers.noFavorites ? "Sem favoritos" : ""],
    ["Datas", dateRange(answers.dateStart, answers.dateEnd)],
    ["Viajantes", travelersLabel(answers.adults, answers.kids)],
    ["Orçamento", budgetLabel(answers.budget || answers.budgetCustom)],
  ];
  return (
    <div className="vda-wz-sum">
      <h2>Seu roteiro</h2>
      {lines.map(([label, value]) => (
        <div key={label} style={{ marginTop: 16 }}>
          <p className="vda-jg-label">{label}</p>
          <p style={{ marginTop: 2, fontWeight: value ? 600 : 400, fontSize: 15, lineHeight: 1.4, color: value ? TEXT : MUTED, overflowWrap: "anywhere" }}>{value || "A escolher"}</p>
        </div>
      ))}
    </div>
  );
}

/**
 * Moldura de cada passo do questionário no site: título, progresso, o resumo ao lado e os botões.
 * Quem está logado vê o menu do site (no celular, só a barra com fechar, como no design).
 */
export function WizardSite({ step, total, title, subtitle, answers, error, onNext, onBack, onExit, onHome, nextLabel = "Continuar", onNavigate, onLogout, children }) {
  const mobile = useIsMobile();
  const user = useAuthedUser();
  const [logged, setLogged] = useState(null); // null = ainda não sabemos
  useEffect(() => {
    let alive = true;
    supabaseBrowser().auth.getSession().then(({ data }) => alive && setLogged(!!data?.session)).catch(() => alive && setLogged(false));
    return () => { alive = false; };
  }, []);
  const exit = () => onExit(!!logged);
  const first = !onBack || step === 1;
  return (
    <div style={{ background: BG, minHeight: "100vh" }}>
      <JogosStyles />
      <style>{CSS}</style>
      {!mobile && logged && <AuthedNav active="roteiros" userName={user.name} userAvatar={user.avatar} onNavigate={onNavigate} onLogout={onLogout} />}
      {!mobile && !logged && (
        <header style={{ height: 72, boxSizing: "border-box", padding: "0 80px", background: "#fff", borderBottom: `1px solid ${BORDER}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <button type="button" aria-label="Página inicial" onClick={onHome} style={{ minHeight: 44, padding: 0, border: "none", background: "none", cursor: "pointer", display: "flex", alignItems: "center" }}><Wordmark height={40 / 1.3} /></button>
          {logged === false && <button type="button" className="vda-jg-link" onClick={exit}>Sair do questionário</button>}
        </header>
      )}
      <main className="vda-wz">
        <div className="vda-wz-bar">
          <button type="button" aria-label="Sair do questionário" onClick={exit} style={{ width: 44, height: 44, padding: 0, border: "none", background: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><X size={24} color={TEXT} aria-hidden="true" /></button>
          Novo roteiro
        </div>
        <div className="vda-wz-form">
          <div className="vda-wz-head">
            <div className="vda-wz-segs" aria-hidden="true">{Array.from({ length: total }, (_, i) => <i key={i} className={i < step ? "on" : ""} />)}</div>
            <p className="vda-wz-step">Passo {step} de {total}</p>
          </div>
          <div>
            <h1>{title}</h1>
            {subtitle && <p style={{ marginTop: 8, fontSize: mobile ? 14 : 16, lineHeight: 1.45, color: mobile ? MUTED : BODY }}>{subtitle}</p>}
          </div>
          {children}
        </div>
        <aside className="vda-wz-side" aria-label="Resumo e próximos passos">
          <Resumo answers={answers} />
          {error && <p role="alert" style={{ fontSize: 13, lineHeight: 1.4, color: FEEDBACK_ERROR_TEXT }}>{error}</p>}
          <Button fullWidth onClick={onNext}>{nextLabel}</Button>
          <Button fullWidth variant="secondaryMuted" onClick={first ? exit : onBack}>{first ? "Sair do questionário" : "Voltar"}</Button>
        </aside>
      </main>
      {!mobile && <AuthedFooter />}
    </div>
  );
}
