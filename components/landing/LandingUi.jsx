"use client";
import { Check } from "lucide-react";
import { BRAND_DARK, BRAND_LIME, FONT_DISPLAY, FONT_MONO, FONT_TITLE, GREEN, STAMP_RED } from "../../lib/tokens";

export const PHOTO_STADIUM = "/foto-estadio.jpg";
export const PHOTO_ANFIELD = "/foto-anfield.jpg";
export const PHOTO_WEMBLEY = "/foto-wembley.jpg";
export const PHOTO_MARACANA = "/foto-maracana.jpg";
export const ON_DARK = "rgba(255,255,255,0.82)";

export const ui = (size, color, weight = 400, lineHeight = 1.5) => ({ fontFamily: FONT_DISPLAY, fontWeight: weight, fontSize: size, lineHeight, color, margin: 0 });
export const teko = (size, color) => ({ fontFamily: FONT_TITLE, fontWeight: 700, fontSize: size, lineHeight: 0.88, letterSpacing: "0.005em", color, margin: 0 });
export const mono = (size, color, spacing = "0.08em") => ({ fontFamily: FONT_MONO, fontWeight: 700, fontSize: size, lineHeight: 1.3, letterSpacing: spacing, textTransform: "uppercase", color, margin: 0 });

const SIDE = { mobile: 24, tablet: 40, desktop: 80 };

/** Faixa de página inteira com o conteúdo centralizado em até 1120 px. */
export function Section({ id, bp, background, dark, padTop, padBottom, gap, art, children }) {
  const pad = bp === "mobile" ? 56 : bp === "tablet" ? 80 : 120;
  return (
    <section id={id} className={dark ? "site-dark" : undefined} style={{ position: "relative", background: dark ? BRAND_DARK : background, padding: `${padTop ?? pad}px ${SIDE[bp]}px ${padBottom ?? pad}px`, overflow: "clip" }}>
      {art}
      <div style={{ position: "relative", maxWidth: 1120, margin: "0 auto", display: "flex", flexDirection: "column", gap: gap ?? (bp === "mobile" ? 32 : 56) }}>{children}</div>
    </section>
  );
}

/** Rótulo pequeno + título em Teko com o final em destaque + apoio. */
export function Heading({ bp, tag, title, accent, sub, dark, center, size = 84, phoneSize = "clamp(44px, 14vw, 56px)", lineHeight = 0.88, maxWidth = 900 }) {
  const mobile = bp === "mobile";
  const lime = dark ? BRAND_LIME : GREEN;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: center && !mobile ? "center" : "flex-start", textAlign: center && !mobile ? "center" : "left", alignSelf: center && !mobile ? "center" : undefined, maxWidth }}>
      <p style={mono(mobile ? 11 : 12, lime)}>{tag}</p>
      <h2 style={{ ...teko(mobile ? phoneSize : bp === "tablet" ? Math.round(size * 0.76) : size, dark ? "#fff" : BRAND_DARK), lineHeight, textTransform: "uppercase", paddingTop: 4 }}>{title} <span style={{ color: lime }}>{accent}</span></h2>
      {sub && <p style={{ ...ui(mobile ? 16 : 19, dark ? ON_DARK : "#55647a"), maxWidth: 640 }}>{sub}</p>}
    </div>
  );
}

const CTA = {
  lime: { background: BRAND_LIME, color: BRAND_DARK, border: "none" },
  dark: { background: BRAND_DARK, color: "#fff", border: "none" },
  outline: { background: "transparent", color: BRAND_DARK, border: `2px solid ${BRAND_DARK}` },
  outlineLight: { background: "transparent", color: "#fff", border: "2px solid rgba(255,255,255,0.45)" },
};

export function Cta({ look = "lime", full, onClick, children }) {
  return <button type="button" onClick={onClick} style={{ ...ui(17, undefined, 700, 1.2), minHeight: 58, padding: "0 30px", borderRadius: 16, boxSizing: "border-box", width: full ? "100%" : undefined, cursor: "pointer", ...CTA[look] }}>{children}</button>;
}

export function CheckList({ items, dark, solid, size = 16 }) {
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 14 }}>
      {items.map((label) => (
        <li key={label} style={{ ...ui(size, dark ? "#fff" : BRAND_DARK, 500, 1.35), display: "flex", gap: 12, alignItems: "center" }}>
          <span aria-hidden="true" style={{ width: 24, height: 24, borderRadius: 12, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: solid ? GREEN : BRAND_LIME }}><Check size={14} strokeWidth={3} color={solid ? "#fff" : BRAND_DARK} /></span>
          {label}
        </li>
      ))}
    </ul>
  );
}

export function XpPill({ size = 14, children }) {
  return <span style={{ ...ui(size, BRAND_DARK, 700, 1.25), background: BRAND_LIME, borderRadius: 999, padding: "6px 12px", whiteSpace: "nowrap" }}>{children}</span>;
}

/** Círculos finos do fundo das seções escuras. */
export function Ring({ size, left, top, opacity = 0.16 }) {
  return <span aria-hidden="true" style={{ position: "absolute", width: size, height: size, left, top, borderRadius: "50%", border: `2px solid ${BRAND_LIME}`, boxSizing: "border-box", opacity, pointerEvents: "none" }} />;
}

export const STAR = "M10 0L12.35 6.91L19.51 6.91L13.72 11.18L15.88 18.09L10 13.86L4.12 18.09L6.28 11.18L0.49 6.91L7.65 6.91Z";

/** Carimbo redondo, decorativo. */
export function RoundStamp({ name, place, date, color = STAMP_RED, size = 180, style }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 180 180" fill="none" style={{ display: "block", flexShrink: 0, ...style }}>
      <circle cx="90" cy="90" r="84.5" stroke={color} strokeWidth="5" />
      <circle cx="90" cy="90" r="74" stroke={color} strokeWidth="2" />
      <path transform="translate(80 22)" d={STAR} fill={color} />
      <path transform="translate(80 139)" d={STAR} fill={color} />
      <g fill={color} textAnchor="middle">
        <text x="90" y="85" fontFamily={FONT_DISPLAY} fontWeight="800" fontSize={name.length > 7 ? 22 : 26}>{name}</text>
        <rect x="40" y="92" width="100" height="3" />
        <text x="90" y="108" fontFamily={FONT_MONO} fontWeight="700" fontSize="9">{place}</text>
        <text x="90" y="123" fontFamily={FONT_MONO} fontWeight="700" fontSize="11">{date}</text>
      </g>
    </svg>
  );
}
