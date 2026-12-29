"use client";
import { Check, MapPin } from "lucide-react";
import { RADIUS_OPTIONS, cityWithoutCountry, formatLongDate, maxSearchDate, todayInSaoPaulo } from "../../lib/calendarUtils";
import { teamLabel } from "../../lib/textUtils";
import { BODY, GOLD, GREEN, GREEN_SOFT, MUTED, TEXT } from "../../lib/tokens";
import TeamBadge from "../TeamBadge";
import { SocialShell } from "../social/ui";
import { Button } from "../ui/Button";
import { Loading } from "../ui/Loading";
import { ComboBusca } from "./ComboBusca";
import { CardTag, GameCardH } from "./GameCardH";
import { OndeAssistir } from "./OndeAssistir";
import { Chip, EmptyBox, ErrorNote, JogosPage, SubHead } from "./siteKit";
import { useBuscaJogos } from "./useBuscaJogos";

const MODES = [["clube", "Clube"], ["liga", "Liga"], ["cidade", "Cidade"], ["pais", "País"]];
const HINT = { clube: "Escolha um clube e o período para ver os jogos.", liga: "Escolha uma liga e o período para ver os jogos.", cidade: "Escolha a cidade, a data e o raio para ver os jogos por perto.", pais: "Escolha um país e o período para ver os jogos." };
const CSS = `
.vda-bus { display: grid; grid-template-columns: 340px minmax(0, 1fr); gap: 32px; align-items: start; }
.vda-bus-form { display: flex; flex-direction: column; gap: 20px; }
.vda-bus-group { display: flex; flex-direction: column; gap: 8px; border: none; margin: 0; padding: 0; min-width: 0; }
.vda-bus-form .vda-jg-chip { padding: 0 14px; }
@media (max-width: 1000px) { .vda-bus { grid-template-columns: minmax(0, 1fr); gap: 20px; } }
@media (max-width: 768px) { .vda-bus-form { background: none; border: none; padding: 0; gap: 14px; } }
`;

