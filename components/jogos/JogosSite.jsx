"use client";
import { ChevronRight, Plus, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { GAMES_CHANGED_EVENT } from "../../lib/gamesEvents";
import { stadiumVisits } from "../../lib/gameDetailsCore";
import { seasonOfGame } from "../../lib/gameSeason";
import { gameSeason } from "../../lib/seasons";
import { todayInSaoPaulo } from "../../lib/calendarUtils";
import { BODY, BORDER, MUTED, TEXT } from "../../lib/tokens";
import { SiteTabs } from "../social/SiteTabs";
import { SocialShell } from "../social/ui";
import { num } from "../social/useMyPassport";
import { Button } from "../ui/Button";
import { Loading } from "../ui/Loading";
import { DetalhesJogoModal } from "./acompanhantes/DetalhesJogoModal";
import { MarcacoesPendentes } from "./acompanhantes/MarcacoesPendentes";
import { PessoasLinha } from "./acompanhantes/PessoasLinha";
import { DetalhesExperienciaModal } from "./detalhes/DetalhesExperienciaModal";
import { EditarLocal } from "./EditarLocal";
import { CardTag, GameCardH } from "./GameCardH";
import { JogoSalvoCard } from "./JogoSalvoCard";
import { PassaporteCard } from "./PassaporteCard";
import { EmptyBox, ErrorNote, JogosPage } from "./siteKit";
import { useHistorico } from "./useHistorico";
import { useSavedGames } from "./useSavedGames";

const LIVE = 3 * 3600 * 1000; // um jogo que acabou de começar ainda fica em Próximos

/** Os jogos guardados no calendário que ainda vão acontecer. */
function Proximos({ saved, onNavigate }) {
  const { games, error, remove, removingId } = saved;
  if (!games) return <Loading text="Carregando seu calendário..." compact />;
  const next = games.filter((g) => new Date(g.kickoff).getTime() > Date.now() - LIVE);
  return (
    <div className="vda-jg-stack">
      <ErrorNote>{error}</ErrorNote>
      {next.length > 0 && <ul className="vda-jg-list">{next.map((g) => <li key={g.id}><JogoSalvoCard game={g} onRemove={remove} removingId={removingId} /></li>)}</ul>}
      {next.length === 0 && !error && (
        <EmptyBox title="Nenhum jogo no seu calendário" text="Busque um jogo a que você quer ir e guarde no calendário. Ele aparece aqui.">
          <Button onClick={() => onNavigate("buscar")}>Buscar jogos</Button>
        </EmptyBox>
      )}
      <div className="vda-jg-actions">
        {next.length > 0 && <Button variant="outline" onClick={() => onNavigate("buscar")}>Buscar jogos</Button>}
        <Button variant="secondary" onClick={() => onNavigate("calendario")}>Ver calendário</Button>
      </div>
      {next.length > 0 && <p className="vda-jg-text" style={{ fontSize: 12 }}>Horários de Brasília. Salvar um jogo não reserva ingressos.</p>}
    </div>
  );
}

/** Os jogos a que a pessoa já foi, por temporada. */
function JaFui({ h, onNavigate, onCompanions, onDetails, onPeople }) {
  const { games, all, error, people, search, setSearch, seasonFilter, setSeasonFilter, seasons, seasonByKey, filtered, grouped, orderedSeasons, xpInfo } = h;
  if (!games) return <Loading compact />;
  if (all.length === 0) {
    return error ? <ErrorNote>{error}</ErrorNote> : (
      <EmptyBox title="Você ainda não registrou nenhum jogo" text="Registre os jogos a que você já foi para eles contarem no seu Passaporte de Estádios.">
        <Button onClick={() => onNavigate("registrar-jogo")}>Registrar jogo</Button>
      </EmptyBox>
    );
  }
  return (
    <div className="vda-jg-stack">
      <ErrorNote>{error}</ErrorNote>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <label style={{ position: "relative", flex: "2 1 240px", minWidth: 0 }}>
          <Search size={18} color={MUTED} aria-hidden="true" style={{ position: "absolute", left: 14, top: 15 }} />
          <input type="search" className="vda-jg-field" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por clube ou estádio" aria-label="Buscar por clube ou estádio" style={{ paddingLeft: 42 }} />
        </label>
        <select className="vda-jg-field" aria-label="Temporada" value={seasonFilter} onChange={(e) => setSeasonFilter(e.target.value)} style={{ flex: "1 1 200px", width: "auto" }}>
          <option value="todas">Todas as temporadas</option>
          {seasons.map((s) => <option key={s.key} value={s.key}>Temporada {s.label}</option>)}
        </select>
      </div>
      {filtered.length === 0 && <EmptyBox title="Nenhum jogo encontrado" text="Confira o nome do clube ou do estádio, ou escolha outra temporada." />}
      {orderedSeasons.map((key) => (
        <section key={key} aria-label={`Temporada ${seasonByKey.get(key)?.label}`} className="vda-jg-stack">
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
            <h2>Temporada {seasonByKey.get(key)?.label}</h2>
            <p className="vda-jg-label">{grouped[key].length} {grouped[key].length === 1 ? "jogo" : "jogos"}</p>
          </div>
          <ul className="vda-jg-list">
            {grouped[key].map((g) => {
              const xp = xpInfo.byId.get(g.id);
              const scored = g.home_score != null && g.away_score != null;
              const who = people[g.id];
              const withPeople = who && (who.people || []).length + (who.invites || []).length > 0;
              const row = { ...g, kickoff: `${String(g.match_date).slice(0, 10)}T12:00:00-03:00`, venue_name: g.stadium || g.country, venue_city: g.city, league_name: g.competition };
              return (
                <li key={g.id}>
                  <GameCardH game={row} past center={scored ? `${g.home_score} × ${g.away_score}` : "×"} status={scored ? "Encerrado" : null} tag={xp && <CardTag title="XP que este jogo gerou">+{num(xp.total)} XP</CardTag>}>
                    {withPeople && <PessoasLinha info={who} onOpen={() => onPeople(g.id)} />}
                    <div style={{ borderTop: `1px solid ${BORDER}`, paddingTop: 12, display: "flex", flexWrap: "wrap", columnGap: 24, rowGap: 12, alignItems: "center" }}>
                      <button type="button" className="vda-jg-link" style={{ display: "inline-flex", gap: 4, alignItems: "center" }} onClick={() => onDetails(g.id)}>Ver detalhes da experiência<ChevronRight size={16} aria-hidden="true" /></button>
                      <button type="button" className="vda-jg-link" style={{ display: "inline-flex", gap: 4, alignItems: "center", color: BODY }} onClick={() => onCompanions(g)}><Plus size={16} aria-hidden="true" />{withPeople ? "Adicionar mais companhia" : "Adicionar companhia"}</button>
                      <button type="button" className="vda-jg-link red" style={{ marginLeft: "auto" }} onClick={() => h.remove(g.id)}>Remover este jogo</button>
                    </div>
                  </GameCardH>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** "Esta temporada": conta os jogos da temporada atual da competição de cada um (ano corrido ou julho a junho). */
function Temporada({ games, xpInfo }) {
  const today = todayInSaoPaulo();
  const now = games.filter((g) => seasonOfGame(g).key === gameSeason(today, g).key);
  const xps = now.map((g) => xpInfo.byId.get(g.id)).filter(Boolean);
  const lines = [
    ["Jogos", num(now.length)],
    ["Estádios novos", num(xps.filter((x) => x.parts.some((part) => part.key === "stadium")).length)],
    ["XP ganho", `+${num(xps.reduce((sum, x) => sum + x.total, 0))}`],
  ];
  return (
    <section aria-labelledby="vda-temporada" className="vda-jg-card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <h2 id="vda-temporada">Esta temporada</h2>
      {lines.map(([label, value]) => <p key={label} style={{ display: "flex", justifyContent: "space-between", fontSize: 15, lineHeight: 1.3, color: BODY }}>{label}<b style={{ fontWeight: 800, color: TEXT }}>{value}</b></p>)}
    </section>
  );
}

/** Meus jogos no site: os próximos, os que a pessoa já foi e, ao lado, o Passaporte e o resumo da temporada. */
export function JogosSite({ tab, onTab, onNavigate, onLogout, onCompanions }) {
  const saved = useSavedGames({ onLogout });
  const h = useHistorico();
  const [detailsId, setDetailsId] = useState(null); // jogo com "Detalhes da experiência" aberto
  const [peopleId, setPeopleId] = useState(null); // jogo com "quem foi com você" aberto
  // Jogo adicionado ou removido nas janelas de registro, por cima desta tela.
  const reload = useRef(null);
  reload.current = h.load;
  useEffect(() => {
    const run = () => reload.current();
    window.addEventListener(GAMES_CHANGED_EVENT, run);
    return () => window.removeEventListener(GAMES_CHANGED_EVENT, run);
  }, []);
  const details = h.all.find((g) => g.id === detailsId);
  const peopleGame = h.all.find((g) => g.id === peopleId);
  const xp = details && h.xpInfo.byId.get(details.id);

  return (
    <SocialShell active="jogos" wide onNavigate={onNavigate} onLogout={onLogout}>
      <JogosPage>
        <div className="vda-jg-cols vda-jg-main">
          <div className="vda-jg-stack">
            <div className="vda-jg-head">
              <h1>Meus jogos</h1>
              <Button onClick={() => onNavigate("registrar-jogo")}>Registrar jogo</Button>
            </div>
            <div className="vda-jg-tabs"><SiteTabs label="Meus jogos" value={tab} onChange={onTab} tabs={[["proximos", "Próximos"], ["ja-fui", "Já fui"]]} /></div>
            <MarcacoesPendentes onAccepted={h.load} />
            {tab === "ja-fui"
              ? <JaFui h={h} onNavigate={onNavigate} onCompanions={onCompanions} onDetails={setDetailsId} onPeople={setPeopleId} />
              : <Proximos saved={saved} onNavigate={onNavigate} />}
          </div>
          {h.games && !(h.error && h.all.length === 0) && (
            <aside className="vda-jg-stack vda-jg-side" aria-label="Meu Passaporte e resumo da temporada">
              <PassaporteCard games={h.all} xp={h.xpInfo.total} onOpen={() => onNavigate("conquistas")} />
              <Temporada games={h.all} xpInfo={h.xpInfo} />
            </aside>
          )}
        </div>
      </JogosPage>
      {details && (
        <DetalhesExperienciaModal
          key={details.id}
          game={details}
          xp={xp || null}
          totalXp={h.xpInfo.total}
          visits={stadiumVisits(h.all, details)}
          isFirstVisit={!!xp && xp.parts.some((part) => part.key === "stadium")}
          onClose={() => setDetailsId(null)}
          editLocalSlot={<EditarLocal game={details} onSaved={h.patch} />}
        />
      )}
      {peopleGame && <DetalhesJogoModal key={peopleGame.id} game={peopleGame} info={h.people[peopleGame.id]} onClose={() => setPeopleId(null)} onRefresh={h.refreshPeople} />}
    </SocialShell>
  );
}
