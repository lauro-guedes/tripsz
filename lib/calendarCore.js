/**
 * Lógica pura do calendário de jogos do Montar Viagem (sem rede, sem banco —
 * por isso dá pra testar sozinha). O que busca e guarda é o
 * lib/fixturesCalendar.js.
 */
import { isWomenGame } from "./competitionBadges";
import { CURATED_LEAGUE_IDS, EXCLUDED_STATUS, TIMEZONE, locateFixture } from "./gamesSearchCore";

/**
 * Países oferecidos no passo "Destino": nome na tela -> como a API-Football
 * escreve, código ISO e continente.
 */
export const WIZARD_COUNTRIES = {
  Inglaterra: { api: "England", iso: "GB", continent: "eu" },
  Espanha: { api: "Spain", iso: "ES", continent: "eu" },
  Itália: { api: "Italy", iso: "IT", continent: "eu" },
  Alemanha: { api: "Germany", iso: "DE", continent: "eu" },
  França: { api: "France", iso: "FR", continent: "eu" },
  Portugal: { api: "Portugal", iso: "PT", continent: "eu" },
  Holanda: { api: "Netherlands", iso: "NL", continent: "eu" },
  Turquia: { api: "Turkey", iso: "TR", continent: "eu" },
  Bélgica: { api: "Belgium", iso: "BE", continent: "eu" },
  Escócia: { api: "Scotland", iso: "GB-SCT", continent: "eu" },
  Suíça: { api: "Switzerland", iso: "CH", continent: "eu" },
  Áustria: { api: "Austria", iso: "AT", continent: "eu" },
  Grécia: { api: "Greece", iso: "GR", continent: "eu" },
  Dinamarca: { api: "Denmark", iso: "DK", continent: "eu" },
  Polônia: { api: "Poland", iso: "PL", continent: "eu" },
  Croácia: { api: "Croatia", iso: "HR", continent: "eu" },
  Sérvia: { api: "Serbia", iso: "RS", continent: "eu" },
  "República Tcheca": { api: "Czech-Republic", iso: "CZ", continent: "eu" },
  Argentina: { api: "Argentina", iso: "AR", continent: "sa" },
  Brasil: { api: "Brazil", iso: "BR", continent: "sa" },
  Uruguai: { api: "Uruguay", iso: "UY", continent: "sa" },
  Chile: { api: "Chile", iso: "CL", continent: "sa" },
  Colômbia: { api: "Colombia", iso: "CO", continent: "sa" },
  Equador: { api: "Ecuador", iso: "EC", continent: "sa" },
  Paraguai: { api: "Paraguay", iso: "PY", continent: "sa" },
  Peru: { api: "Peru", iso: "PE", continent: "sa" },
  Bolívia: { api: "Bolivia", iso: "BO", continent: "sa" },
  Venezuela: { api: "Venezuela", iso: "VE", continent: "sa" },
  // Ásia e América do Norte: só o roteiro de jogos. SEM consultoria (consulting: false).
  China: { api: "China", iso: "CN", continent: "as", consulting: false },
  Japão: { api: "Japan", iso: "JP", continent: "as", consulting: false },
  "Estados Unidos": { api: "USA", iso: "US", continent: "na", consulting: false },
  México: { api: "Mexico", iso: "MX", continent: "na", consulting: false },
  Canadá: { api: "Canada", iso: "CA", continent: "na", consulting: false },
  "Arábia Saudita": { api: "Saudi-Arabia", iso: "SA", continent: "as", consulting: false },
  "Coreia do Sul": { api: "South-Korea", iso: "KR", continent: "as", consulting: false },
  Austrália: { api: "Australia", iso: "AU", continent: "oc", consulting: false },
  Egito: { api: "Egypt", iso: "EG", continent: "af", consulting: false },
  Marrocos: { api: "Morocco", iso: "MA", continent: "af", consulting: false },
  "África do Sul": { api: "South-Africa", iso: "ZA", continent: "af", consulting: false },
};

/** A consultoria atende todos esses destinos? (Basta um destino sem consultoria pra ela sair da viagem toda.) */
export const consultingAvailable = (labels) => (labels || []).every((l) => !WIZARD_COUNTRIES[l] || WIZARD_COUNTRIES[l].consulting !== false);

const LABEL_BY_API = Object.fromEntries(Object.entries(WIZARD_COUNTRIES).map(([label, c]) => [c.api, label]));
const LABEL_BY_ISO = Object.fromEntries(Object.entries(WIZARD_COUNTRIES).map(([label, c]) => [c.iso, label]));

