"use client";
import { Check, Globe, Minus, Plus, X } from "lucide-react";
import { useState } from "react";
import { maxSearchDate, todayInSaoPaulo } from "../../lib/calendarUtils";
import { PACKAGE_TYPES } from "../../lib/packageTypes";
import { paceRangeLabel } from "../../lib/paceRules";
import { teamLabel } from "../../lib/textUtils";
import { BRAND_DARK, BRAND_LIME, FONT_DISPLAY, GREEN, MUTED, TEXT } from "../../lib/tokens";
import TeamBadge from "../TeamBadge";
import { ComboBusca } from "../jogos/ComboBusca";
import { Chip } from "../jogos/siteKit";
import { useIsMobile } from "../ui/useIsMobile";
import { CampoData } from "./CampoData";
import { COUNTRIES_BY_CONTINENT } from "./StepDestino";
import { TEAMS_BY_LEAGUE } from "./StepTimesFavoritos";
import { WizardSite, Opcoes } from "./WizardSite";
import { BUDGETS, CONTINENTS, FLEX_OPTS, MODALITIES, PACES, PRIORITIES, useDatas, useTeamSuggest } from "./wizardOptions";

const toggle = (list, item) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
const pairs = (list) => list.map(([id, label]) => ({ id, label }));

export function DestinoSite({ answers, setAnswers, onNext, ...shell }) {
  const [error, setError] = useState(null);
  const countries = answers.countries || [];
  // Ao editar um roteiro salvo só vêm os países: os continentes saem deles.
  const continents = answers.continents || CONTINENTS.map((c) => c.id).filter((id) => COUNTRIES_BY_CONTINENT[id].some((c) => countries.includes(c)));
  const pickContinent = (id) => setAnswers((a) => ({
    ...a,
    continents: toggle(continents, id),
    // Desmarcar o continente tira os países dele, que deixariam de aparecer na tela.
    countries: continents.includes(id) ? countries.filter((c) => !COUNTRIES_BY_CONTINENT[id].includes(c)) : countries,
  }));
  const pickCountry = (c) => { setError(null); setAnswers((a) => ({ ...a, continents, countries: toggle(countries, c) })); };
  const next = () => (countries.length ? onNext() : setError("Escolha ao menos um país antes de continuar."));
  return (
    <WizardSite {...shell} answers={answers} error={error} onNext={next} title="Para onde você quer ir?" subtitle="Escolha um ou mais continentes. Depois você refina por país.">
      <Opcoes legend="Continentes" multi colsMobile={2} value={continents} onChange={pickContinent} options={CONTINENTS.map((c) => ({ ...c, icon: <Globe size={22} color={continents.includes(c.id) ? GREEN : MUTED} aria-hidden="true" /> }))} />
      {CONTINENTS.filter((c) => continents.includes(c.id)).map((c) => (
        <section key={c.id} className="vda-jg-card vda-wz-card" aria-label={`Países: ${c.label}`}>
          <h2 style={{ marginBottom: 12 }}>Países · {c.label}</h2>
          <div className="vda-jg-chips">{COUNTRIES_BY_CONTINENT[c.id].map((p) => <Chip key={p} on={countries.includes(p)} onClick={() => pickCountry(p)}>{p}</Chip>)}</div>
        </section>
      ))}
    </WizardSite>
  );
}

