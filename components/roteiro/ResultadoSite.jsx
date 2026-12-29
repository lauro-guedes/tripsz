"use client";
import { Check } from "lucide-react";
import { useEffect, useState } from "react";
import { packageLabel } from "../../lib/packageTypes";
import { storyRoteiro } from "../../lib/storyCards";
import { budgetLabel, count, dateRange, joinNames, travelersLabel, tripTitle } from "../../lib/roteiroTexto";
import { teamLabel } from "../../lib/textUtils";
import { BODY, BORDER, BRAND_LIME, BRAND_LIME_SOFT, FONT_DISPLAY, FONT_MONO, GOLD, GOLD_BG, GOLD_BORDER, GREEN, GREEN_SOFT, MUTED, TEXT } from "../../lib/tokens";
import TeamBadge from "../TeamBadge";
import { CartaoSheet } from "../compartilhar/CartaoSheet";
import { CardTag, GameCardH } from "../jogos/GameCardH";
import { Chip, EmptyBox, JogosPage, SubHead } from "../jogos/siteKit";
import { SocialShell } from "../social/ui";
import { Button } from "../ui/Button";
import { Loading } from "../ui/Loading";
import { FalhaBox } from "./AvisoTela";
import { restrictionBullets } from "./RoteiroView";
import { cityOf, title, useMontar, weekdayLabel } from "./useMontar";

// Até 1000 px, a coluna da direita vira a barra com o botão de escolher, presa ao pé da tela.
const CSS = `
.vda-rs-sum { font-size: 16px; line-height: 1.4; color: ${MUTED}; margin-top: -12px !important; }
.vda-rs-note { background: ${GOLD_BG}; border: 1px solid ${GOLD_BORDER}; border-radius: 12px; padding: 0 16px; font-size: 14px; line-height: 1.5; color: ${BODY}; }
.vda-rs-note summary { min-height: 48px; display: flex; align-items: center; gap: 8px; cursor: pointer; font-weight: 700; color: ${GOLD}; }
.vda-rs-note ul { margin: 0 0 16px; padding-left: 20px; display: flex; flex-direction: column; gap: 6px; }
.vda-rs-two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.vda-rs-opt { position: relative; display: flex; cursor: pointer; }
.vda-rs-opt > span { flex: 1; min-width: 0; box-sizing: border-box; display: flex; flex-direction: column; gap: 4px; padding: 16px; background: #fff; border: 1px solid ${BORDER}; border-radius: 12px; font-weight: 700; font-size: 16px; line-height: 1.3; color: ${TEXT}; }
.vda-rs-opt small { font-weight: 400; font-size: 13px; line-height: 1.4; color: ${MUTED}; }
.vda-rs-opt input:checked + span { background: ${GREEN_SOFT}; border-color: ${BRAND_LIME}; box-shadow: inset 0 0 0 1px ${BRAND_LIME}; }
.vda-rs-opt input:focus-visible + span { outline: 3px solid ${GREEN}; outline-offset: 2px; }
.vda-rs-opt input:disabled + span { background: #f8fafc; cursor: not-allowed; }
.vda-rs-day { font-family: ${FONT_MONO}; font-weight: 700; font-size: 11px; line-height: 1.4; color: ${GREEN}; text-transform: uppercase; }
.vda-rs-days { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 16px; }
.vda-rs-side { position: sticky; top: 24px; }
.vda-rs-row { display: flex; justify-content: space-between; gap: 16px; font-size: 14px; line-height: 1.4; color: ${MUTED}; }
.vda-rs-row b { font-weight: 600; color: ${TEXT}; text-align: right; overflow-wrap: anywhere; }
@media (max-width: 1000px) {
  .vda-rs-side { bottom: 0; top: auto; z-index: 20; margin: 0 -40px; padding: 12px 40px calc(16px + env(safe-area-inset-bottom)); background: #fff; border-top: 1px solid ${BORDER}; }
  .vda-rs-side .vda-jg-card { padding: 0; border: none; border-radius: 0; }
  .vda-rs-wide { display: none !important; }
}
@media (max-width: 768px) {
  .vda-rs-sum { margin: 0 16px !important; padding: 14px 16px; background: ${BRAND_LIME_SOFT}; border: 2px solid ${BRAND_LIME}; border-radius: 12px; font-size: 14px; color: ${TEXT}; }
  .vda-rs-side { bottom: var(--vda-tabs, 0px); margin: 0; padding: 12px 16px; }
  .vda-rs-opt > span { padding: 14px; font-size: 14px; }
}
`;

