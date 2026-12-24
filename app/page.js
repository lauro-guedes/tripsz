import TripszApp from "../components/TripszApp";
import { SITE_URL } from "../lib/siteUrl";
import { LANDING_FAQS } from "../lib/landingFaqs";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization", "@id": `${SITE_URL}/#org`, name: "Vou de Arquibancada", alternateName: ["Voo de Arquibancada"], url: SITE_URL,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/icon.png`, width: 256, height: 256 },
      description: "Roteiros de viagem para jogos de futebol, busca de partidas e Passaporte de Estádios.",
    },
    { "@type": "WebSite", "@id": `${SITE_URL}/#site`, url: SITE_URL, name: "Vou de Arquibancada", alternateName: ["Voo de Arquibancada"], inLanguage: "pt-BR", publisher: { "@id": `${SITE_URL}/#org` } },
    {
      "@type": "FAQPage",
      mainEntity: LANDING_FAQS.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <TripszApp />
    </>
  );
}
