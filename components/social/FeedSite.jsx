"use client";
import { ChevronRight, ImagePlus, Luggage } from "lucide-react";
import { BG_ALT, BODY, BORDER, BRAND_DARK, BRAND_LIME, BRAND_LIME_SOFT, FONT_DISPLAY, GREEN, MUTED, TEXT } from "../../lib/tokens";
import { Button } from "../ui/Button";
import { Icon, iconStroke } from "../ui/Icon";
import { FeedResumo, ProximosJogos, TorcedoresParaSeguir } from "./FeedAside";
import { SiteTabs } from "./SiteTabs";
import { Avatar, SocialShell } from "./ui";

const CSS = `
.vda-feed { max-width: 1240px; margin: 0 auto; padding: 40px 0 72px; display: grid; grid-template-columns: 260px minmax(0, 1fr) 380px; gap: 32px; align-items: start; }
.vda-feed-col { display: flex; flex-direction: column; gap: 20px; min-width: 0; }
.vda-feed-m { display: none; }
.vda-feed-today > div { padding: 0 !important; }
.vda-feed-today [aria-label="Ver jogos"] { padding: 13px 0 !important; margin: -13px 0 !important; }
@media (max-width: 1320px) { .vda-feed { margin: 0 40px; grid-template-columns: 240px minmax(0, 1fr) 320px; gap: 24px; } }
@media (max-width: 1100px) { .vda-feed { grid-template-columns: minmax(0, 1fr) 300px; } .vda-feed-left { display: none; } .vda-feed-m { display: block; } }
@media (max-width: 900px) { .vda-feed { margin: 0 24px; grid-template-columns: minmax(0, 1fr); max-width: 640px; } .vda-feed-right { display: none; } }
@media (min-width: 769px) and (max-width: 900px) { .vda-feed { margin: 0 auto; padding-left: 24px; padding-right: 24px; } }
@media (max-width: 768px) {
  .vda-feed { margin: 0; max-width: none; padding: 0 0 32px; }
  .vda-feed-col { gap: 12px; }
  .vda-feed-composer { display: none !important; }
  .vda-feed-mid { padding: 0 16px; }
  .vda-feed-tabs { background: #fff; margin: 0 -16px; }
}
`;
const p = (size, color, weight = 400) => ({ fontFamily: FONT_DISPLAY, fontSize: size, fontWeight: weight, color, margin: 0, lineHeight: 1.35 });

function TripBanner({ onCreateTrip }) {
  return (
    <button type="button" onClick={onCreateTrip} style={{ width: "100%", boxSizing: "border-box", minHeight: 56, border: "none", borderRadius: 12, background: BRAND_DARK, padding: "12px 14px", display: "flex", alignItems: "center", gap: 12, cursor: "pointer", textAlign: "left" }}>
      <Luggage size={22} color={BRAND_LIME} strokeWidth={iconStroke(22)} aria-hidden="true" style={{ flexShrink: 0 }} />
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ ...p(14, "#fff", 600), display: "block" }}>Planeje sua próxima viagem</span>
        <span style={{ ...p(12, BRAND_LIME_SOFT), display: "block" }}>Monte um roteiro com jogos e estádios</span>
      </span>
      <ChevronRight size={18} color="#fff" aria-hidden="true" style={{ flexShrink: 0 }} />
    </button>
  );
}

/** Cartão de quando não há publicações: convida a registrar ou a procurar quem seguir. */
export function FeedVazio({ scope, onNavigate, onSeeAll }) {
  const seguindo = scope === "seguindo";
  return (
    <div style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 16, padding: "32px 24px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center" }}>
      <Icon name="stadium" size={40} color={GREEN} />
      <h2 style={p(18, TEXT, 700)}>{seguindo ? "Nada de quem você segue ainda" : "Ainda não há publicações"}</h2>
      <p style={p(14, MUTED)}>{seguindo ? "Siga outros torcedores para ver aqui os jogos e as histórias deles." : "Seja o primeiro: faça um check-in no estádio ou compartilhe uma história."}</p>
      <Button onClick={() => onNavigate(seguindo ? "amigos" : "central")}>{seguindo ? "Encontrar torcedores" : "Registrar agora"}</Button>
      {seguindo && <Button variant="secondaryMuted" onClick={onSeeAll}>Ver todos</Button>}
    </div>
  );
}

/** Início no site: três colunas no computador, uma no celular. `children`: a lista de publicações (ou os jogos ao vivo). */
export function FeedSite({ me, onNavigate, onLogout, onCreateTrip, scope, setScope, today, hasToday, children }) {
  const action = { display: "inline-flex", alignItems: "center", gap: 10, minHeight: 44, padding: 0, border: "none", background: "none", cursor: "pointer", ...p(14, BODY, 600) };
  return (
    <SocialShell active="feed" wide onNavigate={onNavigate} onLogout={onLogout}>
      <style>{CSS}</style>
      <h1 className="vda-sr">Início</h1>
      <div className="vda-feed">
        <aside className="vda-feed-col vda-feed-left" aria-label="Resumo e atalhos">
          <FeedResumo me={me} onNavigate={onNavigate} />
          <TripBanner onCreateTrip={onCreateTrip} />
        </aside>
        <div className="vda-feed-col vda-feed-mid">
          <section aria-label="Nova publicação" className="vda-feed-composer" style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 16, padding: "20px 24px 10px", display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <Avatar url={me.avatar} name={me.name} size={44} />
              <button type="button" onClick={() => onNavigate("post-novo")} style={{ flex: 1, minHeight: 44, border: "none", borderRadius: 999, background: BG_ALT, padding: "0 16px", textAlign: "left", cursor: "pointer", ...p(15, MUTED) }}>Como foi o jogo de hoje?</button>
            </div>
            <div style={{ display: "flex", gap: 20 }}>
              <button type="button" style={action} onClick={() => onNavigate("post-novo")}><ImagePlus size={22} color={GREEN} strokeWidth={iconStroke(22)} aria-hidden="true" />Foto</button>
              <button type="button" style={action} onClick={() => onNavigate("checkin")}><Icon name="mapPin" size={22} color={GREEN} />Check-in</button>
            </div>
          </section>
          <div className="vda-feed-tabs"><SiteTabs label="Quem aparece no Início" value={scope} onChange={setScope} tabs={[["todos", "Todos"], ["seguindo", "Seguindo"], ["aovivo", "Ao vivo"]]} /></div>
          <div className="vda-feed-m"><TripBanner onCreateTrip={onCreateTrip} /></div>
          {hasToday && <div className="vda-feed-today">{today}</div>}
          {children}
        </div>
        <aside className="vda-feed-col vda-feed-right" aria-label="Próximos jogos e sugestões">
          <ProximosJogos onNavigate={onNavigate} />
          <TorcedoresParaSeguir onNavigate={onNavigate} />
        </aside>
      </div>
    </SocialShell>
  );
}