/** Um jogo do roteiro no formato do cartão de jogo do site. Sem horário confirmado, não mostra hora. */
function JogoDoRoteiro({ g }) {
  const noTime = !g.kickoff || g.status === "PST" || g.status === "TBD";
  const row = {
    kickoff: g.kickoff || `${g.matchDate}T12:00:00-03:00`,
    home_team: g.home?.name || "", away_team: g.away?.name || "", home_logo: g.home?.logo, away_logo: g.away?.logo,
    venue_name: g.venue?.name, venue_city: g.venue?.city, league_name: g.competition?.name,
  };
  return (
    <GameCardH game={row} center={noTime ? "×" : undefined} status={noTime ? "Horário a definir" : null} tag={g.rivalry ? <CardTag>{g.rivalry}</CardTag> : g.favorite ? <CardTag>Favorito</CardTag> : null}>
      {g.approxLocation && <p style={{ fontSize: 13, lineHeight: 1.4, color: GOLD }}>Local provável. Confirme o estádio antes de reservar.</p>}
    </GameCardH>
  );
}

/** Junta os dias seguidos na mesma cidade: [{ city, from, to, items }]. O dia de deslocamento já conta na cidade de chegada. */
function byCity(items, games) {
  const blocks = [];
  items.forEach((it, i) => {
    const next = items.slice(i).find((x) => x.type === "game");
    const game = it.type === "game" || it.type === "arrival" || it.type === "travel" ? games.get(next?.gameId) : null;
    const last = blocks.at(-1);
    const city = game ? cityOf(game) : it.city || last?.city || "";
    const nums = it.day.match(/\d+/g);
    if (last && last.city === city) { last.items.push(it); last.to = nums.at(-1); }
    else blocks.push({ city, from: nums[0], to: nums.at(-1), items: [it] });
  });
  return blocks;
}

function DiaADia({ items, games }) {
  return byCity(items, games).map((b) => (
    <section key={`${b.city}-${b.from}`} className="vda-jg-card" aria-label={b.city} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div>
        <h2 style={{ fontSize: 22 }}>{b.city}</h2>
        <p className="vda-rs-day" style={{ marginTop: 4 }}>{b.from === b.to ? `Dia ${b.from}` : `Dia ${b.from}–${b.to}`}</p>
      </div>
      <ul className="vda-rs-days">
        {b.items.map((it) => {
          const game = it.type === "game" && games.get(it.gameId);
          const note = game && it.body.includes("Deslocamento") ? it.body.slice(it.body.indexOf("Deslocamento")) : null;
          return (
            <li key={it.date}>
              <p className="vda-rs-day" style={{ color: MUTED, marginBottom: 6 }}>{/^\d+–/.test(it.day) ? `Dias ${it.day}` : it.day}</p>
              {game ? <>{note && <p className="vda-jg-text" style={{ marginBottom: 8 }}>{note}</p>}<JogoDoRoteiro g={game} /></> : <><p style={{ fontWeight: 700, fontSize: 15, lineHeight: 1.35, color: TEXT }}>{it.title}</p><p className="vda-jg-text" style={{ marginTop: 2 }}>{it.body}</p></>}
            </li>
          );
        })}
      </ul>
    </section>
  ));
}

