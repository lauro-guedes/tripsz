"use client";
import { Lock } from "lucide-react";
import { DEMO_PASSPORT, DEMO_STAMPS, DEMO_TOTALS } from "../../lib/landingContent";
import { BRAND_DARK, BRAND_LIME, FONT_DISPLAY, FONT_MONO, GREEN, MUTED, PALETTE_GREEN, TEXT } from "../../lib/tokens";
import { Icon } from "../ui/Icon";
import { Seal } from "../ui/Seal";
import { Stamp } from "../ui/Stamp";

const u = (n) => `calc(${n} * var(--u))`; // tudo na colagem é múltiplo de --u, para encolher por igual
const mono = (size, color) => ({ fontFamily: FONT_MONO, fontWeight: 700, fontSize: u(size), color, textTransform: "uppercase", margin: 0, whiteSpace: "nowrap" });
const inter = (size, color, weight = 400) => ({ fontFamily: FONT_DISPLAY, fontWeight: weight, fontSize: u(size), lineHeight: 1.2, color, margin: 0, whiteSpace: "nowrap" });
const circle = (size, extra) => ({ width: u(size), height: u(size), borderRadius: "50%", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, ...extra });
// O ícone acompanha --u por meio do svg em 100%.
const fit = (size) => ({ width: u(size), height: u(size), display: "block" });

function StadiumMark({ size, color }) {
  return <span className="vda-fit" style={fit(size)}><Icon name="stadium" size={24} color={color} style={{ width: "100%", height: "100%" }} /></span>;
}

function DemoPassport({ style }) {
  const d = DEMO_PASSPORT;
  return (
    <div style={{ position: "absolute", width: u(358), height: u(262), boxSizing: "border-box", borderRadius: u(16), background: BRAND_DARK, padding: `${u(18)} ${u(18)} ${u(14)}`, display: "flex", flexDirection: "column", justifyContent: "space-between", ...style }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <p style={mono(11, BRAND_LIME)}>Passaporte de Estádios</p>
          <p style={inter(12, PALETTE_GREEN[200])}>Documento oficial do torcedor</p>
        </div>
        <div style={circle(38, { background: BRAND_LIME })}><StadiumMark size={22} color={BRAND_DARK} /></div>
      </div>
      <div style={{ display: "flex", gap: u(12), alignItems: "center" }}>
        <div style={circle(44, { background: GREEN })}><span style={inter(16, "#fff", 800)}>{d.initials}</span></div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={inter(16, "#fff", 600)}>{d.name}</p>
          <p style={inter(12, PALETTE_GREEN[200])}>@{d.username}</p>
        </div>
        <span style={{ ...inter(11, BRAND_LIME, 700), background: PALETTE_GREEN[800], borderRadius: 999, padding: `${u(4)} ${u(10)}` }}>{d.level}</span>
      </div>
      <div style={{ display: "flex", gap: u(28) }}>
        {d.numbers.map(([n, label]) => <div key={label}><p style={inter(20, "#fff", 700)}>{n}</p><p style={inter(12, PALETTE_GREEN[200])}>{label}</p></div>)}
      </div>
      <div style={{ display: "flex", gap: u(10) }}>
        {[0, 1, 2, 3, 4, 5].map((i) => i < 3
          ? <div key={i} style={circle(38, { background: PALETTE_GREEN[800], border: `${u(1.5)} solid ${BRAND_LIME}` })}><StadiumMark size={18} color={BRAND_LIME} /></div>
          : <div key={i} style={circle(38, { border: `${u(1.5)} dashed ${BRAND_LIME}`, opacity: 0.45 })}><Lock color={BRAND_LIME} style={fit(18)} /></div>)}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <p style={mono(11, PALETTE_GREEN[200])}>{d.footer}</p>
        <span style={{ ...mono(11, BRAND_DARK), background: BRAND_LIME, borderRadius: 999, padding: `${u(3)} ${u(8)}` }}>Ativo</span>
      </div>
    </div>
  );
}

/** Colagem do passaporte (decorativa, com dados fictícios): cartão de trás, passaporte, selo e pílula. */
export function PassportCollage({ bp }) {
  const mobile = bp === "mobile";
  const unit = mobile ? "min(1px, calc((100vw - 32px) / 358))" : bp === "tablet" ? "1.25px" : "min(1.25px, calc((100vw - 160px) / 1024))";
  const p = mobile
    ? { h: 345, back: [112, 31, 250, 260], card: [0, 60], seal: [272, 8, 88], pill: [150, 300, 0, 12] }
    : { h: 448, back: [158, 42, 288, 336], card: [6, 92], seal: [330, 5, 115], pill: [286, 400, 3, 12] };
  return (
    <div role="img" aria-label="Exemplo de Passaporte de Estádios, com nível, números, carimbos e selo dourado" style={{ "--u": unit, position: "relative", width: u(mobile ? 358 : 448), height: u(p.h), flexShrink: 0 }}>
      <style>{".vda-fit svg { width: 100%; height: 100%; }"}</style>
      <div aria-hidden="true">
        <div style={{ position: "absolute", left: u(p.back[0]), top: u(p.back[1]), width: u(p.back[2]), height: u(p.back[3]), borderRadius: u(20), background: PALETTE_GREEN[400], transform: "rotate(-8deg)" }} />
        <DemoPassport style={{ left: u(p.card[0]), top: u(p.card[1]), transform: "rotate(4deg)" }} />
        <Seal tone="gold" label="Nível ouro" size={160} style={{ position: "absolute", left: u(p.seal[0]), top: u(p.seal[1]), width: u(p.seal[2]), height: "auto", transform: "rotate(-10deg)" }} />
        <div style={{ position: "absolute", left: u(p.pill[0]), top: u(p.pill[1]), background: PALETTE_GREEN[400], borderRadius: 999, padding: `${u(8)} ${u(14)} ${u(8)} ${u(12)}`, display: "flex", gap: u(6), alignItems: "center", transform: `rotate(${p.pill[2]}deg)` }}>
          <StadiumMark size={16} color={BRAND_DARK} />
          <span style={inter(p.pill[3], BRAND_DARK, 700)}>Estádio novo! +100 XP</span>
        </div>
      </div>
    </div>
  );
}

export function StampMural({ bp }) {
  const mobile = bp === "mobile";
  return (
    <div style={{ flex: 1, minWidth: 0, width: "100%", display: "flex", flexDirection: "column", gap: 20 }}>
      <p style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, color: GREEN, textTransform: "uppercase", margin: 0 }}>Seu mural de carimbos</p>
      {!mobile && <h3 style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 28, lineHeight: "34px", color: TEXT, margin: 0 }}>Cada estádio visitado vira um carimbo para guardar e mostrar.</h3>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: mobile ? 8 : 12 }}>
        {DEMO_STAMPS.map((s) => <Stamp key={s.name} name={mobile ? s.short : s.name} date={s.date} state={s.date ? "visited" : "open"} card={!mobile} compact={mobile} />)}
      </div>
      <div style={{ display: "flex", gap: mobile ? 28 : 24, flexWrap: "wrap" }}>
        {DEMO_TOTALS.map(([n, label]) => (
          <div key={label}>
            <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 32, lineHeight: 1.2, color: GREEN, margin: 0 }}>{n}</p>
            <p style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, color: MUTED, textTransform: "uppercase", margin: 0 }}>{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