export function TimesSite({ answers, setAnswers, ...shell }) {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const { suggestions, loading } = useTeamSuggest(search);
  const teams = answers.favoriteTeams || [];
  const countries = answers.countries || [];
  const none = !!answers.noFavorites;
  const pick = (team) => setAnswers((a) => ({ ...a, noFavorites: false, favoriteTeams: toggle(teams, team) }));
  const pickNone = () => setAnswers((a) => ({ ...a, noFavorites: !none, favoriteTeams: none ? teams : [] }));
  const groups = TEAMS_BY_LEAGUE.filter((g) => !countries.length || countries.includes(g.country));
  return (
    <WizardSite {...shell} answers={answers} title="Quais são seus times favoritos?" subtitle="Vamos priorizar jogos desses clubes no roteiro. Opcional.">
      <section className="vda-jg-card vda-wz-card" aria-label="Buscar time" style={{ display: "flex", flexDirection: "column", gap: 12, overflow: "visible" }}>
        <ComboBusca label="Buscar qualquer time" placeholder="Buscar qualquer time" value={search} onChange={setSearch} items={suggestions} open={open} setOpen={setOpen} itemKey={(s) => s.name} onPick={(s) => { if (!teams.includes(s.name)) pick(s.name); setSearch(""); }}
          renderItem={(s) => <><TeamBadge name={s.name} url={s.logo} size={24} /><span style={{ flex: 1, minWidth: 0 }}>{teamLabel(s.name)}{s.country && <small style={{ color: MUTED }}> · {s.country}</small>}</span>{teams.includes(s.name) && <Check size={16} color={GREEN} aria-label="já escolhido" />}</>} />
        <p role="status" className="vda-jg-text" style={{ fontSize: 13 }}>{search.trim().length < 3 ? "" : loading ? "Buscando times..." : suggestions.length ? "" : "Nenhum time encontrado com esse nome."}</p>
        {teams.length > 0 && (
          <div>
            <p className="vda-jg-label" style={{ marginBottom: 10 }}>Selecionados ({teams.length})</p>
            <div className="vda-jg-chips">{teams.map((t) => <button key={t} type="button" className="vda-jg-chip" onClick={() => pick(t)} aria-label={`Remover ${teamLabel(t)}`} style={{ background: BRAND_LIME, borderColor: BRAND_LIME, color: BRAND_DARK, display: "inline-flex", gap: 8, alignItems: "center" }}>{teamLabel(t)}<X size={14} aria-hidden="true" /></button>)}</div>
          </div>
        )}
        <div className="vda-jg-chips"><Chip on={none} onClick={pickNone}>Não tenho clubes favoritos</Chip></div>
        {none && <p className="vda-jg-text">Tudo bem. Montamos o roteiro com os melhores jogos de vários clubes.</p>}
      </section>
      {groups.map((g) => (
        <Opcoes key={g.country} legend={`${g.league} · ${g.country}`} multi cols={2} value={teams} onChange={pick}
          options={g.teams.map((t) => ({ id: t, label: <span style={{ display: "flex", gap: 12, alignItems: "center" }}><TeamBadge name={t} size={24} /><span style={{ flex: 1, minWidth: 0 }}>{teamLabel(t)}</span>{teams.includes(t) ? <Check size={20} color={GREEN} aria-hidden="true" /> : <Plus size={20} color={GREEN} aria-hidden="true" />}</span> }))} />
      ))}
    </WizardSite>
  );
}

export function DatasSite({ answers, setAnswers, onNext, ...shell }) {
  const mobile = useIsMobile();
  const d = useDatas(answers, setAnswers);
  const flex = answers.flexLevel || "fixed";
  const next = () => {
    if (!d.check()) return;
    setAnswers((a) => ({ ...a, flexLevel: flex }));
    onNext();
  };
  const field = { flex: "1 1 140px", minWidth: 0, display: "flex", flexDirection: "column", gap: 6 };
  const label = { fontWeight: 600, fontSize: 13, lineHeight: 1.3, color: TEXT };
  return (
    <WizardSite {...shell} answers={answers} error={d.error} onNext={next} title="Quando você quer viajar?" subtitle="Escolha ida, volta e o quanto pode flexibilizar. Datas até 6 meses à frente.">
      <section className="vda-jg-card vda-wz-card" aria-label="Datas da viagem">
        <h2 style={{ marginBottom: 12 }}>Datas</h2>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <div style={field}><p style={label}>Data de ida</p><CampoData plain label="Data de ida" value={answers.dateStart} min={todayInSaoPaulo()} max={maxSearchDate()} isMobile={mobile} onChange={d.pickStart} /></div>
          <div style={field}><p style={label}>Data de volta</p><CampoData plain label="Data de volta" value={answers.dateEnd} min={answers.dateStart || todayInSaoPaulo()} max={maxSearchDate()} anchor={answers.dateStart} isMobile={mobile} onChange={d.pickEnd} /></div>
        </div>
        {d.notice && <p role="status" style={{ marginTop: 10, fontSize: 13, lineHeight: 1.4, color: GREEN }}>{d.notice}</p>}
      </section>
      <Opcoes legend="Flexibilidade" options={FLEX_OPTS} value={flex} onChange={(id) => setAnswers((a) => ({ ...a, flexLevel: id }))} />
    </WizardSite>
  );
}