function Montar({ m, suggested, games }) {
  return (
    <>
      <section className="vda-jg-card" aria-label="Filtros" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <p className="vda-jg-text">Marque os jogos que quer ver. Os que não cabem com os já marcados ficam bloqueados.</p>
        {m.loadingAll && <p role="status" className="vda-jg-text">Carregando todos os jogos...</p>}
        {m.countries.length > 1 && (
          <div role="group" aria-label="País" className="vda-jg-chips">
            <Chip on={!m.country} onClick={m.allCountries}>Todos</Chip>
            {m.countries.map((c) => <Chip key={c} on={m.country === c} onClick={() => m.pickCountry(c)}>{c} ({m.all.filter((g) => g.country === c).length})</Chip>)}
          </div>
        )}
        {m.showLeagues && (
          <div role="group" aria-label="Liga" className="vda-jg-chips">
            {m.leagueList.map(([name, n]) => <Chip key={name} on={m.leagueSel.has(name)} onClick={() => m.toggleLeague(name)}>{name} ({n})</Chip>)}
          </div>
        )}
        {m.hasFav && <div className="vda-jg-chips"><Chip on={m.onlyFav} onClick={() => m.setOnlyFav(!m.onlyFav)}>Favoritos e clássicos</Chip></div>}
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 24, rowGap: 12 }}>
          {suggested && <button type="button" className="vda-jg-link" onClick={m.applySuggested}>Partir do sugerido</button>}
          {m.picked.size > 0 && <button type="button" className="vda-jg-link" onClick={m.clear}>Limpar marcados</button>}
          <p className="vda-jg-label" style={{ marginLeft: "auto" }}>{m.shown.length} de {count(m.all.length, "jogo", "jogos")}</p>
        </div>
      </section>
      {m.back && <p role="status" className="vda-rs-note" style={{ padding: 16 }}>Esse roteiro volta para {m.back}. Dá para fazer, mas encarece e cansa; veja se não prefere agrupar por país.</p>}
      {m.all.length === 0 && !m.loadingAll && <EmptyBox title="Sem jogos para escolher" text="Não encontramos jogos possíveis neste roteiro." />}
      {m.groups.map((grp) => (
        <fieldset key={grp.date} style={{ minWidth: 0, margin: 0, padding: 0, border: "none", display: "flex", flexDirection: "column", gap: 8 }}>
          <legend className="vda-jg-label" style={{ padding: 0, marginBottom: 8 }}>{weekdayLabel(grp.date)}</legend>
          {grp.games.map((g) => {
            const reason = m.blocked(g);
            const place = [g.venue?.name, cityOf(g) !== g.venue?.name && cityOf(g), g.country, g.competition?.name].filter(Boolean).join(" · ");
            return (
              <label key={g.id} className="vda-rs-opt">
                <input type="checkbox" className="vda-sr" checked={m.picked.has(g.id)} disabled={!!reason} onChange={() => m.toggle(g)} />
                <span style={{ flexDirection: "row", alignItems: "center", gap: 12, fontSize: 15 }}>
                  <TeamBadge name={g.home?.name} url={g.home?.logo} size={28} resolve />
                  <TeamBadge name={g.away?.name} url={g.away?.logo} size={28} resolve />
                  <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2, color: reason ? MUTED : TEXT }}>
                    {title(g)}
                    <small>{place}{g.approxLocation ? " · local provável" : ""}</small>
                    {(g.rivalry || g.favorite) && <small style={{ color: GREEN, fontWeight: 600 }}>{g.rivalry || "Favorito"}</small>}
                    {reason && <small style={{ color: GOLD, fontWeight: 600 }}>{reason}</small>}
                  </span>
                  <span aria-hidden="true" style={{ width: 24, height: 24, boxSizing: "border-box", flexShrink: 0, borderRadius: 6, border: `1.5px solid ${m.picked.has(g.id) ? GREEN : BORDER}`, background: m.picked.has(g.id) ? GREEN : "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>{m.picked.has(g.id) && <Check size={16} color="#fff" />}</span>
                </span>
              </label>
            );
          })}
        </fieldset>
      ))}
      {m.items.length > 0 && <><h2>Seu roteiro, dia a dia</h2><DiaADia items={m.items} games={games} /></>}
    </>
  );
}