/** Nome do país em português pelo código ISO, mesmo fora dos destinos do roteiro ("NO" -> "Noruega"). */
export function countryLabelFromIso(iso) {
  if (!iso) return null;
  if (LABEL_BY_ISO[iso]) return LABEL_BY_ISO[iso];
  try {
    return new Intl.DisplayNames(["pt-BR"], { type: "region", fallback: "none" }).of(iso) || null;
  } catch {
    return null; // código que não é de país
  }
}

/** Idem, pelo nome que a API usa ("Czech-Republic", "Norway"). */
export const countryLabelFromApi = (name, countryCodeFromName) => LABEL_BY_API[name] || countryLabelFromIso(countryCodeFromName(name));

/**
 * As mesmas ligas da busca de jogos, agora com o tipo e o calendário:
 *  - type: "league" (campeonato), "cup" (copa nacional) ou "continental"
 *  - calendar: "europe" (temporada começa em ~agosto: 2026 = 2026/27) ou
 *    "year" (temporada = ano do calendário)
 */
function meta(country, type, calendar) {
  return { country, type, calendar };
}
export const LEAGUE_META = {
  // Inglaterra
  39: meta("England", "league", "europe"), 40: meta("England", "league", "europe"),
  45: meta("England", "cup", "europe"), 48: meta("England", "cup", "europe"),
  // Espanha
  140: meta("Spain", "league", "europe"), 141: meta("Spain", "league", "europe"), 143: meta("Spain", "cup", "europe"),
  // Itália
  135: meta("Italy", "league", "europe"), 136: meta("Italy", "league", "europe"), 137: meta("Italy", "cup", "europe"),
  // Alemanha
  78: meta("Germany", "league", "europe"), 79: meta("Germany", "league", "europe"), 81: meta("Germany", "cup", "europe"),
  // França
  61: meta("France", "league", "europe"), 62: meta("France", "league", "europe"), 66: meta("France", "cup", "europe"),
  // Portugal
  94: meta("Portugal", "league", "europe"), 95: meta("Portugal", "league", "europe"), 96: meta("Portugal", "cup", "europe"),
  // Holanda e Turquia
  88: meta("Netherlands", "league", "europe"), 89: meta("Netherlands", "league", "europe"), 203: meta("Turkey", "league", "europe"),
  // América do Sul
  71: meta("Brazil", "league", "year"), 72: meta("Brazil", "league", "year"), 73: meta("Brazil", "cup", "year"),
  128: meta("Argentina", "league", "year"), 129: meta("Argentina", "league", "year"),
  268: meta("Uruguay", "league", "year"), 265: meta("Chile", "league", "year"), 239: meta("Colombia", "league", "year"),
  // Continentais: Champions, Europa League, Conference | Libertadores, Sul-Americana
  2: meta("World", "continental", "europe"), 3: meta("World", "continental", "europe"), 848: meta("World", "continental", "europe"),
  13: meta("World", "continental", "year"), 11: meta("World", "continental", "year"),
};
// Futebol feminino: WSL (Inglaterra), Liga F (Espanha), Serie A Women (Itália), Frauen-Bundesliga (Alemanha),
// D1 Arkema (França), Brasileirão Feminino, Champions Feminina e Copa do Mundo Feminina (2027, no Brasil).
// Os IDs vêm da memória: como garantia, uma liga daqui só entra no calendário se o jogo for mesmo feminino
// (time "… W"/"… Women" ou nome da competição feminino) — ID errado vira liga vazia, nunca jogo masculino.
export const WOMEN_LEAGUE_IDS = new Set([44, 142, 139, 82, 64, 74, 525, 8]);
Object.assign(LEAGUE_META, {
  44: meta("England", "league", "europe"), 142: meta("Spain", "league", "europe"), 139: meta("Italy", "league", "europe"),
  82: meta("Germany", "league", "europe"), 64: meta("France", "league", "europe"), 74: meta("Brazil", "league", "year"),
  525: meta("World", "continental", "europe"), 8: meta("World", "continental", "year"),
});
// Ásia: AFC Champions League Elite. América do Norte: CONCACAF Champions Cup.
Object.assign(LEAGUE_META, {
  98: meta("Japan", "league", "year"), 99: meta("Japan", "league", "year"),
  169: meta("China", "league", "year"),
  253: meta("USA", "league", "year"), 262: meta("Mexico", "league", "year"), 479: meta("Canada", "league", "year"),
  17: meta("World", "continental", "europe"), 16: meta("World", "continental", "year"),
});
// Os IDs das ligas novas vêm da memória: se a API devolver outra competição nesse ID, o jogo é descartado (a liga fica vazia, nunca errada).
const EXPECTED_LEAGUE = {
  98: { country: "Japan", name: /j1|j\.?\s?league/i }, 99: { country: "Japan", name: /j2|j\.?\s?league/i },
  169: { country: "China", name: /super league/i },
  253: { country: "USA", name: /major league soccer|mls/i }, 262: { country: "Mexico", name: /liga mx/i }, 479: { country: "Canada", name: /canadian premier|premier league/i },
  17: { country: "World", name: /afc/i }, 16: { country: "World", name: /concacaf/i },
};
export function leagueLooksRight(leagueId, league) {
  const exp = EXPECTED_LEAGUE[leagueId];
  if (!exp) return true;
  return !!league && String(league.country || "") === exp.country && exp.name.test(String(league.name || ""));
}
Object.assign(LEAGUE_META, {
  // Europa (outras)
  144: meta("Belgium", "league", "europe"), 179: meta("Scotland", "league", "europe"), 180: meta("Scotland", "league", "europe"),
  207: meta("Switzerland", "league", "europe"), 218: meta("Austria", "league", "europe"), 197: meta("Greece", "league", "europe"),
  119: meta("Denmark", "league", "europe"), 106: meta("Poland", "league", "europe"), 210: meta("Croatia", "league", "europe"),
  286: meta("Serbia", "league", "europe"), 345: meta("Czech-Republic", "league", "europe"),
  // América do Sul (outras)
  242: meta("Ecuador", "league", "year"), 250: meta("Paraguay", "league", "year"), 281: meta("Peru", "league", "year"),
  344: meta("Bolivia", "league", "year"), 299: meta("Venezuela", "league", "year"),
  // Ásia, Oceania e África
  307: meta("Saudi-Arabia", "league", "europe"), 292: meta("South-Korea", "league", "year"), 188: meta("Australia", "league", "europe"),
  233: meta("Egypt", "league", "europe"), 200: meta("Morocco", "league", "europe"), 288: meta("South-Africa", "league", "europe"),
  12: meta("World", "continental", "europe"), 20: meta("World", "continental", "europe"),
  // Seleções (o país do jogo é o do estádio)
  1: meta("World", "national", "year"), 4: meta("World", "national", "year"), 5: meta("World", "national", "europe"), 6: meta("World", "national", "year"),
  7: meta("World", "national", "year"), 9: meta("World", "national", "year"), 10: meta("World", "national", "year"), 22: meta("World", "national", "year"),
  536: meta("World", "national", "europe"), 960: meta("World", "national", "year"),
});
Object.assign(EXPECTED_LEAGUE, {
  144: { country: "Belgium", name: /pro league|jupiler/i }, 179: { country: "Scotland", name: /premiership/i }, 180: { country: "Scotland", name: /championship/i },
  207: { country: "Switzerland", name: /super league/i }, 218: { country: "Austria", name: /./ }, 197: { country: "Greece", name: /./ },
  119: { country: "Denmark", name: /superliga/i }, 106: { country: "Poland", name: /ekstraklasa/i }, 210: { country: "Croatia", name: /./ },
  286: { country: "Serbia", name: /./ }, 345: { country: "Czech-Republic", name: /./ },
  242: { country: "Ecuador", name: /./ }, 250: { country: "Paraguay", name: /./ },
  281: { country: "Peru", name: /./ }, 344: { country: "Bolivia", name: /./ }, 299: { country: "Venezuela", name: /./ },
  307: { country: "Saudi-Arabia", name: /pro league|saudi/i }, 292: { country: "South-Korea", name: /k league 1/i }, 188: { country: "Australia", name: /a-league/i },
  233: { country: "Egypt", name: /premier league/i }, 200: { country: "Morocco", name: /botola/i }, 288: { country: "South-Africa", name: /premier soccer league|psl|betway|premiership/i },
  12: { country: "World", name: /caf.*champions/i }, 20: { country: "World", name: /caf.*confederation/i },
  1: { country: "World", name: /world cup/i }, 4: { country: "World", name: /euro/i }, 5: { country: "World", name: /nations league/i }, 6: { country: "World", name: /africa cup|afcon/i },
  7: { country: "World", name: /asian cup/i }, 9: { country: "World", name: /copa america/i }, 10: { country: "World", name: /friendl/i }, 22: { country: "World", name: /gold cup/i },
  536: { country: "World", name: /nations league/i }, 960: { country: "World", name: /euro|qualif/i },
});
const CONTINENTAL_BY_CONTINENT = {
  eu: [2, 3, 848, 525, 5, 4, 960, 1, 10],
  sa: [13, 11, 8, 9, 1, 10],
  as: [17, 7, 1, 10],
  na: [16, 22, 536, 1, 10],
  oc: [17, 1, 10],
  af: [12, 20, 6, 1, 10],
};

