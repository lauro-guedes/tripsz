"use client";
import { Check, ChevronRight, FileUp, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { countryPt } from "../../lib/countryPt";
import { isCalendarYearGame, seasonOptionGroups } from "../../lib/seasons";
import { teamLabel } from "../../lib/textUtils";
import { BG_ALT, BODY, BORDER, GREEN, GREEN_SOFT, MUTED, TEXT } from "../../lib/tokens";
import TeamBadge from "../TeamBadge";
import { StadiumPhoto } from "../site/StadiumPhoto";
import { AvaliarEstadio } from "../social/AvaliarEstadio";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Etapas, Janela } from "../ui/Janela";
import { Loading } from "../ui/Loading";
import { ConvidarModal } from "./acompanhantes/ConvidarModal";
import { CardTag, GameCardH } from "./GameCardH";
import { ImportarJogos } from "./ImportarJogos";
import { Chip, ErrorNote, JogosStyles } from "./siteKit";
import { useRegistrarJogo } from "./useRegistrarJogo";

const MODES = [["estadio", "Estádio"], ["clube", "Clube"], ["selecao", "Seleção"]];
const PLACEHOLDER = { estadio: "Maracanã, Anfield, Camp Nou...", clube: "Flamengo, Liverpool...", selecao: "Brasil, Argentina..." };
const FIELDS = [["home", "Time da casa *"], ["away", "Time visitante *"], ["date", "Data do jogo *"], ["country", "País *"], ["stadium", "Estádio"], ["city", "Cidade"], ["competition", "Competição"]];
const EMPTY = "Nenhum jogo desta competição.";
const CSS = `
.vda-reg p, .vda-reg h3 { margin: 0; }
.vda-reg { display: flex; flex-direction: column; gap: 16px; }
.vda-reg h3 { font-size: 20px; font-weight: 800; line-height: 1.3; color: ${TEXT}; }
.vda-reg-row { width: 100%; min-height: 60px; box-sizing: border-box; display: flex; gap: 12px; align-items: center; padding: 10px 12px; background: #fff; border: 1px solid ${BORDER}; border-radius: 12px; text-align: left; cursor: pointer; font-family: inherit; }
.vda-reg-row:hover { border-color: ${GREEN}; }
.vda-reg-row b, .vda-reg-row small { display: block; }
.vda-reg-row b { font-size: 15px; font-weight: 600; line-height: 1.3; color: ${TEXT}; overflow-wrap: anywhere; }
.vda-reg-row small { margin-top: 2px; font-size: 12px; line-height: 1.4; color: ${MUTED}; }
.vda-reg-form { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 12px; }
.vda-reg-form label { display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 600; color: ${TEXT}; min-width: 0; }
@media (max-width: 480px) { .vda-reg-form { grid-template-columns: 1fr; } }
`;

/** Linha clicável: figura, título, linha de apoio e a seta (ou outra coisa) no fim. */
function Row({ figure, title, sub, end, onClick }) {
  return (
    <button type="button" className="vda-reg-row" onClick={onClick}>
      {figure}
      <span style={{ flex: 1, minWidth: 0 }}><b>{title}</b>{sub && <small>{sub}</small>}</span>
      {end}
      <ChevronRight size={20} color={MUTED} aria-hidden="true" />
    </button>
  );
}

