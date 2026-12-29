"use client";
import { XP_TIERS } from "../../lib/fanLevels";
import { LEVEL_LINES } from "../../lib/landingContent";
import { BRAND_DARK, STAR_GOLD } from "../../lib/tokens";
import { LEVEL_LOOK, LevelIcon } from "../passaporte/LevelIcon";
import { Heading, STAR, Section, mono, teko, ui } from "./LandingUi";

function Stars({ level, dark }) {
  return (
    <svg aria-hidden="true" width="102" height="18" viewBox="0 0 102 18" style={{ display: "block", maxWidth: "100%" }}>
      {[0, 1, 2, 3, 4].map((i) => <path key={i} transform={`translate(${i * 21} 0) scale(0.9)`} d={STAR} fill={i < level ? STAR_GOLD : dark ? "rgba(255,255,255,0.35)" : "#c9d0c6"} />)}
    </svg>
  );
}

function LevelCard({ tier, line, look, row }) {
  const ink = look.dark ? "#fff" : BRAND_DARK;
  const badge = <LevelIcon look={look} size={row ? 52 : 48} />;
  const text = (
    <>
      <p style={mono(11, look.tag)}>Nível {tier.level}</p>
      <h3 style={{ ...teko(row ? 30 : "clamp(21px, 1.85vw, 26px)", ink), textTransform: "uppercase", paddingTop: 2 }}>{tier.name}</h3>
      <span style={{ ...mono(12, "#fff", 0), background: look.dark ? "rgba(6,36,27,0.45)" : BRAND_DARK, borderRadius: 999, padding: "4px 10px" }}>{tier.min.toLocaleString("pt-BR")} XP</span>
      <p style={ui(15, look.dark ? "#fff" : "#2c5446", 400, 1.45)}>{line}</p>
    </>
  );
  return (
    <li style={{ boxSizing: "border-box", minWidth: 0, background: look.bg, border: `2px solid ${look.border || look.bg}`, borderRadius: 24, padding: row ? 18 : "22px 16px 24px", display: "flex", flexDirection: row ? "row" : "column", gap: row ? 16 : 14, alignItems: "flex-start" }}>
      {row ? <>{badge}<div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 7, alignItems: "flex-start" }}>{text}</div></> : (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 6, width: "100%", marginBottom: -20 }}><Stars level={tier.level} dark={look.dark} />{badge}</div>
          {text}
        </>
      )}
    </li>
  );
}

export function LevelsSection({ bp }) {
  const row = bp !== "desktop";
  return (
    <Section id="niveis" bp={bp} background="#fff">
      <Heading bp={bp} tag="Quem é você?" title="Quem é você na" accent="arquibancada?" phoneSize="clamp(38px, 12.6vw, 54px)" sub="Cada jogo, estádio e país vale XP. Suba de nível e ganhe um título para chamar de seu." />
      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: row ? "minmax(0, 1fr)" : "repeat(5, minmax(0, 1fr))", gap: 12 }}>
        {XP_TIERS.map((tier, i) => <LevelCard key={tier.level} tier={tier} line={LEVEL_LINES[i]} look={LEVEL_LOOK[i]} row={row} />)}
      </ol>
    </Section>
  );
}