export const COMPETITION_TYPE_LABEL = { league: "Campeonato", cup: "Copa", continental: "Competição continental", national: "Seleções" };

/** Quais ligas precisam estar no calendário pra atender esses países da tela. */
export const MODALITIES = ["men", "women", "both"];
/** O jogo (linha do calendário, ou jogo já montado) é feminino? */
export function isWomenFixture(x) {
  if (!x) return false;
  const leagueId = x.league_id ?? (x.competition && x.competition.id);
  if (leagueId != null && WOMEN_LEAGUE_IDS.has(Number(leagueId))) return true;
  const comp = typeof x.competition === "object" ? x.competition && x.competition.name : x.competition;
  return isWomenGame({ competition: comp ?? x.league_name, home: typeof x.home === "object" ? x.home && x.home.name : x.home ?? x.home_team, away: typeof x.away === "object" ? x.away && x.away.name : x.away ?? x.away_team });
}
export const matchesModality = (x, modality) => modality === "women" ? isWomenFixture(x) : modality === "men" ? !isWomenFixture(x) : true;
export function leagueIdsForCountries(labels, modality = "both") {
  const apis = new Set(labels.map((l) => WIZARD_COUNTRIES[l]?.api).filter(Boolean));
  const continents = new Set(labels.map((l) => WIZARD_COUNTRIES[l]?.continent).filter(Boolean));
  const ids = new Set();
  for (const [id, m] of Object.entries(LEAGUE_META)) if (m.type !== "continental" && m.type !== "national" && apis.has(m.country)) ids.add(Number(id));
  for (const c of continents) for (const id of CONTINENTAL_BY_CONTINENT[c] || []) ids.add(id);
  // masculino: sem as ligas femininas; feminino: só elas (nacionais e a continental feminina)
  const out = [...ids].filter((id) => (modality === "men" ? !WOMEN_LEAGUE_IDS.has(id) : modality === "women" ? WOMEN_LEAGUE_IDS.has(id) : true));
  return out.sort((a, b) => a - b);
}

