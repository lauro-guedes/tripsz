import { XP_TIERS } from "../../lib/fanLevels";
import { BRAND_DARK, BRAND_LIME, FONT_DISPLAY, FONT_MONO, PALETTE_GREEN } from "../../lib/tokens";
import { Icon } from "../ui/Icon";
import { num, xpPct } from "./useMyPassport";

/** Cartão verde-escuro da categoria. `xp` só existe no meu perfil: nos outros aparece só o nome. */
export function LevelCard({ level, xp = null }) {
  const tier = XP_TIERS.find((t) => t.name === level) || XP_TIERS[0];
  const next = XP_TIERS.find((t) => t.level === tier.level + 1) || null;
  const p = (size, color, weight = 400) => ({ fontFamily: FONT_DISPLAY, fontSize: size, fontWeight: weight, color, margin: 0, lineHeight: 1.25 });
  const mono = (color) => ({ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, color, margin: 0, textTransform: "uppercase" });
  return (
    <section aria-label="Nível de torcedor" className="site-dark" style={{ background: BRAND_DARK, borderRadius: 16, padding: "18px 18px 16px", display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
        <div style={{ width: 56, height: 56, borderRadius: 28, background: BRAND_LIME, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Icon name={tier.icon} size={28} color={BRAND_DARK} /></div>
        <div><p style={mono(BRAND_LIME)}>Nível {tier.level}</p><p style={p(20, "#fff", 700)}>{tier.name}</p></div>
      </div>
      {xp != null && (
        <>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}><p style={p(13, "#fff", 600)}>{num(xp)} XP</p>{next && <p style={mono(PALETTE_GREEN[200])}>{num(next.min)} XP</p>}</div>
            <div style={{ height: 8, borderRadius: 4, background: PALETTE_GREEN[800], overflow: "hidden" }}><div style={{ width: `${xpPct(xp, next)}%`, height: "100%", background: BRAND_LIME }} /></div>
          </div>
          <p style={p(12, PALETTE_GREEN[200])}>{next ? `Faltam ${num(next.min - xp)} XP para ${next.name}` : "Você chegou à categoria mais alta."}</p>
        </>
      )}
    </section>
  );
}
