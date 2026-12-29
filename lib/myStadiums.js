import { countryKey } from "./countries";
import { searchKey } from "./searchKey";
import { stadiumIdentity } from "./stadiumAlias";

/** "2026-11-02" ou "2026-11-02T20:45:00Z" -> "02/11/2026" */
export function dayLabel(value) {
  const m = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : "";
}

/** Agrupa os jogos que a pessoa já foi por estádio: mais jogos primeiro, empate pelo mais recente. Cada grupo traz os jogos do mais novo pro mais antigo. */
export function groupByStadium(games) {
  const by = new Map();
  for (const g of games || []) {
    const { key, label } = stadiumIdentity(g.stadium);
    if (!key) continue;
    // sem apelido conhecido, tira cidade colada no nome: "Estádio X (São Paulo, São Paulo)"
    const shown = label === g.stadium ? String(g.stadium).replace(/\s*\([^()]*,[^()]*\)\s*$/, "") : label;
    if (!by.has(key)) by.set(key, { key, name: shown, city: g.city || null, country: g.country || null, games: [] });
    by.get(key).games.push(g);
  }
  const date = (g) => String(g.match_date || "");
  const out = [...by.values()];
  for (const s of out) s.games.sort((a, b) => (date(a) < date(b) ? 1 : date(a) > date(b) ? -1 : 0));
  return out.sort((a, b) => b.games.length - a.games.length || (date(a.games[0]) < date(b.games[0]) ? 1 : -1));
}

/**
 * Junta os estádios visitados com o catálogo: visitados primeiro, depois o resto. Visitado fora do catálogo (sem jogo marcado) entra também,
 * sem página própria (`slug` nulo). Dois estádios com o mesmo nome só casam pela cidade, ou pelo país se faltar a cidade.
 */
export function mergeStadiums(catalog, visited) {
  const byKey = new Map();
  for (const s of catalog || []) {
    const { key } = stadiumIdentity(s.name);
    byKey.set(key, [...(byKey.get(key) || []), s]);
  }
  const used = new Set();
  const mine = (visited || []).map((v) => {
    const same = byKey.get(v.key) || [];
    const city = searchKey(v.city);
    const hit = same.length < 2 ? same[0]
      : city ? same.find((s) => searchKey(s.city) === city)
      : same.filter((s) => countryKey(s.country) === countryKey(v.country)).length === 1 ? same.find((s) => countryKey(s.country) === countryKey(v.country)) : null;
    if (hit) used.add(hit.slug);
    return { id: v.key, slug: hit?.slug || null, name: hit?.name || v.name, city: hit?.city || v.city, country: hit?.country || v.country, team: hit?.team || null, photo: hit?.photo || null, lookup: hit ? hit.lookup : true, games: v.games };
  });
  const rest = (catalog || []).filter((s) => !used.has(s.slug)).map((s) => ({ ...s, id: s.slug, games: null }));
  return [...mine, ...rest].map((s) => ({ ...s, search: searchKey([s.name, s.city, s.country, s.team].filter(Boolean).join(" ")) }));
}