/** Buscar jogos no site: filtros de um lado, jogos encontrados do outro. */
export function BuscarSite({ onNavigate, onLogout }) {
  const b = useBuscaJogos({ onLogout });
  const { mode, result, searchedWith, date, savedIds, addingId } = b;
  const today = todayInSaoPaulo();
  const byCity = mode === "cidade";
  const games = result ? (result.browse ? b.shownGames : result.games) : [];
  const total = result ? (result.browse ? games.length : result.total) : 0;
  const unconfirmed = result?.unconfirmed || [];
  const nearby = result && result.total === 0 ? result.nearby || [] : [];

  const card = (g) => {
    const noTime = g.status === "PST" || g.status === "TBD";
    const row = { kickoff: g.kickoff, home_team: g.home, home_logo: g.homeLogo, away_team: g.away, away_logo: g.awayLogo, venue_name: g.venue || "Estádio a confirmar", venue_city: g.city, league_name: [g.league, g.leagueCountry !== "World" && g.leagueCountry].filter(Boolean).join(" · ") };
    const busy = addingId === g.id;
    return (
      <li key={g.id}>
        <GameCardH game={row} center={noTime ? "×" : undefined} status={noTime ? "Horário a definir" : null} tag={byCity && <CardTag gray>{g.distanceKm == null ? "Distância indisponível" : `${g.distanceKm} km de ${b.cityShort}`}</CardTag>}>
          {g.approxLocation && <p style={{ fontSize: 12, fontWeight: 600, color: GOLD }}>Local provável: confirme o estádio</p>}
          <OndeAssistir fixtureId={g.id} kickoff={g.kickoff} home={g.home} away={g.away} />
          {savedIds.has(g.id) ? (
            <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "8px 16px", minHeight: 44 }}>
              <p style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 13, fontWeight: 700, color: GREEN }}><Check size={16} aria-hidden="true" />No meu calendário</p>
              <button type="button" className="vda-jg-link red" disabled={busy} onClick={() => b.handleRemove(g)}>{busy ? "Removendo..." : "Remover do calendário"}</button>
            </div>
          ) : <Button variant="secondary" fullWidth disabled={busy} onClick={() => b.handleAdd(g)}>{busy ? "Adicionando..." : "Adicionar ao calendário"}</Button>}
        </GameCardH>
      </li>
    );
  };
  const group = (title, text, list) => list.length > 0 && (
    <section className="vda-jg-stack" aria-label={title}>
      <div><h2>{title}</h2><p className="vda-jg-text">{text}</p></div>
      <ul className="vda-jg-list">{list.map(card)}</ul>
    </section>
  );

  return (
    <SocialShell active="buscar" wide onNavigate={onNavigate} onLogout={onLogout}>
      <style>{CSS}</style>
      <JogosPage>
        <SubHead title="Buscar jogos" onBack={() => onNavigate("jogos")}><Button variant="outline" onClick={() => onNavigate("calendario")}>Ver calendário</Button></SubHead>
        <div className="vda-bus">
          <form className="vda-jg-card vda-bus-form" onSubmit={(e) => { e.preventDefault(); if (!b.loading) b.handleSearch(); }}>
            <div className="vda-jg-chips" role="group" aria-label="Buscar por">{MODES.map(([m, label]) => <Chip key={m} on={mode === m} onClick={() => b.switchMode(m)}>{label}</Chip>)}</div>
            {mode === "clube" && (
              <ComboBusca label="Clube" placeholder="Digite um clube" value={b.teamQuery} items={b.teamSuggestions} open={b.showTeamSuggestions} setOpen={b.setShowTeamSuggestions}
                onChange={(v) => { b.setTeamQuery(v); if (b.team && v !== teamLabel(b.team.name)) b.setTeam(null); }}
                onPick={(t) => { b.setTeam(t); b.setTeamQuery(teamLabel(t.name)); b.setTeamSuggestions([]); }}
                itemKey={(t) => `${t.name}-${t.country}`} renderItem={(t) => <><TeamBadge name={t.name} url={t.logo} size={22} />{teamLabel(t.name)}{t.country ? ` · ${t.country}` : ""}</>} />
            )}
            {byCity && (
              <ComboBusca label="Cidade" placeholder="Digite uma cidade" value={b.cityQuery} items={b.suggestions} open={b.showSuggestions} setOpen={b.setShowSuggestions}
                onChange={(v) => { b.setCityQuery(v); if (b.city && v !== b.city.label) b.setCity(null); }} onPick={b.pickCity}
                itemKey={(c) => c.label} renderItem={(c) => <><MapPin size={14} color={MUTED} aria-hidden="true" />{c.label}</>} />
            )}
            {mode === "liga" && (
              <select className="vda-jg-field" aria-label="Liga" value={b.leagueId} onChange={(e) => b.setLeagueId(e.target.value)}>
                <option value="">Escolha uma liga</option>
                {b.options.leagues.map((l) => <option key={l.id} value={l.id}>{l.country && l.country !== "World" ? `${l.name} · ${l.country}` : l.name}</option>)}
              </select>
            )}
            {mode === "pais" && (
              <select className="vda-jg-field" aria-label="País" value={b.country} onChange={(e) => b.setCountry(e.target.value)}>
                <option value="">Escolha um país</option>
                {b.options.countries.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            )}
            <div className="vda-bus-group">
              <label className="vda-jg-label" htmlFor="vda-bus-data">{byCity ? "Data do jogo" : "A partir de"}</label>
              <input id="vda-bus-data" type="date" className="vda-jg-field" style={{ WebkitAppearance: "none", appearance: "none", textAlign: "left" }} value={date} min={today} max={maxSearchDate()} onChange={(e) => b.setDate(e.target.value && e.target.value < today ? today : e.target.value)} />
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                <p style={{ fontSize: 12, color: MUTED }}>Até 6 meses à frente</p>
                {date !== today && <button type="button" className="vda-jg-link" onClick={() => b.setDate(today)}>Usar hoje</button>}
              </div>
            </div>
            <fieldset className="vda-bus-group">
              <legend className="vda-jg-label" style={{ padding: 0, marginBottom: 8 }}>{byCity ? "Raio de busca" : "Período"}</legend>
              <div className="vda-jg-chips">
                {byCity ? RADIUS_OPTIONS.map((r) => <Chip key={r} on={b.radius === r} onClick={() => b.setRadius(r)}>{r} km</Chip>) : [7, 15, 30, 60].map((d) => <Chip key={d} on={b.days === d} onClick={() => b.setDays(d)}>{d} dias</Chip>)}
              </div>
            </fieldset>
            <Button type="submit" fullWidth disabled={b.loading}>{b.loading ? "Buscando..." : "Buscar jogos"}</Button>
            <p style={{ fontSize: 12, lineHeight: 1.5, color: MUTED }}>{byCity ? "Distâncias aproximadas, em linha reta, a partir da cidade escolhida." : "Jogos das principais ligas que acompanhamos."} Horários de Brasília.</p>
          </form>

          <div className="vda-jg-stack">
            <div role="status">
              {b.lastAdded && (
                <div style={{ background: GREEN_SOFT, borderRadius: 8, padding: "4px 16px", display: "flex", columnGap: 16, alignItems: "center", flexWrap: "wrap", minHeight: 44 }}>
                  <p style={{ fontSize: 14, lineHeight: 1.4, color: BODY, flex: "1 1 220px", padding: "8px 0" }}>{b.lastAdded} está no seu calendário.</p>
                  <button type="button" className="vda-jg-link" style={{ margin: 0 }} onClick={() => onNavigate("calendario")}>Ver calendário</button>
                </div>
              )}
            </div>
            <ErrorNote>{b.error}</ErrorNote>
            {b.loading && <Loading text="Buscando jogos..." compact />}
            {!b.loading && !result && !b.error && <EmptyBox title="Encontre seu próximo jogo" text={HINT[mode]} />}
            {!b.loading && result && searchedWith && (
              <>
                <div>
                  <p className="vda-jg-label" role="status">{total} {total === 1 ? "jogo encontrado" : "jogos encontrados"}</p>
                  <p className="vda-jg-text" style={{ marginTop: 4, color: TEXT }}>{result.browse ? `${teamLabel(searchedWith.subject)} · de ${formatLongDate(searchedWith.date)} até ${formatLongDate(result.to)}` : `${formatLongDate(searchedWith.date)} · até ${searchedWith.radius} km de ${cityWithoutCountry(searchedWith.cityLabel)}`}</p>
                </div>
                {result.stale && <p style={{ fontSize: 12, lineHeight: 1.5, color: GOLD }}>Nossa fonte de dados está instável agora. Esses jogos podem estar um pouco desatualizados.</p>}
                {result.browse && result.truncated && <p style={{ fontSize: 12, lineHeight: 1.5, color: GOLD }}>Mostrando os primeiros {result.games.length} de {result.total} jogos. Reduza o período para ver o resto.</p>}
                {result.browse && b.browseCities.length > 1 && (
                  <div className="vda-jg-chips" role="group" aria-label="Filtrar por cidade">{[["", "Todas"], ...b.browseCities.map((c) => [c, c])].map(([v, label]) => <Chip key={label} on={b.cityFilter === v} onClick={() => b.setCityFilter(v)}>{label}</Chip>)}</div>
                )}
                {total === 0 && !unconfirmed.length && <EmptyBox title={result.browse ? "Nenhum jogo nesse período" : "Nenhum jogo nesse raio"} text={result.browse ? "Tente um período maior ou outra data de início." : "Tente aumentar o raio ou escolher outra data."} />}
                {games.length > 0 && <ul className="vda-jg-list">{games.map(card)}</ul>}
                {group("Jogos em datas próximas", `Nada em ${formatLongDate(searchedWith.date)}, mas há jogos no mesmo raio em até 10 dias antes ou depois.`, nearby)}
                {group("Estádio não confirmado", "Jogos do mesmo país ainda sem local definido. Podem estar dentro ou fora do raio escolhido.", unconfirmed)}
                <p style={{ fontSize: 12, lineHeight: 1.5, color: MUTED }}>Datas e horários podem mudar: confira no site oficial do clube antes de ir. Salvar um jogo não reserva ingressos.</p>
              </>
            )}
          </div>
        </div>
      </JogosPage>
    </SocialShell>
  );
}
