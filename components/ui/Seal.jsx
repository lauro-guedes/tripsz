import { BG_ALT, BODY, BORDER, BRAND_DARK, BRAND_LIME, FONT_MONO, GOLD_SEAL, MUTED } from "../../lib/tokens";

const EDGE = "M80 0L88.4197 5.27284L97.8017 2.00577L104.837 9.01997L114.711 7.92249L120.009 16.3263L129.879 17.4535L133.174 26.8256L142.547 30.1208L143.674 39.9912L152.078 45.2893L150.98 55.163L157.994 62.1983L154.727 71.5803L160 80L154.727 88.4197L157.994 97.8017L150.98 104.837L152.078 114.711L143.674 120.009L142.547 129.879L133.174 133.174L129.879 142.547L120.009 143.674L114.711 152.078L104.837 150.98L97.8017 157.994L88.4197 154.727L80 160L71.5803 154.727L62.1983 157.994L55.163 150.98L45.2893 152.078L39.9912 143.674L30.1208 142.547L26.8256 133.174L17.4535 129.879L16.3263 120.009L7.92249 114.711L9.01997 104.837L2.00577 97.8017L5.27284 88.4197L0 80L5.27284 71.5803L2.00577 62.1983L9.01997 55.163L7.92249 45.2893L16.3263 39.9912L17.4535 30.1208L26.8256 26.8256L30.1208 17.4535L39.9912 16.3263L45.2893 7.92249L55.163 9.01997L62.1983 2.00577L71.5803 5.27284L80 0Z";
const STADIUM = "M14.5 8.7L2.9 14.5V2.9L14.5 8.7ZM46.4 2.9V14.5L58 8.7L46.4 2.9ZM26.1 0V11.6L37.7 5.8L26.1 0ZM31.9 46.4H26.1V58C11.455 57.565 0 53.824 0 49.3V23.2C0 18.386 12.992 14.5 29 14.5C45.008 14.5 58 18.386 58 23.2V49.3C58 53.824 46.545 57.565 31.9 58V46.4ZM8.7 23.316C12.702 24.737 19.633 26.1 29 26.1C38.367 26.1 45.298 24.737 49.3 23.316C49.3 22.794 41.238 20.3 29 20.3C16.762 20.3 8.7 22.794 8.7 23.316ZM52.2 28.42C46.922 30.537 38.483 31.9 29 31.9C19.517 31.9 11.078 30.537 5.8 28.42V48.082C7.569 49.271 12.644 51.011 20.3 51.794V40.6H37.7V51.794C45.356 51.011 50.431 49.271 52.2 48.082V28.42Z";
const LOCK = ["M12.0833 26.5833H45.9167C48.586 26.5833 50.75 28.7473 50.75 31.4167V48.3333C50.75 51.0027 48.586 53.1667 45.9167 53.1667H12.0833C9.41396 53.1667 7.25 51.0027 7.25 48.3333V31.4167C7.25 28.7473 9.41396 26.5833 12.0833 26.5833Z", "M16.9167 26.5833V16.9167C16.9167 13.712 18.1897 10.6385 20.4558 8.37246C22.7219 6.1064 25.7953 4.83333 29 4.83333C32.2047 4.83333 35.2781 6.1064 37.5442 8.37246C39.8103 10.6385 41.0833 13.712 41.0833 16.9167V26.5833"];

const TONES = {
  gold: { edge: GOLD_SEAL, line: BRAND_DARK, core: BRAND_DARK, inner: GOLD_SEAL, text: BRAND_DARK },
  green: { edge: BRAND_LIME, line: BRAND_DARK, core: BRAND_DARK, inner: BRAND_LIME, text: BRAND_DARK },
  locked: { edge: BORDER, line: MUTED, core: BG_ALT, inner: BORDER, text: BODY },
};

/**
 * Selo (medalha) de conquista, nível ou boas-vindas. `size` é a largura; a altura sai proporcional.
 * Não coloque dentro de um pai com `overflow: hidden` se ele for inclinado ou sair da caixa.
 */
export function Seal({ tone = "gold", label = "", size = 160, style }) {
  const c = TONES[tone] || TONES.gold;
  const text = String(label).toUpperCase();
  const band = Math.min(160, Math.max(96, text.length * 6.6 + 30));
  return (
    <svg role="img" aria-label={`Selo${label ? `: ${label}` : ""}${tone === "locked" ? " (bloqueado)" : ""}`} width={size} height={(size * 179) / 160} viewBox="0 0 160 179" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: "block", flexShrink: 0, overflow: "visible", ...style }}>
      <path d={EDGE} fill={c.edge} />
      <circle cx="80" cy="80" r="67.8" stroke={c.line} strokeWidth="2" strokeDasharray={tone === "locked" ? "6 5" : undefined} />
      <circle cx="80" cy="80" r="60.8" fill={c.core} />
      <circle cx="80" cy="80" r="52.05" stroke={c.inner} strokeWidth="1.5" />
      <g transform="translate(51 51)">
        {tone === "locked" ? LOCK.map((d) => <path key={d} d={d} stroke={MUTED} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />) : <path d={STADIUM} fill={c.inner} />}
      </g>
      {text && (
        <>
          <rect x={80 - band / 2 + 1} y="134.7" width={band - 2} height="25" rx="3" fill={c.edge} stroke={c.line} strokeWidth="2" />
          <text x="80" y="147.4" dominantBaseline="central" textAnchor="middle" fontFamily={FONT_MONO} fontWeight="700" fontSize="11" fill={c.text}>{text}</text>
        </>
      )}
    </svg>
  );
}
