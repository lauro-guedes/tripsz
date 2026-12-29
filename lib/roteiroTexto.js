/** Textos curtos de um roteiro (título, período, contagens). Datas no formato "AAAA-MM-DD". */
const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

const parts = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
  return m ? { y: m[1], m: MONTHS[Number(m[2]) - 1], d: m[3] } : null;
};

export const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/** ["Itália", "Espanha", "França"] -> "Itália, Espanha e França" */
export const joinNames = (list) => (list.length < 2 ? list.join("") : `${list.slice(0, -1).join(", ")} e ${list.at(-1)}`);

/** "12–20 mar 2027", "28 fev – 03 mar 2027" ou "28 dez 2026 – 04 jan 2027" */
export function dateRange(start, end) {
  const a = parts(start);
  const b = parts(end);
  if (!a || !b) return a || b ? `${(a || b).d} ${(a || b).m} ${(a || b).y}` : "";
  if (a.y !== b.y) return `${a.d} ${a.m} ${a.y} – ${b.d} ${b.m} ${b.y}`;
  if (a.m !== b.m) return `${a.d} ${a.m} – ${b.d} ${b.m} ${b.y}`;
  return a.d === b.d ? `${a.d} ${a.m} ${a.y}` : `${a.d}–${b.d} ${a.m} ${a.y}`;
}

/** Duração entre a ida e a volta, em dias (0 = datas não escolhidas). */
export function tripDays(start, end) {
  if (!parts(start) || !parts(end)) return 0;
  return Math.max(1, Math.round((Date.parse(end.slice(0, 10)) - Date.parse(start.slice(0, 10))) / 86400000));
}

/** "Itália em 8 dias" */
export function tripTitle(countries, start, end) {
  const days = tripDays(start, end);
  const where = joinNames(countries || []) || "Roteiro sem destino";
  return days ? `${where} em ${count(days, "dia", "dias")}` : where;
}

/** Orçamento com "R$" (a pessoa pode ter digitado só o número). */
export function budgetLabel(value) {
  const v = String(value || "").trim();
  return !v || /^R\$/i.test(v) ? v : `R$ ${v}`;
}

export const travelersLabel = (adults, kids) => (adults == null && kids == null ? "" : count((adults || 0) + (kids || 0), "viajante", "viajantes"));
