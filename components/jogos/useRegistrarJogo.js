"use client";
import { authFetch } from "../../lib/authFetch";
import { guessCountryFromCompetition, parseFutbologyLine } from "../../lib/futbologyParse";
import { notifyGamesChanged } from "../../lib/gamesEvents";
import { checkPassportAccess } from "../../lib/passportAccess";
import { isCalendarYearGame, parseSeasonValue, seasonOptionGroups } from "../../lib/seasons";
import { supabaseBrowser } from "../../lib/supabase";
import { useEffect, useRef, useState } from "react";

/** Registrar jogo: busca por estádio, clube ou seleção, cadastro à mão e importação de arquivo. O app e o site usam a mesma lógica. */
export function useRegistrarJogo({ onDone, onCompanions }) {
  const [userName, setUserName] = useState("");
  const [userAvatar, setUserAvatar] = useState(null);

  const [stadiumQuery, setStadiumQuery] = useState("");
  const [searchMode, setSearchMode] = useState("estadio"); // "estadio" | "clube"
  const [seasonValue, setSeasonValue] = useState(() => seasonOptionGroups().eu[0].value); // "eu:2026" (2026/27) ou "cal:2026" (ano de 2026)
  const { year: season } = parseSeasonValue(seasonValue);
  const [competitionFilter, setCompetitionFilter] = useState("todas");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [venue, setVenue] = useState(null);
  const [games, setGames] = useState([]);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [addedIds, setAddedIds] = useState({}); // id do jogo na API -> id do jogo salvo (pra "Quem foi com você?")
  const [added, setAdded] = useState([]); // os jogos adicionados agora, mesmo depois de outra busca
  const [saving, setSaving] = useState(false);
  const [showManual, setShowManual] = useState(false);
  const [manual, setManual] = useState({ home: "", away: "", date: "", stadium: "", city: "", country: "", competition: "" });
  const [access, setAccess] = useState(null);
  const [addedThisSession, setAddedThisSession] = useState(0);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [csvRows, setCsvRows] = useState([]);
  const [csvFileName, setCsvFileName] = useState("");
  const [csvError, setCsvError] = useState(null);
  const [csvImporting, setCsvImporting] = useState(false);
  const [csvResult, setCsvResult] = useState(null);
  const [csvBatchIndex, setCsvBatchIndex] = useState(0);
  const [csvResolving, setCsvResolving] = useState(null); // { done, total } enquanto reconhece os jogos
  const [csvNote, setCsvNote] = useState(null);
  const CSV_BATCH_SIZE = 10;
  // Autocomplete nos campos de cada card do lote — guarda qual
  // linha+campo está em foco, e as sugestões pra ele, só um de cada vez.
  const [csvActiveField, setCsvActiveField] = useState(null); // { rowId, field: 'stadium' | 'home' | 'away' }
  const [csvSuggestions, setCsvSuggestions] = useState([]);
  const [csvSuggestLoading, setCsvSuggestLoading] = useState(false);
  const [csvSuggestError, setCsvSuggestError] = useState(null);

  useEffect(() => {
    if (!csvActiveField) return;
    const row = csvRows.find((r) => r.rowId === csvActiveField.rowId);
    const query = (row ? row[csvActiveField.field] : "").trim();
    if (!query || query.length < 3) {
      setCsvSuggestions([]);
      setCsvSuggestLoading(false);
      setCsvSuggestError(null);
      return;
    }
    setCsvSuggestLoading(true);
    setCsvSuggestError(null);
    const timer = setTimeout(async () => {
      try {
        const url = csvActiveField.field === "stadium"
          ? `/api/attended-games/search-stadium/suggest?q=${encodeURIComponent(query)}`
          : `/api/teams/suggest?q=${encodeURIComponent(query)}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`status ${res.status}`);
        const data = await res.json();
        setCsvSuggestions(data.suggestions || []);
      } catch (e) {
        setCsvSuggestions([]);
        setCsvSuggestError("Erro ao buscar — tenta de novo em instantes.");
      } finally {
        setCsvSuggestLoading(false);
      }
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [csvActiveField, csvRows]);

  const pickCsvSuggestion = (rowId, field, value, logo) => {
    updateCsvRow(rowId, field, value);
    if (field === "home") updateCsvRow(rowId, "homeLogo", logo || null);
    if (field === "away") updateCsvRow(rowId, "awayLogo", logo || null);
    setCsvActiveField(null);
    setCsvSuggestions([]);
  };

  const picked = useRef(null);
  // Autocomplete com debounce — só busca sugestões depois que a pessoa
  // parar de digitar por meio segundo, e só a partir de 3 letras, pra
  // não gastar a cota da API a cada tecla apertada.
  useEffect(() => {
    if (stadiumQuery.trim().length < 3 || stadiumQuery === picked.current) { // o nome já foi escolhido na lista: não abre as sugestões de novo
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const endpoint = searchMode === "clube"
          ? `/api/teams/suggest?q=${encodeURIComponent(stadiumQuery)}`
          : searchMode === "selecao"
          ? `/api/teams/suggest?q=${encodeURIComponent(stadiumQuery)}&mode=selecao`
          : `/api/attended-games/search-stadium/suggest?q=${encodeURIComponent(stadiumQuery)}`;
        const res = await fetch(endpoint);
        const data = await res.json();
        setSuggestions(data.suggestions || []);
        setShowSuggestions(true);
      } catch {
        setSuggestions([]);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [stadiumQuery, searchMode]);

  // País do clube/estádio escolhido na lista: define qual calendário de
  // temporadas mostrar (europeu jul–jun ou ano-calendário jan–dez).
  const [pickedCountry, setPickedCountry] = useState(null);
  const seasonKind = pickedCountry && searchMode !== "selecao" ? (isCalendarYearGame({ country: pickedCountry }) ? "cal" : "eu") : null;
  useEffect(() => {
    if (!seasonKind || seasonValue.startsWith(seasonKind + ":")) return;
    const group = seasonOptionGroups()[seasonKind];
    const sameYear = group.find((o) => o.value === `${seasonKind}:${season}`);
    setSeasonValue((sameYear || group[0]).value);
  }, [seasonKind]);

  const pickSuggestion = (name, country) => {
    picked.current = name;
    setPickedCountry(country || null);
    setStadiumQuery(name);
    setShowSuggestions(false);
    setSuggestions([]);
  };

  useEffect(() => {
    (async () => {
      const acc = await checkPassportAccess();
      setAccess(acc);
      if (!acc.hasAccess) return;

      const supabase = supabaseBrowser();
      const { data } = await supabase.auth.getUser();
      setUserName(data.user?.user_metadata?.name || data.user?.email || "");
      setUserAvatar(data.user?.user_metadata?.avatar_url || null);
    })();
  }, []);

  /** `over` ({ query, seasonValue }) vale quando a busca parte da escolha que acabou de ser feita, antes de o estado mudar. */
  const handleSearch = async (over = {}) => {
    const query = over.query ?? stadiumQuery;
    const { year, label } = parseSeasonValue(over.seasonValue ?? seasonValue);
    if (!query.trim()) return setError(searchMode === "clube" ? "Digite o nome de um clube." : searchMode === "selecao" ? "Digite o nome de uma seleção." : "Digite o nome de um estádio.");
    setError(null);
    setLoading(true);
    setVenue(null);
    setGames([]);
    setCompetitionFilter("todas");
    try {
      if (searchMode === "clube" || searchMode === "selecao") {
        const modeParam = searchMode === "selecao" ? "&mode=selecao" : "";
        const res = await fetch(`/api/attended-games/search-team?team=${encodeURIComponent(query)}&season=${year}${modeParam}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Erro na busca.");
        if (!data.found) {
          setShowManual(true);
          setManual((m) => ({ ...m, home: query }));
          const noun = searchMode === "selecao" ? "a seleção" : "o clube";
          setError(data.reason === "sem_jogos_no_periodo" ? `Encontramos ${noun}, mas nenhum jogo na temporada ${label} — tente outro ano, ou preencha manualmente.` : `Não encontramos ${searchMode === "selecao" ? "essa seleção" : "esse clube"} na nossa base — preencha manualmente.`);
          return;
        }
        setVenue({ name: data.club.name, city: data.club.city, country: data.club.country, logo: data.club.logo, isClub: true });
        setGames(data.games);
        setShowManual(false);
        return;
      }

      const res = await fetch(`/api/attended-games/search-stadium?stadium=${encodeURIComponent(query)}&season=${year}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro na busca.");
      if (!data.found) {
        setShowManual(true);
        if (data.reason === "sem_jogos_no_periodo") {
          setManual((m) => ({ ...m, stadium: data.venue?.name || query, city: data.venue?.city || "", country: data.venue?.country || "" }));
          setError(`Encontramos o estádio, mas nenhum jogo na temporada ${label} — tente outro ano, ou preencha manualmente.`);
        } else {
          setManual((m) => ({ ...m, stadium: query }));
          setError("Não encontramos esse estádio na nossa base — preencha manualmente.");
        }
        return;
      }
      setVenue(data.venue);
      setGames(data.games);
      setShowManual(false);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const [savingId, setSavingId] = useState(null);
  /** O jogo salvo, no formato de "Quem foi com você?". */
  const savedGame = (g, id) => ({ id, source: "api", api_fixture_id: g.apiFixtureId, home_team: g.home, away_team: g.away, home_logo: g.homeLogo, away_logo: g.awayLogo, home_score: g.homeScore, away_score: g.awayScore, match_date: g.date.split("T")[0], stadium: g.stadium || venue.name, city: g.city || venue.city, country: g.country || venue.country, competition: g.competition });

  // Clicar em "+ Adicionar" já salva aquele jogo na hora — antes exigia
  // um segundo clique em "Adicionar à viagem" pra confirmar em lote, o
  // que dava a impressão de que nada tinha sido salvo.
  const handleAddGame = async (g) => {
    if (selectedIds.has(g.apiFixtureId) || savingId) return;
    if (access && !access.isPaid && access.gamesCount + addedThisSession >= access.gamesLimit) {
      setError(`Você atingiu o limite de ${access.gamesLimit} jogos do plano grátis. Assine pra registrar mais.`);
      return;
    }
    setSavingId(g.apiFixtureId);
    setError(null);
    try {
      const supabase = supabaseBrowser();
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) throw new Error("Sessão expirada. Entre novamente.");

      const { data: inserted, error: insertError } = await supabase.from("attended_games").insert({
        user_id: userId,
        source: "api",
        api_fixture_id: g.apiFixtureId,
        home_team: g.home,
        away_team: g.away,
        home_logo: g.homeLogo,
        away_logo: g.awayLogo,
        home_score: g.homeScore,
        away_score: g.awayScore,
        match_date: g.date.split("T")[0],
        stadium: g.stadium || venue.name,
        city: g.city || venue.city,
        country: g.country || venue.country,
        competition: g.competition,
      }).select("id").single();
      if (insertError) throw insertError;
      if (inserted) {
        setAddedIds((m) => ({ ...m, [g.apiFixtureId]: inserted.id }));
        setAdded((l) => [...l, savedGame(g, inserted.id)]);
      }
      setSelectedIds((prev) => new Set(prev).add(g.apiFixtureId));
      setAddedThisSession((n) => n + 1);
      notifyGamesChanged();
    } catch (e) {
      setError(e.message);
    } finally {
      setSavingId(null);
    }
  };

  // Clicar em "Adicionado" desfaz: remove o jogo do Passaporte de Estádios.
  const handleRemoveGame = async (g) => {
    if (!selectedIds.has(g.apiFixtureId) || savingId) return;
    setSavingId(g.apiFixtureId);
    setError(null);
    try {
      const supabase = supabaseBrowser();
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) throw new Error("Sessão expirada. Entre novamente.");
      const { error: delError } = await supabase.from("attended_games").delete().eq("user_id", userId).eq("api_fixture_id", g.apiFixtureId);
      if (delError) throw delError;
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(g.apiFixtureId);
        return next;
      });
      setAdded((l) => l.filter((x) => x.api_fixture_id !== g.apiFixtureId));
      setAddedThisSession((n) => Math.max(0, n - 1));
      notifyGamesChanged();
    } catch (e) {
      setError(e.message);
    } finally {
      setSavingId(null);
    }
  };

  // Importação de CSV — não chama a API-Football pra nada aqui de
  // propósito (confirmar cada linha na API estouraria nossa cota
  // chamadas/dia rapidinho). Os dados vêm direto do que a pessoa trouxe.
  const CSV_TEMPLATE_HEADER = "data,estadio,cidade,pais,mandante,visitante,placar_mandante,placar_visitante,competicao";
  const downloadCsvTemplate = () => {
    const example = "2024-08-24,Anfield,Liverpool,Inglaterra,Liverpool,Brentford,2,1,Premier League";
    const blob = new Blob([`${CSV_TEMPLATE_HEADER}\n${example}\n`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "modelo-jogos-vou-de-arquibancada.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  // Uma linha do export do Futbology -> linha de revisão. A leitura do texto
  // (letras disfarçadas, "M" apagado, data, placar) está em lib/futbologyParse.js;
  // quem descobre estádio/mandante/visitante é o reconhecimento automático
  // (resolveCsvRows, abaixo), que casa a linha com o jogo real.
  const toFutbologyRow = (rawLine, rowId) => {
    const p = parseFutbologyLine(rawLine);
    if (!p) return null;
    return {
      rowId,
      include: true,
      date: p.date,
      rawDate: p.rawDate || "(confira a data)",
      stadium: "",
      city: "",
      country: guessCountryFromCompetition(p.competition),
      home: "",
      away: "",
      combinedText: p.text, // estádio + mandante + visitante juntos
      homeScore: p.homeScore,
      awayScore: p.awayScore,
      competition: p.competition,
      needsManualSplit: true,
      autoState: "pending", // pending | matched | unmatched
    };
  };

  // Reconhecimento automático: manda as linhas (poucas por vez, agrupadas por
  // data) pro servidor, que acha o jogo real e devolve times, escudos,
  // estádio, cidade e país.
  const resolveCsvRows = async (rows) => {
    const todo = rows.filter((r) => r.date && r.homeScore !== "").sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : 0));
    if (todo.length === 0) return;
    const CHUNK = 6;
    let matched = 0;
    let planBlocked = false;
    setCsvNote(null);
    setCsvResolving({ done: 0, total: todo.length });
    for (let i = 0; i < todo.length; i += CHUNK) {
      const chunk = todo.slice(i, i + CHUNK);
      let results = [];
      try {
        const res = await authFetch("/api/attended-games/futbology-resolve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rows: chunk.map((r) => ({ rowId: r.rowId, date: r.date, text: r.combinedText, homeScore: r.homeScore, awayScore: r.awayScore })) }),
        });
        const data = await res.json();
        if (res.ok) results = data.results || [];
      } catch {
        // falhou este lote: as linhas ficam pra preencher na mão
      }
      const byId = new Map(results.map((r) => [r.rowId, r]));
      if (results.some((r) => r.reason === "plano")) planBlocked = true;
      matched += results.filter((r) => r.match).length;
      setCsvRows((prev) =>
        prev.map((row) => {
          const r = byId.get(row.rowId);
          if (!r || row.autoState !== "pending") return row;
          if (!r.match) return { ...row, autoState: "unmatched" };
          const m = r.match;
          return {
            ...row,
            autoState: "matched",
            needsManualSplit: false,
            home: m.home,
            away: m.away,
            homeLogo: m.homeLogo,
            awayLogo: m.awayLogo,
            stadium: m.stadium || "",
            city: m.city || "",
            country: m.country || row.country,
            competition: m.competition || row.competition,
            apiFixtureId: m.apiFixtureId,
          };
        })
      );
      setCsvResolving({ done: Math.min(i + CHUNK, todo.length), total: todo.length });
    }
    setCsvResolving(null);
    setCsvRows((prev) => prev.map((row) => (row.autoState === "pending" ? { ...row, autoState: "unmatched" } : row)));
    setCsvNote(
      planBlocked
        ? `Reconhecemos ${matched} de ${todo.length} jogos. Os mais antigos não estão disponíveis na nossa fonte de dados — preencha esses à mão.`
        : `Reconhecemos ${matched} de ${todo.length} jogos automaticamente.${matched < todo.length ? " Os demais você completa abaixo." : ""}`
    );
  };

  const HEADER_ALIASES = {
    data: ["data", "date"],
    estadio: ["estadio", "estádio", "stadium", "venue"],
    cidade: ["cidade", "city"],
    pais: ["pais", "país", "country"],
    mandante: ["mandante", "home", "home_team", "mandante_time"],
    visitante: ["visitante", "away", "away_team"],
    placar_mandante: ["placar_mandante", "gols_mandante", "home_score"],
    placar_visitante: ["placar_visitante", "gols_visitante", "away_score"],
    competicao: ["competicao", "competição", "competition", "liga"],
  };

  const parseCsvDate = (raw) => {
    if (!raw) return null;
    const iso = /^\d{4}-\d{2}-\d{2}$/;
    if (iso.test(raw.trim())) return raw.trim();
    const br = raw.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (br) return `${br[3]}-${br[2].padStart(2, "0")}-${br[1].padStart(2, "0")}`;
    const d = new Date(raw);
    if (!isNaN(d)) return d.toISOString().split("T")[0];
    return null;
  };

  const handleCsvFile = async (file) => {
    setCsvError(null);
    setCsvResult(null);
    setCsvFileName(file.name);
    setCsvBatchIndex(0);
    try {
      const text = await file.text();
      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length < 2) {
        setCsvError("O arquivo está vazio ou só tem o cabeçalho.");
        return;
      }
      const rawHeaders = lines[0].split(",").map((h) => h.trim().toLowerCase().replace(/^"|"$/g, ""));
      const colIndex = {};
      Object.entries(HEADER_ALIASES).forEach(([key, aliases]) => {
        const idx = rawHeaders.findIndex((h) => aliases.includes(h));
        if (idx !== -1) colIndex[key] = idx;
      });

      // Sem cabeçalho reconhecido, mas com o padrão "texto ; competição.%"
      // em pelo menos uma linha? Provavelmente é um export tipo
      // Futbology — usa o parser específico pra esse formato.
      if (colIndex.mandante === undefined || colIndex.visitante === undefined || colIndex.data === undefined) {
        const looksLikeFutbology = lines.some((l) => /;.*\.%\s*$/.test(l));
        if (looksLikeFutbology) {
          const rows = lines.map((line, i) => toFutbologyRow(line, i)).filter(Boolean);
          if (rows.length === 0) {
            setCsvError("Reconhecemos o formato Futbology, mas não conseguimos ler nenhuma linha dele. Confere se o arquivo não foi alterado.");
            return;
          }
          setCsvRows(rows);
          resolveCsvRows(rows);
          return;
        }
        setCsvError('O arquivo precisa ter pelo menos as colunas "data", "mandante" e "visitante". Baixe nosso modelo pra ver o formato certo.');
        return;
      }

      const rows = lines.slice(1).map((line, i) => {
        const cells = line.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
        const get = (key) => (colIndex[key] !== undefined ? cells[colIndex[key]] || "" : "");
        return {
          rowId: i,
          include: true,
          date: parseCsvDate(get("data")),
          rawDate: get("data"),
          stadium: get("estadio"),
          city: get("cidade"),
          country: get("pais"),
          home: get("mandante"),
          away: get("visitante"),
          homeScore: get("placar_mandante"),
          awayScore: get("placar_visitante"),
          competition: get("competicao"),
        };
      });
      setCsvRows(rows);
    } catch (e) {
      setCsvError("Não foi possível ler esse arquivo. Confirma que é um .csv de verdade.");
    }
  };

  const updateCsvRow = (rowId, field, value) => {
    setCsvRows((rows) => rows.map((r) => (r.rowId === rowId ? { ...r, [field]: value } : r)));
  };

  const handleCsvImport = async (uptoIndex) => {
    const reviewedRows = uptoIndex !== undefined ? csvRows.slice(0, uptoIndex) : csvRows;
    const toImport = reviewedRows.filter((r) => r.include && r.date && r.home && r.away && r.country);
    const skippedCount = reviewedRows.length - toImport.length;
    if (toImport.length === 0) {
      setCsvError("Nenhum jogo revisado até aqui ficou pronto pra importar — confirma que pelo menos um tem data, mandante, visitante e país preenchidos, e não foi marcado como pulado.");
      return;
    }
    setCsvImporting(true);
    setCsvError(null);
    try {
      const supabase = supabaseBrowser();
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) throw new Error("Sessão expirada. Entre novamente.");

      let successCount = 0;
      let failCount = 0;
      for (const row of toImport) {
        const { error: insertError } = await supabase.from("attended_games").insert({
          user_id: userId,
          source: "csv",
          api_fixture_id: row.apiFixtureId || null,
          home_team: row.home,
          away_team: row.away,
          home_logo: row.homeLogo || null,
          away_logo: row.awayLogo || null,
          home_score: row.homeScore ? parseInt(row.homeScore, 10) : null,
          away_score: row.awayScore ? parseInt(row.awayScore, 10) : null,
          match_date: row.date,
          stadium: row.stadium || null,
          city: row.city || null,
          country: row.country,
          competition: row.competition || null,
        });
        if (insertError) failCount += 1;
        else successCount += 1;
      }
      setCsvResult({ successCount, skippedCount: skippedCount + failCount });
      notifyGamesChanged();
      setCsvRows([]);
    } catch (e) {
      setCsvError(e.message || "Não foi possível importar os jogos.");
    } finally {
      setCsvImporting(false);
    }
  };

  const handleManualSave = async () => {
    if (!manual.home || !manual.away || !manual.date || !manual.country) {
      return setError("Preencha pelo menos os times, a data e o país.");
    }
    if (access && !access.isPaid && access.gamesCount + addedThisSession >= access.gamesLimit) {
      return setError(`Você atingiu o limite de ${access.gamesLimit} jogos do plano grátis. Assine pra registrar mais.`);
    }
    setSaving(true);
    setError(null);
    try {
      const supabase = supabaseBrowser();
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) throw new Error("Sessão expirada. Entre novamente.");
      const { data: saved, error: insertError } = await supabase.from("attended_games").insert({
        user_id: userId,
        source: "manual",
        home_team: manual.home,
        away_team: manual.away,
        match_date: manual.date,
        stadium: manual.stadium || null,
        city: manual.city || null,
        country: manual.country,
        competition: manual.competition || null,
      }).select("id").single();
      if (insertError) throw insertError;
      setAddedThisSession((n) => n + 1);
      notifyGamesChanged();
      // Jogo salvo: segue pra "Quem foi com você?" (marcar amigos / convidar). Sem a tela nova, volta como antes.
      if (onCompanions && saved) onCompanions({ id: saved.id, source: "manual", home_team: manual.home, away_team: manual.away, home_score: null, away_score: null, match_date: manual.date, stadium: manual.stadium || null, city: manual.city || null, country: manual.country, competition: manual.competition || null });
      else onDone();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const distinctCompetitions = [...new Set(games.map((g) => g.competition).filter(Boolean))];
  const filteredGames = competitionFilter === "todas" ? games : games.filter((g) => g.competition === competitionFilter);

  return { userName, userAvatar, stadiumQuery, setStadiumQuery, searchMode, setSearchMode, seasonValue, setSeasonValue, seasonKind, competitionFilter, setCompetitionFilter, loading, error, setError, venue, setVenue, games, setGames, selectedIds, addedIds, added, saving, savingId, showManual, setShowManual, manual, setManual, access, addedThisSession, suggestions, showSuggestions, setShowSuggestions, setPickedCountry, pickSuggestion, handleSearch, handleAddGame, handleRemoveGame, handleManualSave, savedGame, csvRows, csvFileName, csvError, csvImporting, csvResult, csvBatchIndex, setCsvBatchIndex, csvResolving, csvNote, CSV_BATCH_SIZE, csvActiveField, setCsvActiveField, csvSuggestions, setCsvSuggestions, csvSuggestLoading, csvSuggestError, pickCsvSuggestion, updateCsvRow, downloadCsvTemplate, handleCsvFile, handleCsvImport, distinctCompetitions, filteredGames };
}
