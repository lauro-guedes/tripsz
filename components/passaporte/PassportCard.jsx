"use client";
import { Lock } from "lucide-react";
import { XP_TIERS } from "../../lib/fanLevels";
import { BRAND_DARK, BRAND_LIME, FONT_DISPLAY, FONT_MONO, FONT_TITLE, PALETTE_GREEN } from "../../lib/tokens";
import { num } from "../social/useMyPassport";
import { Icon, iconStroke } from "../ui/Icon";

export const teko = (size, color) => ({ fontFamily: FONT_TITLE, fontWeight: 700, fontSize: size, lineHeight: 0.92, letterSpacing: "0.005em", color, margin: 0 });
export const mono = (color, size = 11) => ({ fontFamily: FONT_MONO, fontWeight: 700, fontSize: size, lineHeight: 1.3, textTransform: "uppercase", color, margin: 0 });
export const ui = (size, color, weight = 400) => ({ fontFamily: FONT_DISPLAY, fontWeight: weight, fontSize: size, lineHeight: 1.35, color, margin: 0 });

const SLOTS = 6; // carimbos que cabem na fileira do cartão

/** Fileira de carimbos: um por estádio visitado e os espaços que faltam em aberto; passando de 6, o último vira "+N". */
function Stamps({ count }) {
  const extra = count > SLOTS ? count - (SLOTS - 1) : 0;
  const base = { width: 38, height: 38, borderRadius: 19, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 };
  return (
    <div aria-hidden="true" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      {Array.from({ length: SLOTS }, (_, i) => {
        if (i >= count) return <span key={i} style={{ ...base, border: `1.5px dashed ${BRAND_LIME}`, opacity: 0.45 }}><Lock size={18} color={BRAND_LIME} strokeWidth={iconStroke(18)} /></span>;
        return <span key={i} style={{ ...base, border: `1.5px solid ${BRAND_LIME}`, background: PALETTE_GREEN[800] }}>{extra && i === SLOTS - 1 ? <b style={ui(11, BRAND_LIME, 700)}>+{extra}</b> : <Icon name="stadium" size={18} color={BRAND_LIME} />}</span>;
      })}
    </div>
  );
}

/**
 * O Passaporte de Estádios como "documento do torcedor" (só no app). `numbers`: [[valor, rótulo]], com valor nulo enquanto carrega.
 * Resumido (perfil): sem `holder`, `stamps` e `footer`. `level`: o nome da categoria.
 */
export function PassportCard({ level, numbers, holder = null, stamps = null, footer = null, active = false }) {
  const tier = XP_TIERS.find((t) => t.name === level);
  const pill = tier && <span style={{ ...ui(11, BRAND_LIME, 700), background: PALETTE_GREEN[800], borderRadius: 999, padding: "4px 10px", whiteSpace: "nowrap" }}>Nível {tier.level} · {tier.name}</span>;
  return (
    <section aria-label="Passaporte de Estádios" className="site-dark" style={{ boxSizing: "border-box", width: "100%", background: BRAND_DARK, borderRadius: 16, padding: "18px 18px 16px", display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", flexWrap: holder ? "nowrap" : "wrap", alignItems: "center", justifyContent: "space-between", gap: "8px 12px" }}>
        <div>
          <p style={mono(BRAND_LIME)}>Passaporte de Estádios</p>
          <p style={ui(12, PALETTE_GREEN[200])}>Documento do torcedor</p>
        </div>
        {holder ? <span aria-hidden="true" style={{ width: 38, height: 38, borderRadius: 19, background: BRAND_LIME, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Icon name="stadium" size={22} color={BRAND_DARK} /></span> : pill}
      </div>
      {holder && (
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "10px 12px" }}>
          {holder.avatar}
          <div style={{ flex: "1 1 110px", minWidth: 0 }}>
            <p style={{ ...ui(16, "#fff", 600), overflowWrap: "anywhere" }}>{holder.name || "—"}</p>
            <p style={ui(12, PALETTE_GREEN[200])}>Titular</p>
          </div>
          {pill}
        </div>
      )}
      <dl style={{ margin: 0, display: "flex", justifyContent: holder ? "flex-start" : "space-between", gap: holder ? 36 : 12, maxWidth: 420 }}>
        {numbers.map(([value, label]) => (
          <div key={label} style={{ display: "flex", flexDirection: "column-reverse", minWidth: 0 }}>
            <dt style={ui(12, PALETTE_GREEN[200])}>{label}</dt>
            <dd style={teko(44, "#fff")}>{value == null ? "—" : num(value)}</dd>
          </div>
        ))}
      </dl>
      {stamps != null && <Stamps count={stamps} />}
      {footer && (
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <p style={mono(PALETTE_GREEN[200])}>{footer}</p>
          {active && <span style={{ ...mono(BRAND_DARK), background: BRAND_LIME, borderRadius: 999, padding: "3px 8px" }}>Ativo</span>}
        </div>
      )}
    </section>
  );
}
