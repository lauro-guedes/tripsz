import { notFound } from "next/navigation";
import { allStadiums, stadiumBySlug } from "../../../lib/stadiumPages";
import { cachedVenueInfo } from "../../../lib/venueWiki";
import { StadiumPhoto } from "./StadiumPhoto";
import { VoltarEstadios } from "../VoltarEstadios";
import { teamLabel } from "../../../lib/textUtils";
import { SITE_URL } from "../../../lib/siteUrl";
import { Shield } from "lucide-react";
import { DownloadButton } from "../../../components/site/ComingSoon";
import { LandingLink } from "../../../components/site/LandingLink";
import { PublicShell } from "../../../components/site/PublicShell";
import { Icon } from "../../../components/ui/Icon";
import { AvaliacaoTorcedores } from "./AvaliacaoTorcedores";
import { ratingSummary } from "../../../lib/stadiumRatings";
import { supabaseAdmin } from "../../../lib/supabase";
import { stadiumVisitors } from "../../../lib/stadiumVisitors";
import { BODY, BORDER, BRAND_LIME, FONT_MONO, GREEN, GREEN_SOFT, GREEN_SOFT_BORDER, MUTED, PALETTE_GREEN, SLATE, TEXT } from "../../../lib/tokens";

// Gerada a cada visita: o Supabase é lido sem cache, e numa página estática isso derruba a rota com erro 500.
// O calendário continua guardado em memória por allStadiums().
export const dynamic = "force-dynamic";

/** { day: "ter., 06 de out.", time: "21:35" } no horário de Brasília. */
function when(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return { day: "", time: "" };
  const tz = { timeZone: "America/Sao_Paulo" };
  return {
    day: d.toLocaleDateString("pt-BR", { ...tz, weekday: "short", day: "2-digit", month: "short" }).replace(/\./g, "").replace(/ de /g, " "),
    time: d.toLocaleTimeString("pt-BR", { ...tz, hour: "2-digit", minute: "2-digit" }),
  };
}

const CSS = `
.vda-sd-cover { position: relative; background: ${PALETTE_GREEN[900]}; height: 360px; overflow: hidden; }
.vda-sd-cover-text { position: absolute; left: 0; right: 0; bottom: 40px; }
.vda-sd-title { font-size: 56px; }
.vda-sd-body { display: grid; grid-template-columns: minmax(0, 1fr) 380px; gap: 32px; align-items: start; padding-top: 40px; padding-bottom: 72px; }
.vda-sd-col { display: flex; flex-direction: column; gap: 24px; min-width: 0; }
@media (max-width: 1100px) { .vda-sd-body { grid-template-columns: minmax(0, 1fr) 300px; gap: 24px; } }
@media (max-width: 900px) { .vda-sd-body { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 768px) { .vda-sd-cover { height: 260px; } .vda-sd-cover-text { bottom: 24px; } .vda-sd-title { font-size: 40px; } .vda-sd-body { padding-top: 24px; padding-bottom: 48px; gap: 16px; } .vda-sd-col { gap: 16px; } }
`;
const card = { background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 16, padding: 20 };
const h2 = { fontWeight: 700, fontSize: 20, lineHeight: 1.25, color: TEXT, margin: 0 };
const tag = (color) => ({ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, lineHeight: 1.4, color, textTransform: "uppercase", margin: 0 });

function Team({ name }) {
  return (
    <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, textAlign: "center" }}>
      <Shield size={30} color={SLATE} fill={SLATE} aria-hidden="true" />
      <span style={{ fontWeight: 600, fontSize: 14, lineHeight: 1.3, color: TEXT, overflowWrap: "anywhere" }}>{name}</span>
    </div>
  );
}

export async function generateMetadata({ params }) {
  const s = await stadiumBySlug(params.slug).catch(() => null);
  if (!s) return { title: "Estádio não encontrado", robots: { index: false, follow: false } };
  const where = [s.city, s.country].filter(Boolean).join(", ");
  const title = `${s.name}${where ? ` — ${where}` : ""}: jogos e roteiro`;
  const description = `${s.name}${s.homeTeam ? `, casa do ${teamLabel(s.homeTeam)}` : ""}${where ? ` em ${where}` : ""}${s.capacity ? `, com capacidade para ${s.capacity.toLocaleString("pt-BR")} pessoas` : ""}. Veja os próximos jogos e monte seu roteiro de futebol com o Vou de Arquibancada.`;
  return { title, description, alternates: { canonical: `/estadios/${s.slug}` }, openGraph: { title, description, url: `/estadios/${s.slug}`, type: "website" } };
}

