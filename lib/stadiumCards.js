/** Os estádios do catálogo só com o que um cartão usa (SÓ no servidor). Serve a página pública e a aba Estádios da conta. */
import { allStadiums } from "./stadiumPages";
import { teamLabel } from "./textUtils";
import { cachedVenueInfos } from "./venueWiki";

export async function stadiumCards(filter = () => true) {
  const every = await allStadiums();
  const all = every.filter(filter);
  const infos = await cachedVenueInfos(all).catch(() => new Map());
  const stadiums = all.map((s) => {
    const info = infos.get(s.slug);
    return { slug: s.slug, name: s.name, city: s.city, country: s.country, capacity: s.capacity || info?.capacity || null, team: s.homeTeam ? teamLabel(s.homeTeam) : null, photo: info?.url || null, lookup: !info };
  });
  return { stadiums, empty: every.length === 0 };
}
