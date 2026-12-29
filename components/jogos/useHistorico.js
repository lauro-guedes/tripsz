"use client";
import { countryKey } from "../../lib/countries";
import { seasonOfGame } from "../../lib/gameSeason";
import { compactKey, searchKey } from "../../lib/searchKey";
import { checkPassportAccess } from "../../lib/passportAccess";
import { compareSeasonsDesc } from "../../lib/seasons";
import { supabaseBrowser } from "../../lib/supabase";
import { teamLabel } from "../../lib/textUtils";
import { prefetchVenuePhotos } from "../../lib/venuePhoto";
import { xpBreakdown } from "../../lib/xpRules";
import { fetchCompanionsMap } from "../../lib/companionsClient";
import { useEffect, useState } from "react";

/** Os jogos a que a pessoa já foi: leitura, busca, temporadas, XP de cada um, quem foi junto e remover. */
export function useHistorico() {
  const [user, setUser] = useState({ name: "", avatar: null });
  const [games, setGames] = useState(null);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [seasonFilter, setSeasonFilter] = useState("todas");
  const [access, setAccess] = useState(null);
  const [people, setPeople] = useState({}); // id do jogo -> { people, invites } (quem foi com a pessoa)
  const refreshPeople = async () => {
    const r = await fetchCompanionsMap();
    if (r.ok) setPeople(r.games || {});
  };

  const load = async () => {
    const acc = await checkPassportAccess();
    setAccess(acc);
    if (!acc.hasAccess) return;

    const supabase = supabaseBrowser();
    const { data: userData } = await supabase.auth.getUser();
    const u = userData.user;
    setUser({ name: u?.user_metadata?.name || u?.email || "", avatar: u?.user_metadata?.avatar_url || null });

    const { data, error: loadError } = await supabase.from("attended_games").select("*").eq("user_id", acc.userId).order("match_date", { ascending: false });
    setError(loadError ? "Não foi possível carregar os seus jogos agora." : null);
    setGames(data || []);
    // Aquece a foto dos estádios mais recentes: ao abrir os detalhes, ela já está pronta.
    prefetchVenuePhotos((data || []).map((g) => ({ name: g.stadium, city: g.city })));
    refreshPeople(); // quem foi com ela em cada jogo (não segura a lista)
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (id) => {
    if (!window.confirm("Remover este jogo do seu histórico?")) return;
    const { error: delError } = await supabaseBrowser().from("attended_games").delete().eq("id", id);
    if (delError) return setError("Não foi possível remover o jogo agora. Tente de novo.");
    load();
  };
  const patch = (id, changes) => setGames((list) => (list || []).map((x) => (x.id === id ? { ...x, ...changes } : x)));

  const all = games || [];
  // XP que cada jogo gerou (lib/xpRules.js) — calculado sobre TODOS os jogos, sem depender dos filtros da tela.
  const xpInfo = xpBreakdown(all);
  const stadiums = new Set(all.map((g) => g.stadium).filter(Boolean));
  const countries = new Set(all.map((g) => countryKey(g.country)).filter(Boolean));
  const seasonByKey = new Map();
  all.forEach((g) => {
    const se = seasonOfGame(g);
    seasonByKey.set(se.key, se);
  });
  const seasons = Array.from(seasonByKey.values()).sort(compareSeasonsDesc); // [{ key, label, year, kind }]

  // Busca por clube (mandante ou visitante) ou estádio, sem diferenciar acento/maiúscula
  // ("atletico" acha "Atlético Madrid"; "real madrid" e "realmadrid" também).
  const searchQ = searchKey(search);
  const searchCompact = compactKey(search);
  const matchesSearch = (g) =>
    [g.home_team, g.away_team, teamLabel(g.home_team), teamLabel(g.away_team), g.stadium].some((v) => { // teamLabel: "feminino" acha "Arsenal W"
      if (!v) return false;
      const key = searchKey(v);
      return key.includes(searchQ) || compactKey(v).includes(searchCompact);
    });

  const filtered = all.filter((g) => {
    if (seasonFilter !== "todas" && seasonOfGame(g).key !== seasonFilter) return false;
    if (searchQ && !matchesSearch(g)) return false;
    return true;
  });

  const grouped = {};
  filtered.forEach((g) => {
    const k = seasonOfGame(g).key;
    if (!grouped[k]) grouped[k] = [];
    grouped[k].push(g);
  });
  const orderedSeasons = Object.keys(grouped).sort((a, b) => compareSeasonsDesc(seasonByKey.get(a), seasonByKey.get(b)));

  return { user, access, games, all, error, people, refreshPeople, load, remove, patch, search, setSearch, seasonFilter, setSeasonFilter, seasons, seasonByKey, filtered, grouped, orderedSeasons, xpInfo, stadiums, countries };
}
