const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/** "2025-03-12" -> "12 mar 2025" (sem passar por Date, para não trocar o dia pelo fuso). */
export function stampDate(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value || ""));
  return m && MONTHS[m[2] - 1] ? `${m[3]} ${MONTHS[m[2] - 1]} ${m[1]}` : null;
}

/** Mural do Passaporte: um carimbo por estádio, com a data do primeiro jogo nele; do mais recente para o mais antigo. */
export function stampsFromGames(games) {
  const first = new Map();
  for (const g of games || []) {
    if (!g.stadium) continue;
    const date = g.match_date ? String(g.match_date).slice(0, 10) : null;
    if (!first.has(g.stadium) || (date && (!first.get(g.stadium) || date < first.get(g.stadium)))) first.set(g.stadium, date);
  }
  return [...first.entries()].map(([stadium, date]) => ({ stadium, date })).sort((a, b) => (b.date || "").localeCompare(a.date || "") || a.stadium.localeCompare(b.stadium, "pt-BR"));
}
