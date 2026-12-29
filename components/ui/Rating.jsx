"use client";
import { useId } from "react";
import { FONT_DISPLAY, GOLD, GOLD_SEAL, GREEN_DARK, SLATE } from "../../lib/tokens";

const STARS = [1, 2, 3, 4, 5];
const PATH = "M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z";

const CSS = `
.vda-rating { display: inline-flex; border: 0; margin: 0; padding: 0; min-width: 0; }
.vda-rating label { position: relative; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; cursor: pointer; border-radius: 8px; }
.vda-rating input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.vda-rating label:focus-within:has(:focus-visible) { outline: 2px solid ${GREEN_DARK}; outline-offset: -2px; }
`;

const stars = (n) => `${n} ${n === 1 ? "estrela" : "estrelas"}`;

function Star({ on, size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ display: "block", flexShrink: 0, overflow: "visible" }}>
      <path d={PATH} fill={on ? GOLD_SEAL : "none"} stroke={on ? GOLD : SLATE} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Nota de 0 a 5 estrelas; 0 quer dizer "sem nota", nunca "nota zero".
 * Com `onChange` vira campo: cada estrela tem 44 px de toque, as setas do teclado mudam a nota
 * e escolher de novo a mesma estrela (ou Backspace) apaga. `label` diz o que está sendo avaliado.
 */
export function Rating({ value = 0, onChange, label = "Nota", size = 24, disabled = false }) {
  const name = useId();
  const current = Math.min(5, Math.max(0, Math.round(Number(value) || 0)));
  if (!onChange) {
    return (
      <span role="img" aria-label={`${label}: ${current ? `${current} de 5 estrelas` : "sem nota"}`} style={{ display: "inline-flex", gap: 4 }}>
        {STARS.map((n) => <Star key={n} on={n <= current} size={size} />)}
      </span>
    );
  }
  // O navegador não avisa quando se aperta espaço numa opção já marcada: sem isto, o teclado não apagaria a nota.
  const onKeyDown = (e) => {
    if (!current || !(e.key === "Backspace" || e.key === "Delete" || (e.key === " " && Number(e.target.value) === current))) return;
    e.preventDefault();
    onChange(0);
  };
  return (
    <fieldset className="vda-rating" onKeyDown={onKeyDown} disabled={disabled} style={{ fontFamily: FONT_DISPLAY, opacity: disabled ? 0.6 : 1 }} aria-label={label}>
      <style>{CSS}</style>
      {STARS.map((n) => (
        <label key={n}>
          <input
            type="radio"
            name={name}
            value={n}
            checked={current === n}
            aria-label={stars(n)}
            onChange={() => onChange(n)}
            onClick={() => { if (current === n) onChange(0); }}
          />
          <Star on={n <= current} size={size} />
        </label>
      ))}
    </fieldset>
  );
}