const Thumb = ({ name, city }) => (
  <span style={{ width: 48, height: 48, borderRadius: 8, overflow: "hidden", flexShrink: 0 }}>
    <span style={{ display: "block", width: 86, height: 48, marginLeft: -19 }}><StadiumPhoto stadium={{ name, city, photo: null, lookup: true }} alt="" iconSize={20} /></span>
  </span>
);
const Round = ({ children }) => <span style={{ width: 40, height: 40, borderRadius: 20, background: GREEN_SOFT, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{children}</span>;

function Temporada({ r, onChange }) {
  const groups = seasonOptionGroups();
  const list = (label, items) => <optgroup label={label}>{items.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</optgroup>;
  return (
    <select className="vda-jg-field" aria-label="Temporada" value={r.seasonValue} onChange={(e) => onChange(e.target.value)}>
      {r.seasonKind !== "cal" && list("Temporada europeia (jul–jun)", groups.eu)}
      {r.seasonKind !== "eu" && list("Ano-calendário (jan–dez)", groups.cal)}
    </select>
  );
}

/** Registrar jogo no site: janela sobre Meus jogos. Etapa 1 de 3; "Quem foi" e "Avaliar" vêm depois. */
export function RegistrarSite({ onNavigate, onDone, onCompanions }) {
  const r = useRegistrarJogo({ onDone, onCompanions: (game) => onCompanions(game, { flow: "registro" }) });
  const [view, setView] = useState("busca"); // busca | manual | importar
  const [people, setPeople] = useState(null); // jogo com "Quem foi com você?" aberto
  const [tagged, setTagged] = useState({}); // id do jogo -> quem foi marcado aqui
  const [rating, setRating] = useState(null); // jogo com a avaliação aberta
  const [rated, setRated] = useState(() => new Set());
  const { access, venue, added, loading } = r;
  const listing = view === "busca" && (venue || loading);
  useEffect(() => { document.querySelector("[data-reg-topo]")?.scrollIntoView({ block: "nearest" }); }, [view, !!venue]);

  if (!access) return <Janela title="Registrar jogo" onClose={onDone}><Loading compact /></Janela>;
  if (!access.hasAccess) return <Janela title="Registrar jogo" onClose={onDone} footer={<Button onClick={() => onNavigate("entrar")}>Entrar</Button>}><p style={{ fontSize: 14, lineHeight: 1.5, color: BODY, margin: 0 }}>Entre na sua conta para registrar jogos no seu Passaporte de Estádios.</p></Janela>;

  const used = Math.min(access.gamesCount + r.addedThisSession, access.gamesLimit);
  const limit = !access.isPaid && used >= access.gamesLimit;
  const switchTo = (v) => { setView(v); r.setError(null); };
  const pick = (s) => {
    r.pickSuggestion(s.name, s.country);
    // O clube ou estádio define o calendário (ano corrido ou julho a junho): a busca já sai com a temporada certa.
    let seasonValue = r.seasonValue;
    if (s.country && r.searchMode !== "selecao") {
      const kind = isCalendarYearGame({ country: s.country }) ? "cal" : "eu";
      if (!seasonValue.startsWith(`${kind}:`)) {
        const group = seasonOptionGroups()[kind];
        seasonValue = (group.find((o) => o.value === `${kind}:${seasonValue.split(":")[1]}`) || group[0]).value;
        r.setSeasonValue(seasonValue);
      }
    }
    r.handleSearch({ query: s.name, seasonValue });
  };
  const changeSeason = (v) => { r.setSeasonValue(v); if (venue) r.handleSearch({ seasonValue: v }); };
  const change = () => { r.setVenue(null); r.setGames([]); r.setError(null); };
  const next = () => (added.length === 1 ? onCompanions(added[0], { flow: "registro", tagged: tagged[added[0].id] || [], rated: rated.has(added[0].id) }) : onDone());

  const card = (g) => {
    const mine = r.selectedIds.has(g.apiFixtureId) && added.find((x) => x.api_fixture_id === g.apiFixtureId);
    const busy = r.savingId === g.apiFixtureId;
    const scored = g.homeScore != null && g.awayScore != null;
    const row = { kickoff: g.date, home_team: g.home, home_logo: g.homeLogo, away_team: g.away, away_logo: g.awayLogo, venue_name: g.stadium || (!venue.isClub && venue.name), venue_city: g.city, league_name: g.competition };
    const who = mine ? tagged[mine.id] || [] : [];
    return (
      <li key={g.apiFixtureId}>
        <GameCardH game={row} past center={scored ? `${g.homeScore} × ${g.awayScore}` : "×"} status={scored ? "Encerrado" : null} tag={mine && <CardTag>Adicionado</CardTag>}>
          {mine ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <Row title="Quem foi com você?" sub={who.length ? `Com ${who.map((p) => p.firstName).join(", ")}` : "Marque amigos ou convide alguém"} onClick={() => setPeople(mine)} />
              {mine.stadium && <Row title="Avaliar o estádio" sub={rated.has(mine.id) ? "Avaliação salva" : "Cinco itens, de 0 a 5 estrelas"} end={rated.has(mine.id) ? <Check size={18} color={GREEN} aria-hidden="true" /> : <CardTag gray>Opcional</CardTag>} onClick={() => setRating(mine)} />}
              <button type="button" className="vda-jg-link red" style={{ margin: 0, alignSelf: "flex-start" }} disabled={!!r.savingId} onClick={() => r.handleRemoveGame(g)}>{busy ? "Removendo..." : "Remover do Passaporte"}</button>
            </div>
          ) : <Button variant="secondary" fullWidth disabled={!!r.savingId || limit} onClick={() => r.handleAddGame(g)}>{busy ? "Adicionando..." : "Adicionar"}</Button>}
        </GameCardH>
      </li>
    );
  };

  const search = (
    <>
      <div data-reg-topo style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <h3>Busque pelo estádio ou clube</h3>
        <p className="vda-jg-text">Adicione jogos a que você já foi para completar seu Passaporte de Estádios e subir de nível.</p>
      </div>
      <div className="vda-jg-chips" role="group" aria-label="Buscar por">{MODES.map(([m, label]) => <Chip key={m} on={r.searchMode === m} onClick={() => { r.setSearchMode(m); r.setStadiumQuery(""); r.setShowManual(false); r.setError(null); }}>{label}</Chip>)}</div>
      <form className="vda-reg" style={{ gap: 12 }} onSubmit={(e) => { e.preventDefault(); r.handleSearch(); }}>
        <div style={{ position: "relative" }}>
          <Search size={20} color={MUTED} aria-hidden="true" style={{ position: "absolute", left: 14, top: 14 }} />
          <input type="search" className="vda-jg-field" style={{ paddingLeft: 44 }} aria-label={`Buscar ${MODES.find(([m]) => m === r.searchMode)[1].toLowerCase()}`} placeholder={PLACEHOLDER[r.searchMode]} value={r.stadiumQuery} autoComplete="off" enterKeyHint="search" onChange={(e) => { r.setStadiumQuery(e.target.value); r.setPickedCountry(null); }} />
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1, minWidth: 0 }}><Temporada r={r} onChange={changeSeason} /></div>
          <Button type="submit" variant="secondary">Buscar</Button>
        </div>
      </form>
      {r.suggestions.length > 0 && (
        <section aria-label="Sugestões" className="vda-reg" style={{ gap: 8 }}>
          <p className="vda-jg-label">Sugestões</p>
          {r.suggestions.map((s) => <Row key={`${s.name}-${s.country}`} figure={r.searchMode === "estadio" ? <Thumb name={s.name} city={s.city} /> : <TeamBadge name={s.name} url={s.logo} size={32} />} title={teamLabel(s.name)} sub={[s.city, countryPt(s.country)].filter(Boolean).join(" · ")} onClick={() => pick(s)} />)}
        </section>
      )}
      {r.showManual && <Button variant="outline" fullWidth onClick={() => switchTo("manual")}>Preencher manualmente</Button>}
      <Row figure={<Round><FileUp size={20} color={GREEN} aria-hidden="true" /></Round>} title="Tem muitos jogos para adicionar?" sub={access.isPaid ? "Importe de um arquivo CSV." : "Importe de um arquivo CSV. Recurso da assinatura."} onClick={() => switchTo("importar")} />
      {!r.showManual && <button type="button" className="vda-jg-link" style={{ margin: 0, textAlign: "center" }} onClick={() => switchTo("manual")}>Não achou o estádio? Preencher manualmente</button>}
    </>
  );

  const list = (
    <>
      <div data-reg-topo style={{ display: "flex", gap: 12, alignItems: "center", background: GREEN_SOFT, borderRadius: 12, padding: "8px 16px", minHeight: 56 }}>
        {venue?.isClub ? <TeamBadge name={venue.name} url={venue.logo} size={32} /> : <Icon name="stadium" size={24} color={GREEN} />}
        <div style={{ flex: 1, minWidth: 0 }}>
          <p className="vda-jg-label" style={{ color: GREEN }}>Selecionado</p>
          <p style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.35, color: TEXT, overflowWrap: "anywhere" }}>{venue ? [venue.isClub ? teamLabel(venue.name) : venue.name, venue.city].filter(Boolean).join(" · ") : r.stadiumQuery}</p>
        </div>
        <button type="button" className="vda-jg-link" style={{ margin: 0 }} disabled={loading} onClick={change}>Trocar</button>
      </div>
      <div style={{ display: "flex", gap: 12, alignItems: "center", justifyContent: "space-between" }}>
        <h3>Jogos disponíveis</h3>
        <div style={{ width: 160, flexShrink: 0 }}><Temporada r={r} onChange={changeSeason} /></div>
      </div>
      {loading ? <Loading text="Buscando os jogos..." compact /> : (
        <>
          {r.distinctCompetitions.length > 1 && <div className="vda-jg-chips" role="group" aria-label="Competição">{["todas", ...r.distinctCompetitions].map((c) => <Chip key={c} on={r.competitionFilter === c} onClick={() => r.setCompetitionFilter(c)}>{c === "todas" ? "Todas" : c}</Chip>)}</div>}
          <p className="vda-jg-label" role="status">{r.filteredGames.length} {r.filteredGames.length === 1 ? "jogo encontrado" : "jogos encontrados"}</p>
          {r.filteredGames.length === 0 ? <p className="vda-jg-text">{EMPTY}</p> : <ul className="vda-jg-list" style={{ gap: 12 }}>{r.filteredGames.map(card)}</ul>}
        </>
      )}
    </>
  );

  const manual = (
    <form id="vda-reg-manual" className="vda-reg" onSubmit={(e) => { e.preventDefault(); r.handleManualSave(); }}>
      <div data-reg-topo style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <h3>Preencher manualmente</h3>
        <p className="vda-jg-text">O jogo conta nas suas estatísticas, mas sem placar, escalação e outros dados da partida. Os campos com * são obrigatórios.</p>
      </div>
      <div className="vda-reg-form">
        {FIELDS.map(([k, label]) => <label key={k}>{label}<input className="vda-jg-field" type={k === "date" ? "date" : "text"} max={k === "date" ? new Date().toISOString().slice(0, 10) : undefined} value={r.manual[k]} onChange={(e) => r.setManual((m) => ({ ...m, [k]: e.target.value }))} /></label>)}
      </div>
    </form>
  );

  const back = <Button variant="secondaryMuted" onClick={() => switchTo("busca")}>Voltar para a busca</Button>;
  const footer = view === "importar" ? back : view === "manual" ? (
    <><Button type="submit" disabled={r.saving || limit} onClick={() => document.getElementById("vda-reg-manual").requestSubmit()}>{r.saving ? "Salvando..." : "Salvar e continuar"}</Button>{back}</>
  ) : added.length > 1 ? <Button onClick={onDone}>Concluir</Button> : (
    <><Button disabled={added.length === 0} onClick={next}>Continuar</Button><Button variant="secondaryMuted" onClick={onDone}>{added.length ? "Concluir sem marcar ninguém" : "Cancelar"}</Button></>
  );

  return (
    <>
      <Janela title={view === "importar" ? "Importar jogos" : "Registrar jogo"} onClose={onDone} width={view === "importar" ? 760 : 640} footer={footer}>
        <JogosStyles /><style>{CSS}</style>
        <div className="vda-reg">
          {view !== "importar" && <Etapas at={1} label="Escolha o jogo" />}
          {!access.isPaid && view !== "importar" && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 16px", alignItems: "center", justifyContent: "space-between", background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 12, padding: "10px 16px" }}>
              <div style={{ flex: "1 1 200px" }}>
                <p style={{ fontSize: 13, fontWeight: 600, color: TEXT }}>{limit ? `Você chegou aos ${access.gamesLimit} jogos do plano grátis` : `${used} de ${access.gamesLimit} jogos do plano grátis`}</p>
                <div role="progressbar" aria-label="Jogos usados do plano grátis" aria-valuemin={0} aria-valuemax={access.gamesLimit} aria-valuenow={used} style={{ height: 6, borderRadius: 3, background: BG_ALT, overflow: "hidden", marginTop: 8 }}><div style={{ width: `${(used / access.gamesLimit) * 100}%`, height: "100%", background: GREEN }} /></div>
              </div>
              {limit && <button type="button" className="vda-jg-link" style={{ margin: 0 }} onClick={() => onNavigate("assinatura")}>Ver planos</button>}
            </div>
          )}
          <ErrorNote>{r.error}</ErrorNote>
          {view === "importar" ? <ImportarJogos r={r} onNavigate={onNavigate} onDone={onDone} /> : view === "manual" ? manual : listing ? list : search}
          {view === "busca" && added.length > 0 && <p className="vda-jg-text" role="status">{added.length === 1 ? "1 jogo adicionado ao seu Passaporte. Você pode adicionar outros antes de continuar." : `${added.length} jogos adicionados ao seu Passaporte. Marque quem foi com você e avalie o estádio em cada um, se quiser.`}</p>}
        </div>
      </Janela>
      {people && <ConvidarModal game={people} initialMode="existing" onClose={() => setPeople(null)} selectedUsernames={(tagged[people.id] || []).map((p) => p.username)} onTagged={(p) => setTagged((m) => ({ ...m, [people.id]: [...(m[people.id] || []), p] }))} />}
      {rating && <AvaliarEstadio source={{ gameId: rating.id }} stadium={{ name: rating.stadium, city: rating.city }} onClose={(ok) => { if (ok) setRated((s) => new Set(s).add(rating.id)); setRating(null); }} />}
    </>
  );
}
