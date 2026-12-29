import { PublicShell } from "../../components/site/PublicShell";
import { stadiumCards } from "../../lib/stadiumCards";
import { BODY, TEXT } from "../../lib/tokens";
import { Filtros } from "./Filtros";
import { REGIOES, regiaoValida } from "./regioes";
import { StadiumExplorer } from "./StadiumExplorer";

export const revalidate = 3600;

export const metadata = {
  title: "Estádios de futebol com jogos marcados",
  description: "Estádios de futebol na Europa e na América do Sul com jogos marcados: capacidade, cidade e próximos jogos. Monte seu roteiro de futebol com o Vou de Arquibancada.",
  alternates: { canonical: "/estadios" },
};

export default async function Page({ searchParams }) {
  const regiao = regiaoValida(searchParams?.pais);
  // Só o que o cartão usa: a lista inteira vai para o navegador por causa da busca.
  const { stadiums, empty } = await stadiumCards(regiao ? (s) => REGIOES[regiao].inclui(s.country) : undefined);
  return (
    <PublicShell active="Estádios">
      <style>{`.vda-st-page { padding-top: 56px; padding-bottom: 72px; } .vda-st-title { font-size: 44px; } @media (max-width: 768px) { .vda-st-page { padding-top: 32px; padding-bottom: 48px; } .vda-st-title { font-size: 34px; } }`}</style>
      <div className="vda-wrap vda-st-page">
        <h1 className="vda-st-title" style={{ fontWeight: 800, lineHeight: 1.15, color: TEXT, margin: 0 }}>Estádios</h1>
        <p style={{ fontSize: 17, lineHeight: 1.5, color: BODY, margin: "10px 0 0" }}>Explore estádios do mundo todo e veja quem já foi.</p>
        <StadiumExplorer key={regiao || "todos"} stadiums={stadiums} empty={empty}><Filtros ativo={regiao} /></StadiumExplorer>
      </div>
    </PublicShell>
  );
}
