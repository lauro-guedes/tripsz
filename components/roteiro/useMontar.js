"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { haversineKm } from "../../lib/citiesCore";
import { teamLabel } from "../../lib/textUtils";
import { buildDayPlan } from "../../lib/tripOptions";
import { requiredGap } from "../../lib/tripPlanner";

const DAY_MS = 86400000;
const dayNum = (d) => {
  const [y, m, dd] = d.split("-").map(Number);
  return Math.round(Date.UTC(y, m - 1, dd) / DAY_MS);
};
export const byTime = (a, b) => (a.matchDate + (a.kickoff || "")).localeCompare(b.matchDate + (b.kickoff || ""));
export const cityOf = (g) => g.venue?.city || g.venue?.name || "";
export const title = (g) => `${teamLabel(g.home?.name || "")} x ${teamLabel(g.away?.name || "")}`;
export const weekdayLabel = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "short", timeZone: "UTC" }).replace(".", "").toUpperCase();

/** Por que `g` não cabe junto dos jogos já marcados? (devolve o texto, ou null se cabe) */
function conflictReason(g, picked) {
  for (const s of picked) {
    const [a, b] = byTime(s, g) <= 0 ? [s, g] : [g, s];
    const need = requiredGap(a, b, 0); // só o deslocamento: o ritmo é escolha da pessoa
    const gap = Math.abs(dayNum(g.matchDate) - dayNum(s.matchDate));
    if (gap < need) {
      const km = Math.round(haversineKm(a.lat, a.lon, b.lat, b.lon));
      return gap === 0 ? `Mesmo dia de ${title(s)}` : `Precisa de ${need} ${need === 1 ? "dia" : "dias"} desde ${cityOf(s)} (${Number.isFinite(km) ? `${km} km` : "distância"})`;
    }
  }
  return null;
}

/** O roteiro, em ordem de data, volta a um país que já deixou? (devolve o país, ou null) */
function backtrackCountry(sorted) {
  const left = new Set();
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i - 1].country !== sorted[i].country) left.add(sorted[i - 1].country);
    if (left.has(sorted[i].country)) return sorted[i].country;
  }
  return null;
}

/**
 * Opção A, "monte do seu jeito": os jogos possíveis, os filtros, os marcados e o dia a dia deles.
 * `active`: a tela da opção está aberta (só então pede ao servidor a lista completa de um roteiro salvo).
 */
export function useMontar({ trip, suggested, saved, chosen, onLoadAll, active = true }) {
  // Plano salvo não traz todos os jogos possíveis: pede o resto uma vez (os já marcados nunca somem da lista).
  const limited = !!trip.gamesPossibleLimited && !!onLoadAll;
  const [loadedAll, setLoadedAll] = useState(!limited);
  const loadingAll = active && !loadedAll;
  const asked = useRef(false);
  useEffect(() => {
    if (!active || !limited || asked.current) return;
    asked.current = true;
    Promise.resolve(onLoadAll()).finally(() => setLoadedAll(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);
  const all = useMemo(() => {
    const byId = new Map();
    for (const g of [...(trip.gamesPossible || []), ...((saved && saved.games) || [])]) byId.set(g.id, g);
    return [...byId.values()].filter((g) => g.matchDate && g.lat != null && g.lon != null).sort(byTime);
  }, [trip.gamesPossible, saved]);
  const countries = useMemo(() => [...new Set(all.map((g) => g.country).filter(Boolean))], [all]);
  const [picked, setPicked] = useState(() => new Set((saved && saved.custom && saved.gameIds) || []));
  const [country, setCountry] = useState("");
  const [leagueSel, setLeagueSel] = useState(() => new Set());
  const [onlyFav, setOnlyFav] = useState(false);

  const pickedGames = all.filter((g) => picked.has(g.id));
  const blocked = (g) => (picked.has(g.id) ? null : conflictReason(g, pickedGames));
  const inCountry = all.filter((g) => !country || g.country === country);
  // ligas do país escolhido (ou do único país), da que tem mais jogos pra que tem menos
  const leagueList = useMemo(() => {
    const count = new Map();
    for (const g of inCountry) if (g.competition?.name) count.set(g.competition.name, (count.get(g.competition.name) || 0) + 1);
    return [...count.entries()].sort((x, y) => y[1] - x[1]);
  }, [inCountry]);
  const showLeagues = (country || countries.length === 1) && leagueList.length > 1;
  const pickCountry = (c) => { setCountry(country === c ? "" : c); setLeagueSel(new Set()); };
  const toggleLeague = (name) => setLeagueSel((prev) => { const n = new Set(prev); if (n.has(name)) n.delete(name); else n.add(name); return n; });
  const shown = inCountry.filter((g) => (leagueSel.size === 0 || leagueSel.has(g.competition?.name) || picked.has(g.id)) && (!onlyFav || g.favorite || g.rivalry || picked.has(g.id)));
  const hasFav = all.some((g) => g.favorite || g.rivalry);

  const toggle = (g) => {
    if (blocked(g)) return;
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(g.id)) next.delete(g.id);
      else next.add(g.id);
      return next;
    });
  };
  const applySuggested = () => suggested && setPicked(new Set(suggested.gameIds.filter((id) => all.some((g) => g.id === id))));
  const savedIds = (saved && saved.custom && saved.gameIds) || [];
  const unchanged = savedIds.length === picked.size && savedIds.every((id) => picked.has(id));
  const confirmed = chosen && unchanged && picked.size > 0;

  // dia a dia do que foi marcado
  const items = pickedGames.length > 0 ? buildDayPlan(pickedGames) : [];
  const cities = [...new Set(pickedGames.map(cityOf))].filter(Boolean);
  const days = items.length ? dayNum(items[items.length - 1].date) - dayNum(items[0].date) + 1 : 0;
  const back = backtrackCountry(pickedGames);

  // jogos agrupados por dia
  const groups = [];
  for (const g of shown) {
    const last = groups[groups.length - 1];
    if (last && last.date === g.matchDate) last.games.push(g);
    else groups.push({ date: g.matchDate, games: [g] });
  }

  const clear = () => setPicked(new Set());
  const allCountries = () => { setCountry(""); setLeagueSel(new Set()); };
  return { all, shown, groups, countries, country, pickCountry, allCountries, leagueList, leagueSel, showLeagues, toggleLeague, hasFav, onlyFav, setOnlyFav, picked, pickedGames, blocked, toggle, applySuggested, clear, confirmed, items, cities, days, back, loadingAll };
}
