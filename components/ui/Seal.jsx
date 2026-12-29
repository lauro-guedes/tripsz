import { BAND, EDGE, ICON_BOX, LINES, STADIUM, TONES, bandFont } from "../../lib/sealShapes";
import { FONT_MONO } from "../../lib/tokens";
import { strokePx } from "./stroke";

/**
 * Selo (medalha) de conquista, nível ou boas-vindas. `size` é a largura; a altura sai proporcional.
 * `icon` mostra a categoria: "stadium", "trophy" (campeonato) ou "globe" (país e continente). Sem ele, o bloqueado usa o cadeado.
 * O texto da faixa nunca é cortado: quando não cabe, a letra diminui.
 * Não coloque dentro de um pai com `overflow: hidden` se ele for inclinado ou sair da caixa.
 */
export function Seal({ tone = "gold", label = "", icon, size = 160, style }) {
  const c = TONES[tone] || TONES.gold;
  const text = String(label).toUpperCase();
  const fontSize = bandFont(text);
  const lines = LINES[icon || (tone === "locked" ? "lock" : "stadium")];
  const stroke = strokePx((ICON_BOX * size) / 160) * (160 / size); // o traço é medido na tela, não no desenho
  return (
    <svg role="img" aria-label={`Selo${label ? `: ${label}` : ""}${tone === "locked" ? " (bloqueado)" : ""}`} width={size} height={(size * 179) / 160} viewBox="0 0 160 179" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: "block", flexShrink: 0, overflow: "visible", ...style }}>
      <path d={EDGE} fill={c.edge} />
      <circle cx="80" cy="80" r="67.8" stroke={c.line} strokeWidth="2" strokeDasharray={tone === "locked" ? "6 5" : undefined} />
      <circle cx="80" cy="80" r="60.8" fill={c.core} />
      <circle cx="80" cy="80" r="52.05" stroke={c.inner} strokeWidth="1.5" />
      <g transform="translate(51 51)">
        {lines ? lines.map((d) => <path key={d} d={d} stroke={c.icon} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" />) : <path d={STADIUM} fill={c.icon} />}
      </g>
      {text && (
        <>
          <rect x={80 - BAND / 2 + 1} y="134.7" width={BAND - 2} height="25" rx="3" fill={c.edge} stroke={c.line} strokeWidth="2" />
          <text x="80" y="147.4" dominantBaseline="central" textAnchor="middle" fontFamily={FONT_MONO} fontWeight="700" fontSize={fontSize} fill={c.text}>{text}</text>
        </>
      )}
    </svg>
  );
}
