"use client";
import { cityShortName, maxSearchDate, todayInSaoPaulo } from "../../lib/calendarUtils";
import { supabaseBrowser } from "../../lib/supabase";
import { teamLabel } from "../../lib/textUtils";
import { useEffect, useState } from "react";

const BASE_CITY_KEY = "tripsz_base_city";

/** Buscar jogos (por clube, liga, cidade ou país) e guardar ou tirar do calendário. Usado pelo site e pelo aplicativo. */
export function useBuscaJogos({ onLogout }) {
  const [userId, setUserId] = useState(null);
  const [date, setDate] = useState(todayInSaoPaulo());
  const [cityQuery, setCityQuery] = useState("");
  const [city, setCity] = useState(null); // { label, name, lat, lon }
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [radius, setRadius] = useState(150);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [searchedWith, setSearchedWith] = useState(null);
  const [error, setError] = useState(null);
  const [savedIds, setSavedIds] = useState(new Set());
  const [addingId, setAddingId] = useState(null);
  const [lastAdded, setLastAdded] = useState(null);
  // Abas: "cidade" (data + raio) ou, por período, "pais" | "liga" | "clube".
  const [mode, setMode] = useState("clube");
  const [options, setOptions] = useState({ countries: [], leagues: [] });
  const [country, setCountry] = useState("");
  const [leagueId, setLeagueId] = useState("");
  const [teamQuery, setTeamQuery] = useState("");
  const [team, setTeam] = useState(null); // { name, logo }
  const [teamSuggestions, setTeamSuggestions] = useState([]);
  const [showTeamSuggestions, setShowTeamSuggestions] = useState(false);
  const [days, setDays] = useState(30);
  const [cityFilter, setCityFilter] = useState("");

  useEffect(() => {
    (async () => {
      const supabase = supabaseBrowser();
      const { data } = await supabase.auth.getUser();
      const u = data.user;
      if (!u) {
        onLogout();
        return;
      }
      setUserId(u.id);
      const { data: rows } = await supabase.from("saved_games").select("fixture_id").eq("user_id", u.id);
      setSavedIds(new Set((rows || []).map((r) => r.fixture_id)));
    })();
    // Lembra a última cidade-base, pra pessoa não digitar toda vez.
    try {
      const raw = localStorage.getItem(BASE_CITY_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved && saved.label) {
          setCity(saved);
          setCityQuery(saved.label);
        }
      }
    } catch {
      // sem acesso ao armazenamento do navegador — segue sem lembrar
    }
  }, []);

  // Países e ligas das abas País / Liga.
  useEffect(() => {
    if (mode === "cidade" || options.countries.length > 0) return;
    fetch("/api/games/browse?options=1")
      .then((r) => r.json())
      .then((j) => setOptions({ countries: j.countries || [], leagues: j.leagues || [] }))
      .catch(() => {});
  }, [mode, options.countries.length]);

  // Autocomplete do clube.
  useEffect(() => {
    const q = teamQuery.trim();
    if (mode !== "clube" || (team && q === teamLabel(team.name)) || q.length < 3) {
      setTeamSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/teams/suggest?q=${encodeURIComponent(q)}`);
        const json = await res.json();
        setTeamSuggestions(json.suggestions || []);
      } catch {
        setTeamSuggestions([]);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [teamQuery, team, mode]);

  // Autocomplete da cidade-base.
  useEffect(() => {
    const q = cityQuery.trim();
    if ((city && q === city.label) || q.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/cities/suggest?q=${encodeURIComponent(q)}`);
        const json = await res.json();
        setSuggestions(json.suggestions || []);
      } catch {
        setSuggestions([]);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [cityQuery, city]);

  const pickCity = (s) => {
    setCity(s);
    setCityQuery(s.label);
    setSuggestions([]);
    setShowSuggestions(false);
    try {
      localStorage.setItem(BASE_CITY_KEY, JSON.stringify(s));
    } catch {
      // idem
    }
  };

  const switchMode = (m) => {
    if (m === mode) return;
    setMode(m);
    setResult(null);
    setSearchedWith(null);
    setError(null);
    setLastAdded(null);
    setCityFilter("");
  };

  const handleBrowse = async () => {
    let chosenTeam = team;
    if (mode === "clube" && !chosenTeam && teamSuggestions.length > 0) {
      chosenTeam = teamSuggestions[0];
      setTeam(chosenTeam);
      setTeamQuery(teamLabel(chosenTeam.name));
    }
    if (mode === "pais" && !country) return setError("Escolha um país.");
    if (mode === "liga" && !leagueId) return setError("Escolha uma liga.");
    if (mode === "clube" && !chosenTeam) return setError("Escolha um clube da lista de sugestões.");
    if (!date || date < todayInSaoPaulo()) return setError("Escolha uma data de hoje em diante.");
    if (date > maxSearchDate()) return setError("Só dá pra buscar jogos dos próximos 6 meses — os calendários além disso ainda não foram divulgados.");
    setLoading(true);
    setCityFilter("");
    try {
      const params = new URLSearchParams({ mode, from: date, days: String(days) });
      if (mode === "pais") params.set("country", country);
      if (mode === "liga") params.set("league", String(leagueId));
      if (mode === "clube") params.set("team", chosenTeam.name);
      const res = await fetch(`/api/games/browse?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) {
        setResult(null);
        setSearchedWith(null);
        setError(json.message || "Não foi possível buscar os jogos agora.");
        return;
      }
      const leagueName = options.leagues.find((l) => String(l.id) === String(leagueId))?.name;
      const subject = mode === "pais" ? country : mode === "liga" ? leagueName || "a liga" : chosenTeam.name;
      setResult({ ...json, browse: true });
      setSearchedWith({ date, days, subject });
    } catch {
      setResult(null);
      setError("Não foi possível buscar os jogos agora. Verifique sua conexão.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    setError(null);
    setLastAdded(null);
    if (mode !== "cidade") return handleBrowse();
    let chosen = city;
    // Digitou mas não clicou na sugestão? Usa a primeira (a mais populosa).
    if (!chosen && suggestions.length > 0) {
      chosen = suggestions[0];
      pickCity(chosen);
    }
    if (!chosen) {
      setError("Escolha uma cidade-base da lista de sugestões.");
      return;
    }
    if (!date) {
      setError("Escolha a data do jogo.");
      return;
    }
    if (date < todayInSaoPaulo()) {
      setError("Escolha uma data de hoje em diante.");
      return;
    }
    if (date > maxSearchDate()) {
      setError("Só dá pra buscar jogos dos próximos 6 meses — os calendários além disso ainda não foram divulgados.");
      return;
    }
    setLoading(true);
    try {
      const params = new URLSearchParams({ date, lat: String(chosen.lat), lon: String(chosen.lon), radius: String(radius) });
      if (chosen.country) params.set("country", chosen.country);
      const res = await fetch(`/api/games/search?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) {
        setResult(null);
        setSearchedWith(null);
        setError(json.message || "Não foi possível buscar os jogos agora.");
        return;
      }
      setResult(json);
      setSearchedWith({ date, radius, cityLabel: chosen.label });
    } catch {
      setResult(null);
      setError("Não foi possível buscar os jogos agora. Verifique sua conexão.");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (g) => {
    if (!userId || savedIds.has(g.id) || addingId) return;
    setAddingId(g.id);
    setError(null);
    try {
      const supabase = supabaseBrowser();
      const { error: insertError } = await supabase.from("saved_games").insert({
        user_id: userId,
        fixture_id: g.id,
        kickoff: g.kickoff,
        league_name: g.league,
        league_country: g.leagueCountry,
        home_team: g.home,
        home_logo: g.homeLogo,
        away_team: g.away,
        away_logo: g.awayLogo,
        venue_name: g.venue,
        venue_city: g.city,
      });
      // 23505 = esse jogo já estava salvo — trata como sucesso.
      if (insertError && insertError.code !== "23505") throw insertError;
      setSavedIds((prev) => new Set(prev).add(g.id));
      setLastAdded(`${teamLabel(g.home)} × ${teamLabel(g.away)}`);
    } catch {
      setError("Não foi possível adicionar ao calendário agora. Tente de novo.");
    } finally {
      setAddingId(null);
    }
  };

  const handleRemove = async (g) => {
    if (!userId || addingId) return;
    setAddingId(g.id);
    setError(null);
    try {
      const supabase = supabaseBrowser();
      const { error: delError } = await supabase.from("saved_games").delete().eq("user_id", userId).eq("fixture_id", g.id);
      if (delError) throw delError;
      setSavedIds((prev) => {
        const next = new Set(prev);
        next.delete(g.id);
        return next;
      });
      setLastAdded(null);
    } catch {
      setError("Não foi possível remover do calendário agora. Tente de novo.");
    } finally {
      setAddingId(null);
    }
  };

  const cityShort = searchedWith?.cityLabel ? cityShortName(searchedWith.cityLabel) : "";
  // Abas País/Liga/Clube: cidades que aparecem nos resultados (filtro "abre cidade").
  const browseGames = result?.browse ? result.games : [];
  const browseCities = mode === "pais" ? [...new Set(browseGames.map((g) => g.city).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR")) : [];
  const shownGames = cityFilter ? browseGames.filter((g) => g.city === cityFilter) : browseGames;

  return {
    mode, switchMode, options, country, setCountry, leagueId, setLeagueId,
    teamQuery, setTeamQuery, team, setTeam, teamSuggestions, setTeamSuggestions, showTeamSuggestions, setShowTeamSuggestions,
    cityQuery, setCityQuery, city, setCity, pickCity, suggestions, showSuggestions, setShowSuggestions, cityShort,
    date, setDate, days, setDays, radius, setRadius, handleSearch, loading, error, result, searchedWith,
    browseCities, shownGames, cityFilter, setCityFilter, savedIds, addingId, handleAdd, handleRemove, lastAdded,
  };
}
