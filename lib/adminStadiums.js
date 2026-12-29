/**
 * Catálogo de estádios do painel. SÓ no servidor. Junta o calendário de jogos, os registros dos torcedores e as correções da equipe,
 * com a mesma chave das avaliações ("<nome>|<país>").
 */
import { cached, loadGames, loadPosts, loadRatings, loadTrips, readAll } from "./adminData";
import { countBy, top } from "./adminMetrics";
import { optional } from "./adminRoute";
import { ratingKey } from "./stadiumRatings";
import { allStadiums } from "./stadiumPages";
import { searchKey } from "./searchKey";
import { countryLabelFromApi } from "./calendarCore";
import { countryCodeFromName } from "./cities";

export const stadiumId = (key) => key.replace("|", "~").replace(/ /g, "-");
const SCORES = ["location", "comfort", "pitch_view", "value", "atmosphere"];
const COMMON = new Set("estadio estadi estad stadium stade stadio stadion arena park parque the de do da dos das del di e y of municipal nacional national olimpico olympic field ground jornalista".split(" "));
const words = (name) => searchKey(name).split(" ").filter((w) => w.length > 2 && !COMMON.has(w));
const label = (country) => (country && country !== "World" ? countryLabelFromApi(country, countryCodeFromName) || country : null);
/** Mesmo lugar escrito de outro jeito? As palavras próprias de um nome estão todas no outro. */
function alike(a, b) {
  const x = words(a), y = new Set(words(b));
  if (!x.length || !y.size) return false;
  const [small, big] = x.length <= y.size ? [x, y] : [[...y], new Set(x)];
  return small.every((w) => big.has(w));
}

export const loadCatalogue = (supabase) => cached("stadiums", 120, async () => {
  const [calendar, games, posts, ratings, trips, photos, edits, distinct] = await Promise.all([
    allStadiums(), loadGames(supabase), loadPosts(supabase), loadRatings(supabase), loadTrips(supabase),
    readAll(() => supabase.from("venue_photos").select("cache_key, url, page, capacity").order("cache_key")),
    supabase.from("stadium_edits").select("*").limit(5000).then(optional), supabase.from("stadium_distinct").select("key_a, key_b").limit(5000).then(optional),
  ]);
  const map = new Map();
  const at = (key) => { if (!map.has(key)) map.set(key, { key, names: new Map(), raw: new Map(), checkins: 0, ratings: [], trips: 0, inCalendar: false }); return map.get(key); };
  for (const s of calendar) {
    const key = ratingKey(s.name, s.country); if (!key) continue;
    const e = at(key);
    Object.assign(e, { inCalendar: true, name: e.name || s.name, city: e.city || s.city, country: e.country || s.country, capacity: e.capacity || s.capacity, club: e.club || s.homeTeam, slug: e.slug || s.slug, next: s.games.length + (e.next || 0) });
  }
  const visit = (name, city, country) => {
    const key = ratingKey(name, country); if (!key) return;
    const e = at(key), raw = JSON.stringify([name, country ?? null]);
    e.checkins++;
    e.names.set(name, (e.names.get(name) || 0) + 1);
    e.raw.set(raw, (e.raw.get(raw) || 0) + 1);
    e.city ||= city || null; e.country ||= label(country);
  };
  games.forEach((g) => g.stadium && visit(g.stadium, g.city, g.country));
  posts.forEach((p) => p.kind === "checkin" && !p.deleted_at && p.stadium_name && visit(p.stadium_name, p.stadium_city, p.stadium_country));
  for (const r of ratings) { const e = at(r.stadium_key), v = SCORES.map((c) => r[c]).filter(Boolean); e.name ||= r.stadium_name; e.ratings.push(v.reduce((a, b) => a + b, 0) / v.length); }
  for (const t of trips) for (const key of new Set((t.plan?.selected || []).map((g) => ratingKey(g.venue?.name, g.country)))) if (map.has(key)) map.get(key).trips++;
  const photoOf = new Map(photos.filter((p) => p.url).map((p) => [p.cache_key.split("|")[1], p]));
  for (const ed of edits.rows) at(ed.stadium_key).edit = ed;
  const list = [...map.values()].map((e) => {
    const base = e.name || top(e.names, 1)[0]?.[0] || e.edit?.name || e.key, photo = photoOf.get(searchKey(base));
    return {
      id: stadiumId(e.key), key: e.key, name: e.edit?.name || base, base, city: e.edit?.city || e.city || null, country: e.edit?.country || e.country || null, capacity: e.edit?.capacity || e.capacity || photo?.capacity || null,
      club: e.edit?.clubs || e.club || null, photo: photo ? { url: photo.url, page: photo.page } : null, slug: e.slug || null, next: e.next || 0, checkins: e.checkins, trips: e.trips, inCalendar: e.inCalendar, edit: e.edit || null,
      ratings: e.ratings.length, score: e.ratings.length >= 5 ? Math.round((e.ratings.reduce((a, b) => a + b, 0) / e.ratings.length) * 10) / 10 : null,
      names: top(e.names).map(([name, count]) => ({ name, count })), raw: [...e.raw.entries()].map(([k, count]) => { const [stadium, country] = JSON.parse(k); return { stadium, country, count }; }),
      status: e.edit ? e.edit.status : e.inCalendar ? "published" : "pending",
    };
  });
  // Possíveis duplicados: nome parecido, na mesma cidade e país (ou sem cidade conhecida em um deles).
  const apart = new Set(distinct.rows.map((d) => `${d.key_a}\n${d.key_b}`)), town = (s) => searchKey(String(s.city || "").split(",")[0]), byCountry = new Map();
  for (const s of list) { s.twins = []; const k = searchKey(s.country); if (!byCountry.has(k)) byCountry.set(k, []); byCountry.get(k).push(s); }
  for (const group of byCountry.values()) for (const s of group.filter((x) => x.checkins)) for (const o of group) {
    if (o === s || s.twins.some((t) => t.key === o.key)) continue;
    if (town(s) && town(o) && town(s) !== town(o)) continue;
    if (!alike(s.base, o.base) || apart.has([s.key, o.key].sort().join("\n"))) continue;
    s.twins.push(o); if (!o.twins.includes(s)) o.twins.push(s);
  }
  // Quem não tem calendário nem ficha e se parece com outro é o duplicado; o outro é o principal.
  for (const s of list) s.main = !s.edit && !s.inCalendar ? s.twins.find((t) => t.inCalendar || t.edit)?.id || (s.twins.find((t) => t.checkins > s.checkins)?.id ?? null) : null;
  return { list: list.sort((a, b) => b.checkins - a.checkins || (b.ratings - a.ratings) || a.name.localeCompare(b.name, "pt-BR")), pending: edits.pending };
});