function Contador({ label, value, onChange }) {
  return (
    <div role="group" aria-label={label} style={{ flex: "1 1 220px", display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: 52, padding: "0 6px 0 14px", background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12 }}>
      <p style={{ fontWeight: 600, fontSize: 14, color: TEXT }}>{label}</p>
      <div style={{ display: "flex", alignItems: "center" }}>
        <button type="button" className="vda-wz-step-btn" aria-label={`Menos ${label.toLowerCase()}`} disabled={value === 0} onClick={() => onChange(value - 1)}><Minus size={18} aria-hidden="true" /></button>
        <p aria-live="polite" style={{ minWidth: 24, textAlign: "center", fontWeight: 700, fontSize: 18, color: TEXT }}>{value}</p>
        <button type="button" className="vda-wz-step-btn" aria-label={`Mais ${label.toLowerCase()}`} onClick={() => onChange(value + 1)}><Plus size={18} aria-hidden="true" /></button>
      </div>
    </div>
  );
}

export function PessoasSite({ answers, setAnswers, onNext, ...shell }) {
  const [error, setError] = useState(null);
  const adults = answers.adults ?? 2;
  const kids = answers.kids ?? 0;
  const set = (patch) => { setError(null); setAnswers((a) => ({ ...a, ...patch })); };
  const next = () => {
    if (!answers.packageType) return setError("Escolha o tipo de pacote que você procura.");
    if (!answers.budget && !answers.budgetCustom) return setError("Escolha um orçamento (ou digite um valor) antes de continuar.");
    set({ adults, kids }); // guarda o que está na tela, mesmo sem a pessoa ter mexido
    return onNext();
  };
  return (
    <WizardSite {...shell} answers={{ ...answers, adults, kids }} error={error} onNext={next} title="Quem vai e qual o orçamento?" subtitle="Número de viajantes e orçamento total estimado da viagem.">
      <section className="vda-jg-card vda-wz-card" aria-label="Viajantes">
        <h2 style={{ marginBottom: 12 }}>Viajantes</h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          <Contador label="Adultos" value={adults} onChange={(v) => set({ adults: v })} />
          <Contador label="Crianças" value={kids} onChange={(v) => set({ kids: v })} />
        </div>
      </section>
      <Opcoes legend="Que tipo de pacote você procura?" cols={2} options={PACKAGE_TYPES} value={answers.packageType} onChange={(id) => set({ packageType: id })} />
      <section className="vda-jg-card vda-wz-card" aria-label="Orçamento total da viagem">
        <h2 style={{ marginBottom: 12 }}>Orçamento total da viagem</h2>
        <div className="vda-jg-chips">{BUDGETS.map((b) => <Chip key={b} on={answers.budget === b} onClick={() => set({ budget: b, budgetCustom: "" })}>{b}</Chip>)}</div>
        <label style={{ display: "block", marginTop: 16, fontWeight: 600, fontSize: 13, color: TEXT }}>
          Outro valor total (R$)
          <input className="vda-jg-field" style={{ marginTop: 6, fontFamily: FONT_DISPLAY }} inputMode="numeric" value={answers.budgetCustom || ""} onChange={(e) => set({ budgetCustom: e.target.value, budget: undefined })} placeholder="Digite o orçamento total" />
        </label>
      </section>
    </WizardSite>
  );
}

export function PreferenciasSite({ answers, setAnswers, onNext, ...shell }) {
  const modality = answers.modality || "men";
  const priority = answers.priority || "classics";
  const pace = answers.pace || "spaced";
  const set = (patch) => setAnswers((a) => ({ ...a, ...patch }));
  const next = () => { set({ modality, priority, pace }); onNext(); };
  return (
    <WizardSite {...shell} answers={answers} onNext={next} nextLabel="Gerar meu roteiro" title="Como quer cruzar as partidas?" subtitle="Ajuste a prioridade e o ritmo do roteiro.">
      <div>
        <Opcoes legend="Modalidade" colsMobile={3} options={pairs(MODALITIES)} value={modality} onChange={(id) => set({ modality: id })} />
        {modality === "both" && <p role="status" className="vda-jg-text" style={{ marginTop: 10 }}>Para não misturar demais, o roteiro tende a ficar em uma modalidade e só troca quando o jogo da outra compensa.</p>}
      </div>
      <Opcoes legend="Prioridade do roteiro" cols={2} colsMobile={2} options={pairs(PRIORITIES)} value={priority} onChange={(id) => set({ priority: id })} />
      <Opcoes legend="Ritmo do roteiro" cols={2} colsMobile={2} options={PACES.map(([id, label]) => ({ id, label, detail: paceRangeLabel(id) }))} value={pace} onChange={(id) => set({ pace: id })} />
    </WizardSite>
  );
}
