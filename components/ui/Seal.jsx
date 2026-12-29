import { BG_ALT, BODY, BORDER, BRAND_DARK, BRAND_LIME, FONT_MONO, GOLD_SEAL, MUTED } from "../../lib/tokens";
import { strokePx } from "./stroke";

const EDGE = "M80 0L88.4197 5.27284L97.8017 2.00577L104.837 9.01997L114.711 7.92249L120.009 16.3263L129.879 17.4535L133.174 26.8256L142.547 30.1208L143.674 39.9912L152.078 45.2893L150.98 55.163L157.994 62.1983L154.727 71.5803L160 80L154.727 88.4197L157.994 97.8017L150.98 104.837L152.078 114.711L143.674 120.009L142.547 129.879L133.174 133.174L129.879 142.547L120.009 143.674L114.711 152.078L104.837 150.98L97.8017 157.994L88.4197 154.727L80 160L71.5803 154.727L62.1983 157.994L55.163 150.98L45.2893 152.078L39.9912 143.674L30.1208 142.547L26.8256 133.174L17.4535 129.879L16.3263 120.009L7.92249 114.711L9.01997 104.837L2.00577 97.8017L5.27284 88.4197L0 80L5.27284 71.5803L2.00577 62.1983L9.01997 55.163L7.92249 45.2893L16.3263 39.9912L17.4535 30.1208L26.8256 26.8256L30.1208 17.4535L39.9912 16.3263L45.2893 7.92249L55.163 9.01997L62.1983 2.00577L71.5803 5.27284L80 0Z";
const STADIUM = "M14.5 8.7L2.9 14.5V2.9L14.5 8.7ZM46.4 2.9V14.5L58 8.7L46.4 2.9ZM26.1 0V11.6L37.7 5.8L26.1 0ZM31.9 46.4H26.1V58C11.455 57.565 0 53.824 0 49.3V23.2C0 18.386 12.992 14.5 29 14.5C45.008 14.5 58 18.386 58 23.2V49.3C58 53.824 46.545 57.565 31.9 58V46.4ZM8.7 23.316C12.702 24.737 19.633 26.1 29 26.1C38.367 26.1 45.298 24.737 49.3 23.316C49.3 22.794 41.238 20.3 29 20.3C16.762 20.3 8.7 22.794 8.7 23.316ZM52.2 28.42C46.922 30.537 38.483 31.9 29 31.9C19.517 31.9 11.078 30.537 5.8 28.42V48.082C7.569 49.271 12.644 51.011 20.3 51.794V40.6H37.7V51.794C45.356 51.011 50.431 49.271 52.2 48.082V28.42Z";
// Ícones de traço, na mesma caixa de 58 do estádio.
const LINES = {
  lock: ["M12.0833 26.5833H45.9167C48.586 26.5833 50.75 28.7473 50.75 31.4167V48.3333C50.75 51.0027 48.586 53.1667 45.9167 53.1667H12.0833C9.41396 53.1667 7.25 51.0027 7.25 48.3333V31.4167C7.25 28.7473 9.41396 26.5833 12.0833 26.5833Z", "M16.9167 26.5833V16.9167C16.9167 13.712 18.1897 10.6385 20.4558 8.37246C22.7219 6.1064 25.7953 4.83333 29 4.83333C32.2047 4.83333 35.2781 6.1064 37.5442 8.37246C39.8103 10.6385 41.0833 13.712 41.0833 16.9167V26.5833"],
  trophy: ["M14.5 21.75H10.875A6.0417 6.0417 0 014.8333 15.7083V12.0833A2.4167 2.4167 0 017.25 9.6667H14.5", "M43.5 21.75H47.125A6.0417 6.0417 0 0053.1667 15.7083V12.0833A2.4167 2.4167 0 0050.75 9.6667H43.5", "M14.5 9.6667H43.5V24.1667A14.5 14.5 0 0114.5 24.1667V9.6667Z", "M29 38.6667V48.3333M19.3333 53.1667H38.6667"],
  globe: ["M29 53.17C42.3469 53.17 53.1667 42.35 53.1667 29C53.1667 15.65 42.3469 4.83 29 4.83C15.6531 4.83 4.8333 15.65 4.8333 29C4.8333 42.35 15.6531 53.17 29 53.17Z", "M4.8333 29H53.1667", "M29 4.83C35.0448 11.45 38.48 20.04 38.6667 29C38.48 37.96 35.0448 46.55 29 53.17C22.9552 46.55 19.52 37.96 19.3333 29C19.52 20.04 22.9552 11.45 29 4.83Z"],
};
const ICON_BOX = 58;
const BAND = 132;
const FONT_SIZE = 11;
const CHAR = 0.6; // largura de cada letra da JetBrains Mono, em relação ao tamanho da fonte

const TONES = {
  gold: { edge: GOLD_SEAL, line: BRAND_DARK, core: BRAND_DARK, inner: GOLD_SEAL, icon: GOLD_SEAL, text: BRAND_DARK },
  green: { edge: BRAND_LIME, line: BRAND_DARK, core: BRAND_DARK, inner: BRAND_LIME, icon: BRAND_LIME, text: BRAND_DARK },
  locked: { edge: BORDER, line: MUTED, core: BG_ALT, inner: BORDER, icon: MUTED, text: BODY },
};

/**
 * Selo (medalha) de conquista, nível ou boas-vindas. `size` é a largura; a altura sai proporcional.
 * `icon` mostra a categoria: "stadium", "trophy" (campeonato) ou "globe" (país e continente). Sem ele, o bloqueado usa o cadeado.
 * O texto da faixa nunca é cortado: quando não cabe, a letra diminui.
 * Não coloque dentro de um pai com `overflow: hidden` se ele for inclinado ou sair da caixa.
 */
export function Seal({ tone = "gold", label = "", icon, size = 160, style }) {
  const c = TONES[tone] || TONES.gold;
  const text = String(label).toUpperCase();
  const fontSize = Math.min(FONT_SIZE, (BAND - 16) / (text.length * CHAR || 1));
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
