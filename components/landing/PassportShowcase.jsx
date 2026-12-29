"use client";
import { Lock, Trophy } from "lucide-react";
import { DEMO_PASSPORT, DEMO_STAMPS, PASSPORT_POINTS } from "../../lib/landingContent";
import { BRAND_DARK, BRAND_LIME, GREEN, MUTED, SAGE, SAGE_BORDER, SAGE_LINE } from "../../lib/tokens";
import { Icon, iconStroke } from "../ui/Icon";
import { CheckList, Cta, Heading, Section, mono, teko, ui } from "./LandingUi";

function DemoPassport({ mobile }) {
  const d = DEMO_PASSPORT;
  const level = <span style={{ ...mono(11, BRAND_LIME, "0.06em"), border: `1px solid ${BRAND_LIME}`, background: "rgba(83,231,80,0.14)", borderRadius: 999, padding: "8px 13px", whiteSpace: "nowrap" }}>{d.level}</span>;
  return (
    <div style={{ background: BRAND_DARK, borderRadius: 24, padding: mobile ? 24 : 36, display: "flex", flexDirection: "column", gap: mobile ? 20 : 24, alignItems: "flex-start" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "4px 12px", width: "100%", paddingBottom: mobile ? 20 : 24, borderBottom: "1px solid rgba(255,255,255,0.15)", boxSizing: "border-box" }}>
        <p style={mono(mobile ? 11 : 12, BRAND_LIME)}>Passaporte de Estádios</p>
        <p style={mono(mobile ? 9 : 10, "rgba(255,255,255,0.7)")}>{mobile ? "Doc. do torcedor" : "Documento do torcedor"}</p>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 16, width: "100%" }}>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <span style={{ ...ui(22, BRAND_DARK, 800, 1), width: 60, height: 60, borderRadius: 32, background: BRAND_LIME, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{d.initials}</span>
          <div>
            <p style={ui(mobile ? 20 : 24, "#fff", 700, 1.25)}>{d.name}</p>
            <p style={ui(14, "rgba(255,255,255,0.7)", 400, 1.3)}>@{d.username}</p>
          </div>
        </div>
        {level}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", width: "100%" }}>
        {d.numbers.map(([n, label]) => <div key={label}><p style={teko(mobile ? 64 : 84, BRAND_LIME)}>{n}</p><p style={mono(mobile ? 10 : 11, "rgba(255,255,255,0.75)")}>{label}</p></div>)}
      </div>
      <span style={{ ...ui(14, BRAND_DARK, 700, 1.2), display: "inline-flex", gap: 8, alignItems: "center", background: BRAND_LIME, borderRadius: 999, padding: "10px 16px" }}><Trophy size={16} color={BRAND_DARK} strokeWidth={iconStroke(16)} />Estádio novo! +100 XP</span>
    </div>
  );
}

function DemoMural({ mobile }) {
  return (
    <div style={{ background: "#fff", border: `1px solid ${SAGE_BORDER}`, borderRadius: 24, padding: mobile ? 20 : 28, display: "flex", flexDirection: "column", gap: mobile ? 16 : 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
        <p style={mono(mobile ? 11 : 12, BRAND_DARK)}>Seu mural de carimbos</p>
        <p style={mono(11, MUTED)}>{DEMO_STAMPS.filter((s) => s.visited).length} de {DEMO_STAMPS.length}</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: mobile ? 8 : 12 }}>
        {DEMO_STAMPS.map((s) => (
          <div key={s.name} style={{ boxSizing: "border-box", minWidth: 0, display: "flex", flexDirection: "column", gap: 8, alignItems: "center", textAlign: "center", borderRadius: 14, padding: mobile ? "12px 2px" : "16px 6px", background: s.visited ? "#eaf6e6" : SAGE, border: `1px ${s.visited ? "solid #eaf6e6" : `dashed ${SAGE_LINE}`}` }}>
            <span style={{ width: mobile ? 38 : 48, height: mobile ? 38 : 48, borderRadius: 24, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", background: s.visited ? "#fff" : "#e6ebe3", border: s.visited ? `2px solid ${GREEN}` : "none" }}>
              {s.visited ? <Icon name="stadium" size={mobile ? 20 : 24} color={BRAND_DARK} /> : <Lock size={mobile ? 18 : 22} color={MUTED} strokeWidth={iconStroke(22)} />}
            </span>
            <p style={{ ...ui(mobile ? 10 : 12, s.visited ? BRAND_DARK : MUTED, 700, 1.2), maxWidth: "100%" }}>{mobile ? s.short || s.name : s.name}</p>
            {!mobile && <p style={mono(9, s.visited ? GREEN : MUTED, "0.06em")}>{s.country}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

export function PassportSection({ bp, onKnow }) {
  const mobile = bp === "mobile";
  const desktop = bp === "desktop";
  const more = <Cta look="dark" full={mobile} onClick={onKnow}>Conhecer o Passaporte</Cta>;
  const note = <p style={mono(10, MUTED)}>Exemplo ilustrativo</p>;
  return (
    <Section id="passaporte" bp={bp} background={SAGE}>
      <div style={{ display: "flex", flexDirection: desktop ? "row" : "column", gap: desktop ? "clamp(40px, 5.5vw, 80px)" : 32, alignItems: desktop ? "flex-start" : "stretch" }}>
        <div style={{ flex: desktop ? "1 1 440px" : undefined, minWidth: 0, display: "flex", flexDirection: "column", gap: 24, alignItems: "flex-start" }}>
          <Heading bp={bp} tag="O Passaporte" title="Seu passaporte de" accent="estádios." size={76} />
          <p style={ui(mobile ? 16 : 17, "#55647a")}>Cada estádio que você visita vira um carimbo. Seu nível, seus jogos e seus países ficam em um documento só, feito para mostrar.</p>
          {!mobile && <><CheckList items={PASSPORT_POINTS} />{more}{note}</>}
        </div>
        <div style={{ flex: desktop ? "1 1 600px" : undefined, minWidth: 0, display: "flex", flexDirection: "column", gap: 20 }}>
          <div role="img" aria-label="Exemplo de Passaporte de Estádios: nível 3, 8 estádios, 12 jogos e 2 países, com 5 de 8 carimbos no mural">
            <div aria-hidden="true" style={{ display: "flex", flexDirection: "column", gap: 20 }}><DemoPassport mobile={mobile} /><DemoMural mobile={mobile} /></div>
          </div>
          {mobile && <>{more}{note}</>}
        </div>
      </div>
    </Section>
  );
}