export default async function Page({ params }) {
  const s = await stadiumBySlug(params.slug).catch(() => null);
  if (!s) notFound();
  // Só lê o que já está guardado: a página nunca espera pela Wikipedia (a foto nova chega pelo navegador).
  const info = await cachedVenueInfo(s.name, s.city).catch(() => null);
  const photo = info?.url || null;
  const capacity = s.capacity || info?.capacity || null;
  const where = [s.city, s.country].filter(Boolean).join(", ");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "StadiumOrArena",
    name: s.name,
    url: `${SITE_URL}/estadios/${s.slug}`,
    ...(photo ? { image: photo } : {}),
    ...(capacity ? { maximumAttendeeCapacity: capacity } : {}),
    address: { "@type": "PostalAddress", ...(s.city ? { addressLocality: s.city } : {}), ...(s.country ? { addressCountry: s.country } : {}) },
  };
  const next = s.games.slice(0, 20);
  const [visitors, rating] = await Promise.all([stadiumVisitors(s.name).catch(() => null), ratingSummary(supabaseAdmin(), s).catch(() => null)]);
  const facts = [capacity ? ["Capacidade", capacity.toLocaleString("pt-BR")] : null, s.homeTeam ? ["Time da casa", teamLabel(s.homeTeam)] : null].filter(Boolean);
  return (
    <PublicShell active="Estádios">
      <style>{CSS}</style>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <VoltarEstadios />
      <div className="vda-sd-cover">
        <StadiumPhoto name={s.name} city={s.city} alt={`${s.name}${where ? `, ${where}` : ""}`} initial={photo ? { url: photo, source: info.source, page: info.page } : null} />
        <div className="vda-sd-cover-text">
          <div className="vda-wrap site-dark">
            <p style={{ ...tag(BRAND_LIME), fontSize: 12 }}>{[s.city, s.country].filter(Boolean).join(" · ")}</p>
            <h1 className="vda-sd-title" style={{ fontWeight: 800, lineHeight: 1.1, color: "#fff", margin: "8px 0 0", overflowWrap: "anywhere" }}>{s.name}</h1>
          </div>
        </div>
      </div>
      <div className="vda-wrap vda-sd-body">
        <div className="vda-sd-col">
          {facts.length > 0 && (
            <section style={card}>
              <h2 style={h2}>Sobre o estádio</h2>
              <dl style={{ display: "flex", flexWrap: "wrap", gap: "12px 40px", margin: "12px 0 0" }}>
                {facts.map(([label, value]) => <div key={label}><dt style={tag(MUTED)}>{label}</dt><dd style={{ fontWeight: 700, fontSize: 18, color: TEXT, margin: "2px 0 0" }}>{value}</dd></div>)}
              </dl>
            </section>
          )}
          {rating && <AvaliacaoTorcedores rating={rating} />}
          <section style={card}>
            <h2 style={h2}>Próximos jogos</h2>
            <p style={{ fontSize: 13, color: MUTED, margin: "4px 0 12px" }}>Horários de Brasília.</p>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 12 }}>
              {next.map((g) => {
                const { day, time } = when(g.kickoff);
                return (
                  <li key={g.id} style={{ border: `1px solid ${BORDER}`, borderRadius: 12, padding: 16 }}>
                    <p style={tag(GREEN)}>{[day, time].filter(Boolean).join(" · ")}</p>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "12px 0" }}>
                      <Team name={teamLabel(g.home)} />
                      <div style={{ flexShrink: 0, textAlign: "center" }}>
                        <p style={{ fontWeight: 800, fontSize: 26, lineHeight: 1.2, color: GREEN, margin: 0 }}>{time}</p>
                        <p style={tag(MUTED)}>Em breve</p>
                      </div>
                      <Team name={teamLabel(g.away)} />
                    </div>
                    <p style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 13, color: MUTED, margin: 0 }}><Icon name="stadium" size={14} color={GREEN} />{[s.name, s.city, g.league].filter(Boolean).join(" · ")}</p>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
        <aside className="vda-sd-col">
          <section style={card}>
            <h2 style={h2}>Quem já foi</h2>
            <p style={{ fontSize: 15, lineHeight: 1.5, color: MUTED, margin: "8px 0 0" }}>{visitors ? `${visitors.toLocaleString("pt-BR")} ${visitors === 1 ? "torcedor carimbou" : "torcedores carimbaram"} este estádio` : "Ninguém carimbou este estádio ainda. O primeiro carimbo pode ser o seu."}</p>
          </section>
          <section style={{ ...card, background: GREEN_SOFT, borderColor: GREEN_SOFT_BORDER }}>
            <h2 style={h2}>Já esteve aqui?</h2>
            <p style={{ fontSize: 15, lineHeight: 1.5, color: BODY, margin: "8px 0 20px" }}>Abra o app, faça o check-in e ganhe o carimbo de {s.name} no seu Passaporte.</p>
            <DownloadButton fullWidth />
            <p style={{ fontSize: 14, margin: "4px 0 -12px" }}><a href="/criar-conta" style={{ display: "inline-block", padding: "12px 0", color: GREEN, fontWeight: 600 }}>Ou crie sua conta pelo site</a></p>
          </section>
          <section style={card}>
            <h2 style={h2}>Quer ver um jogo aqui?</h2>
            <p style={{ fontSize: 15, lineHeight: 1.5, color: BODY, margin: "8px 0 2px" }}>Cruzamos as partidas disponíveis e montamos a melhor sequência de cidades para a sua viagem.</p>
            <LandingLink target="roteiro" style={{ display: "inline-block", padding: "12px 0", marginBottom: -12, color: GREEN, fontWeight: 600, fontSize: 14 }}>Montar meu roteiro</LandingLink>
          </section>
        </aside>
      </div>
    </PublicShell>
  );
}