function Conteudo({ answers, trip, plan, options, chosenOption, onChooseOption, onLoadAllGames }) {
  const mine = options.find((o) => o.key === "A");
  const ours = options.find((o) => o.key === "B");
  const [view, setView] = useState(chosenOption || "B");
  const [sharing, setSharing] = useState(false);
  useEffect(() => { if (chosenOption) setView(chosenOption); }, [chosenOption]);
  const m = useMontar({ trip, suggested: ours, saved: mine, chosen: chosenOption === "A", onLoadAll: onLoadAllGames, active: view === "A" });
  const games = new Map([...(plan?.possible || []), ...(plan?.custom?.games || []), ...(plan?.selected || [])].map((g) => [g.id, g]));
  const isMine = view === "A";
  const chosen = isMine ? m.confirmed : chosenOption === "B";
  const empty = isMine && m.picked.size === 0;
  const now = isMine ? { days: m.days, games: m.picked.size, cities: m.cities } : { days: ours.days, games: ours.gamesCount, cities: ours.cities };
  const nowGames = isMine ? m.pickedGames : (ours.items || []).filter((it) => it.type === "game").map((it) => games.get(it.gameId)).filter(Boolean);
  const lines = [
    ["Duração", now.days ? count(now.days, "dia", "dias") : ""],
    ["Jogos", now.games ? String(now.games) : ""],
    ["Cidades", now.cities.join(" → ")],
    ["Ligas", [...new Set((isMine ? m.pickedGames : plan?.selected || []).map((g) => g.competition?.name).filter(Boolean))].join(", ")],
    ["Viajantes", travelersLabel(answers.adults, answers.kids)],
    ["Pacote", answers.packageType ? packageLabel(answers.packageType) : ""],
    ["Orçamento", budgetLabel(answers.budget || answers.budgetCustom)],
    ["Times favoritos", joinNames((answers.favoriteTeams || []).map(teamLabel))],
  ].filter(([, value]) => value);
  const label = chosen ? "Roteiro escolhido" : empty ? "Marque ao menos um jogo" : isMine ? (mine?.custom ? "Atualizar meu roteiro" : "Escolher o meu") : "Escolher este roteiro";

  return (
    <div className="vda-jg-cols">
      <div className="vda-jg-stack">
        <details className="vda-rs-note">
          <summary>Avisos sobre este roteiro</summary>
          <ul>{restrictionBullets(trip, options).map((b) => <li key={b}>{b}</li>)}</ul>
        </details>
        <fieldset style={{ minWidth: 0, margin: 0, padding: 0, border: "none" }}>
          <legend style={{ padding: 0, marginBottom: 12, fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 20, color: TEXT }}>Escolha sua opção</legend>
          <div className="vda-rs-two">
            {[["B", "Use o nosso", ours.summary], ["A", "Monte o seu", mine?.custom ? mine.summary : "Marque os jogos que quer ver"]].map(([key, name, text]) => (
              <label key={key} className="vda-rs-opt">
                <input type="radio" name="opcao-roteiro" className="vda-sr" checked={view === key} onChange={() => setView(key)} />
                <span>{name}<small>{text}</small>{chosenOption === key && <small style={{ color: GREEN, fontWeight: 700 }}>Escolhido</small>}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {isMine ? <Montar m={m} suggested={ours} games={games} /> : <><p className="vda-jg-text">{ours.description}</p><DiaADia items={ours.items} games={games} /></>}
        <p className="vda-jg-text" style={{ fontSize: 13 }}>Horários de Brasília. Datas e horários podem mudar; confirme antes de reservar.</p>
      </div>
      <aside className="vda-rs-side" aria-label="Resumo do roteiro">
        <div className="vda-jg-card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div className="vda-rs-wide" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <h2>Resumo</h2>
            {lines.map(([name, value]) => <p key={name} className="vda-rs-row">{name}<b>{value}</b></p>)}
            <p className="vda-jg-text" style={{ borderTop: `1px solid ${BORDER}`, paddingTop: 12, fontSize: 13 }}>O roteiro já está salvo em Meus roteiros. Dia a dia, estádios e deslocamentos são gratuitos.</p>
          </div>
          <Button fullWidth disabled={empty} variant={chosen ? "secondary" : "primary"} icon={chosen ? <Check size={18} aria-hidden="true" /> : null} onClick={chosen ? undefined : () => (isMine ? onChooseOption("A", m.pickedGames) : onChooseOption("B"))}>{label}</Button>
          {chosen && now.cities.length > 0 && <Button variant="outline" fullWidth onClick={() => setSharing(true)}>Compartilhar roteiro</Button>}
          <p role="status" className="vda-sr">{chosen ? "Roteiro escolhido." : ""}</p>
        </div>
      </aside>
      {sharing && <CartaoSheet title="Compartilhar roteiro" card={storyRoteiro({ title: joinNames([...new Set(now.cities)]), days: now.days, games: now.games, stadiums: new Set(nowGames.map((g) => g.venue?.name).filter(Boolean)).size })} onClose={() => setSharing(false)} />}
    </div>
  );
}

/** O roteiro no site: logo depois do questionário e ao abrir um roteiro salvo. */
export function ResultadoSite({ answers, trip, options, planLoading, planError, onRetryPlan, onNavigate, onLogout, ...rest }) {
  const ready = !planLoading && !planError && options.length > 0;
  const summary = [
    ready && count(trip.games.length, "jogo", "jogos"),
    ready && trip.cities.length > 0 && count(trip.cities.length, "cidade", "cidades"),
    dateRange(answers.dateStart, answers.dateEnd),
    travelersLabel(answers.adults, answers.kids),
  ].filter(Boolean).join(" · ");
  const notes = (trip.notes || []).filter((n) => n?.message);
  return (
    <SocialShell active="roteiros" wide onNavigate={onNavigate} onLogout={onLogout}>
      <JogosPage>
        <style>{CSS}</style>
        <SubHead title={tripTitle(answers.countries, answers.dateStart, answers.dateEnd)} backLabel="Voltar para Meus roteiros" onBack={() => onNavigate("roteiros")} />
        {summary && <p className="vda-rs-sum">{summary}</p>}
        {planLoading && <Loading text="Montando seu roteiro com os jogos reais..." compact />}
        {!planLoading && planError && <FalhaBox title="Não foi possível montar o roteiro" error={planError} onRetry={onRetryPlan} />}
        {!planLoading && !planError && !ready && (
          <EmptyBox title="Ainda não há jogos para este roteiro" text={notes.length ? null : "Tente outras datas ou outros países."}>
            {notes.map((n) => <p key={n.message} className="vda-jg-text">{n.message}</p>)}
            <Button onClick={() => onNavigate("roteiros")}>Meus roteiros</Button>
          </EmptyBox>
        )}
        {ready && <Conteudo answers={answers} trip={trip} options={options} {...rest} />}
      </JogosPage>
    </SocialShell>
  );
}
