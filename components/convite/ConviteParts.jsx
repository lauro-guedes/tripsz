"use client";
import { ShieldCheck } from "lucide-react";
import { useState } from "react";
import { formatShortDate } from "../../lib/gameDetailsCore";
import { teamLabel } from "../../lib/textUtils";
import { BODY, BORDER, FONT_MONO, GREEN, GREEN_DARK, GREEN_SOFT, MUTED, TEXT } from "../../lib/tokens";
import { Icon } from "../ui/Icon";
import { Seal } from "../ui/Seal";
import { GREEN_TINT, SLATE_BG, text } from "./ConviteUi";

export const FALLBACK_PHOTO = "/foto-estadio.jpg";

const BADGES = { valid: { bg: GREEN_TINT, color: GREEN_DARK, label: "Esse jogo já está te esperando" }, expired: { bg: SLATE_BG, color: MUTED, label: "Convite expirado" }, used: { bg: SLATE_BG, color: MUTED, label: "Convite já resgatado" } };

/** O jogo do convite: foto, situação, competição, placar, estádio. */
export function GameCard({ game, inviterName, state, photo, isMobile }) {
  const [broken, setBroken] = useState(false);
  const badge = BADGES[state] || BADGES.valid;
  const hasScore = game.home_score != null && game.away_score != null;
  const title = `${teamLabel(game.home_team)} ${hasScore ? `${game.home_score}×${game.away_score}` : "×"} ${teamLabel(game.away_team)}`;
  const place = [game.stadium, game.city].filter(Boolean).join(" · ");
  const label = [game.competition, formatShortDate(game.match_date)].filter(Boolean).join(" · ");
  return (
    <div style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 12, overflow: "hidden", width: "100%" }}>
      <div style={{ height: isMobile ? 190 : 230, background: SLATE_BG }}>
        <img src={broken || !photo ? FALLBACK_PHOTO : photo} alt="" onError={() => setBroken(true)} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
      </div>
      <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ background: badge.bg, borderRadius: 12, padding: "5px 9px", alignSelf: "flex-start" }}>
          <p style={text(10, badge.color, { fontFamily: FONT_MONO, fontWeight: 700, lineHeight: "normal" })}>{badge.label}</p>
        </div>
        {label && <p style={text(10, MUTED, { fontFamily: FONT_MONO, lineHeight: 1.4, textTransform: "uppercase" })}>{label}</p>}
        <p style={text(isMobile ? 22 : 24, TEXT, { fontWeight: 700 })}>{title}</p>
        {place && (
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <Icon name="mapPin" size={16} color={MUTED} />
            <p style={text(13, MUTED, { lineHeight: "normal" })}>{place}</p>
          </div>
        )}
        <p style={text(13)}>Uma lembrança da arquibancada, compartilhada por {inviterName}.</p>
      </div>
    </div>
  );
}

/** Quem convidou: foto (ou inicial), nome e nível. */
export function InviterRow({ inviter }) {
  const [broken, setBroken] = useState(false);
  const circle = { width: 64, height: 64, borderRadius: 999, flexShrink: 0 };
  return (
    <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
      {inviter.avatarUrl && !broken
        ? <img src={inviter.avatarUrl} alt="" onError={() => setBroken(true)} style={{ ...circle, objectFit: "cover" }} />
        : <div aria-hidden="true" style={{ ...circle, ...text(24, "#fff", { fontWeight: 800, lineHeight: 1 }), background: GREEN, display: "flex", alignItems: "center", justifyContent: "center" }}>{(inviter.firstName || "?").charAt(0).toUpperCase()}</div>}
      <div style={{ minWidth: 0 }}>
        <p style={text(18, TEXT, { fontWeight: 700, lineHeight: 1.3 })}>{inviter.firstName}{inviter.username && <span style={{ color: MUTED, fontWeight: 400, fontSize: 14 }}> @{inviter.username}</span>}</p>
        {inviter.level && <p style={text(12, GREEN, { fontFamily: FONT_MONO, fontWeight: 700, textTransform: "uppercase" })}>Nível {inviter.level.number} · {inviter.level.name}</p>}
      </div>
    </div>
  );
}

/** Faixa de abertura do convite, com o selo de boas-vindas ao lado. */
export function InviteHero({ inviter, title, subtitle, actions, seal }) {
  return (
    <section style={{ background: GREEN_SOFT }}>
      <style>{`
        .vda-inv-hero { display: flex; gap: 64px; align-items: center; justify-content: space-between; padding-top: 80px; padding-bottom: 80px; }
        .vda-inv-title { font-size: 52px; }
        .vda-inv-actions { display: flex; gap: 12px; flex-wrap: wrap; }
        .vda-inv-seal { width: 356px; padding: 40px 24px; }
        @media (max-width: 1100px) { .vda-inv-hero { gap: 40px; padding-top: 56px; padding-bottom: 56px; } .vda-inv-title { font-size: 40px; } .vda-inv-seal { width: 280px; } }
        @media (max-width: 768px) { .vda-inv-hero { flex-direction: column; align-items: stretch; gap: 28px; padding-top: 32px; padding-bottom: 40px; } .vda-inv-title { font-size: 32px; } .vda-inv-actions { flex-direction: column; } .vda-inv-seal { width: auto; padding: 28px 24px; } }
      `}</style>
      <div className="vda-wrap vda-inv-hero">
        <div style={{ flex: 1, minWidth: 0, maxWidth: 840, display: "flex", flexDirection: "column", gap: 20 }}>
          {inviter && <InviterRow inviter={inviter} />}
          <h1 className="vda-inv-title" style={text(undefined, TEXT, { fontWeight: 800, lineHeight: 1.12, letterSpacing: "-0.02em" })}>{title}</h1>
          <p style={text(18, BODY, { lineHeight: 1.55 })}>{subtitle}</p>
          {actions && <div className="vda-inv-actions">{actions}</div>}
        </div>
        {seal && (
          <div className="vda-inv-seal" style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 24, boxSizing: "border-box", flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
            <Seal tone="green" label="Boas-vindas" size={200} />
            <p style={text(18, TEXT, { fontWeight: 700 })}>Carimbo de boas-vindas</p>
          </div>
        )}
      </div>
    </section>
  );
}

export function Reassurance() {
  return (
    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
      <ShieldCheck size={14} color={MUTED} />
      <p style={text(11, MUTED, { lineHeight: "normal" })}>Seus dados ficam seguros no Vou de Arquibancada.</p>
    </div>
  );
}