/** Temporada (no padrão da API) a que uma data pertence. */
export function seasonFor(leagueMeta, dateStr) {
  const [y, m] = dateStr.split("-").map(Number);
  return leagueMeta.calendar === "europe" ? (m >= 8 ? y : y - 1) : y;
}
export function seasonsForWindow(leagueMeta, from, to) {
  return [...new Set([seasonFor(leagueMeta, from), seasonFor(leagueMeta, to)])];
}

// Em competição continental, a cidade manda — e "Reino Unido" não é só Inglaterra.
const NON_ENGLAND_GB_CITIES = new Set(["glasgow", "edinburgh", "aberdeen", "dundee", "inverness", "motherwell", "kilmarnock", "paisley", "cardiff", "swansea", "newport", "wrexham", "belfast", "derry", "londonderry"]);
const SCOTTISH_CITIES = new Set(["glasgow", "edinburgh", "aberdeen", "dundee", "inverness", "motherwell", "kilmarnock", "paisley"]);
const norm = (s) => (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/**
 * A qual país da tela esse jogo pertence? Liga/copa nacional: o país da
 * competição (assim o AS Monaco entra em "França", mesmo a cidade sendo em
 * Mônaco). Competição continental: o país onde o jogo acontece.
 */
export function labelForRow(row) {
  const m = LEAGUE_META[row.league_id];
  if (!m) return null;
  if (m.type !== "continental" && m.type !== "national") return LABEL_BY_API[m.country] || null;
  const cc = row.venue_cc;
  if (!cc) return null;
  if (cc === "GB" && NON_ENGLAND_GB_CITIES.has(norm(row.venue_city))) return SCOTTISH_CITIES.has(norm(row.venue_city)) ? LABEL_BY_ISO["GB-SCT"] || null : null;
  return LABEL_BY_ISO[cc] || null;
}

/** Flexibilidade das datas (passo "Datas" do questionário): dias de folga pra cada lado. */
export const FLEX_PAD_DAYS = { fixed: 0, some: 7, flex: 21 };

/** Soma dias a uma data AAAA-MM-DD. */
export function addDays(dateStr, n) {
  const d = new Date(`${dateStr}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Jogos que ainda vão acontecer (não adiados, suspensos ou cancelados). */
const NOT_PLAYABLE = new Set(["PST", "SUSP", "INT", "CANC", "ABD", "AWD", "WO"]);
export function isPlayable(status) {
  return !NOT_PLAYABLE.has(status);
}

/** Data (AAAA-MM-DD) do jogo no horário de Brasília — a mesma usada na busca de jogos. */
export function brasiliaDate(kickoffIso) {
  return new Date(kickoffIso).toLocaleDateString("en-CA", { timeZone: TIMEZONE });
}

/**
 * Transforma os jogos que vieram da API (de uma liga/temporada) nas linhas
 * da tabela fixtures_calendar: já com o local (coordenada e país da cidade),
 * a capacidade do estádio, a competição e a rodada.
 */
export function toCalendarRows(apiFixtures, { fetchedAt, findCity, countryCodeFromName, venueInfo, homeTeamInfo }) {
  const rows = [];
  for (const f of apiFixtures) {
    const leagueId = f.league?.id;
    const m = LEAGUE_META[leagueId];
    if (!m || !CURATED_LEAGUE_IDS.has(leagueId)) continue;
    if (WOMEN_LEAGUE_IDS.has(leagueId) && !isWomenGame({ home: f.teams?.home?.name, away: f.teams?.away?.name, competition: f.league?.name })) continue;
    const status = f.fixture?.status?.short || null;
    if (EXCLUDED_STATUS.has(status)) continue;

    const loc = locateFixture(f, { findCity, countryCodeFromName, venueInfo, homeTeamInfo });

    // Capacidade: a do cadastro do estádio do jogo, ou a do estádio do time da
    // casa quando o jogo é nele (mesmo nome, ou quando foi o local escolhido).
    let capacity = null;
    const vinfo = f.fixture?.venue?.id && venueInfo ? venueInfo(f.fixture.venue.id) : null;
    if (vinfo && vinfo.capacity) capacity = vinfo.capacity;
    if (!capacity && homeTeamInfo && f.teams?.home?.id) {
      const t = homeTeamInfo(f.teams.home.id);
      if (t && t.venueCapacity) {
        // O nome do estádio no jogo e no cadastro do time costuma divergir (renomeações:
        // "New Balance Arena" x "Gewiss Stadium"). Se o jogo é na MESMA CIDADE do estádio do
        // time da casa (comparando as coordenadas, então "Milan" = "Milano"), é o mesmo estádio.
        const teamGeo = t.city ? findCity(t.city, countryCodeFromName(t.country)) : null;
        const sameCity = !!(teamGeo && loc.geo && teamGeo.lat === loc.geo.lat && teamGeo.lon === loc.geo.lon);
        const sameName = norm(t.venueName) === norm(f.fixture?.venue?.name);
        if (loc.precision === "team-home" || !f.fixture?.venue?.name || sameName || sameCity) capacity = t.venueCapacity;
      }
    }

    rows.push({
      fixture_id: f.fixture.id,
      kickoff: f.fixture.date,
      match_date: brasiliaDate(f.fixture.date),
      league_id: leagueId,
      league_name: f.league.name,
      league_country: f.league.country,
      league_season: f.league.season || null,
      league_round: f.league.round || null,
      competition_type: m.type,
      home_team_id: f.teams?.home?.id || null,
      home_team: f.teams?.home?.name,
      home_logo: f.teams?.home?.logo || null,
      away_team_id: f.teams?.away?.id || null,
      away_team: f.teams?.away?.name,
      away_logo: f.teams?.away?.logo || null,
      venue_name: loc.venueName,
      venue_city: loc.displayCity,
      venue_capacity: capacity,
      venue_cc: loc.geo ? loc.geo.cc || null : null,
      lat: loc.geo ? loc.geo.lat : null,
      lon: loc.geo ? loc.geo.lon : null,
      geo_precision: loc.precision,
      status,
      fetched_at: fetchedAt,
    });
  }
  return rows;
}
