import { PublicShell } from "../../components/site/PublicShell";
import { continentOf, countryKey } from "../../lib/countries";
import { allStadiums } from "../../lib/stadiumPages";
import { teamLabel } from "../../lib/textUtils";
import { BODY, TEXT } from "../../lib/tokens";
import { cachedVenueInfos } from "../../lib/venueWiki";
import { StadiumExplorer } from "./StadiumExplorer";

export const revalidate = 3600;

export const metadata = {
  title: "Estádios de futebol com jogos marcados",
  description: "Estádios de futebol na Europa e na América do Sul com jogos marcados: capacidade, cidade e próximos jogos. Monte seu roteiro de futebol com o Vou de Arquibancada.",
  alternates: { canonical: "/estadios" },
};

const BRAZIL = countryKey("Brasil");

export default async function Page() {
  const all = await allStadiums();
  const infos = await cachedVenueInfos(all).catch(() => new Map());
  // Só o que o cartão usa: a lista inteira vai para o navegador por causa da busca.
  const stadiums = all.map((s) => {
    const info = infos.get(s.slug);
    return { slug: s.slug, name: s.name, city: s.city, country: s.country, capacity: s.capacity || info?.capacity || null, team: s.homeTeam ? teamLabel(s.homeTeam) : null, photo: info?.url || null, lookup: !info, region: s.country && countryKey(s.country) === BRAZIL ? "br" : continentOf(s.country) };
  });
  return (
    <PublicShell active="Estádios">
      <style>{`.vda-st-page { padding-top: 56px; padding-bottom: 72px; } .vda-st-title { font-size: 44px; } @media (max-width: 768px) { .vda-st-page { padding-top: 32px; padding-bottom: 48px; } .vda-st-title { font-size: 34px; } }`}</style>
      <div className="vda-wrap vda-st-page">
        <h1 className="vda-st-title" style={{ fontWeight: 800, lineHeight: 1.15, color: TEXT, margin: 0 }}>Estádios</h1>
        <p style={{ fontSize: 17, lineHeight: 1.5, color: BODY, margin: "10px 0 0" }}>Explore estádios do mundo todo e veja quem já foi.</p>
        <StadiumExplorer stadiums={stadiums} />
      </div>
    </PublicShell>
  );
}
