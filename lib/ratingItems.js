/** Os cinco itens da avaliação de estádio, na ordem da tela: [coluna no banco, nome mostrado]. */
export const RATING_ITEMS = [
  ["location", "Localização"],
  ["comfort", "Conforto"],
  ["pitch_view", "Visão do gramado"],
  ["value", "Custo-benefício"],
  ["atmosphere", "Clima"],
];

/** Notas limpas: 1 a 5, ou null (sem nota; 0 também vira null). Devolve null se alguma nota for inválida. */
export function cleanScores(input) {
  const src = input && typeof input === "object" ? input : {};
  const out = {};
  for (const [key] of RATING_ITEMS) {
    const v = src[key];
    if (v == null || v === 0) out[key] = null;
    else if (Number.isInteger(v) && v >= 1 && v <= 5) out[key] = v;
    else return null;
  }
  return out;
}

export const hasScore = (scores) => RATING_ITEMS.some(([key]) => !!(scores && scores[key]));
