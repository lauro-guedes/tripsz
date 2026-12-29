"use client";
import { buildMonthGrid, shiftMonth, todayInSaoPaulo } from "../../lib/calendarUtils";
import { useMemo, useState } from "react";
import { useSavedGames } from "./useSavedGames";

/** O mês aberto no calendário e os jogos guardados nele. */
export function useMonth({ onLogout }) {
  const [view, setView] = useState(() => {
    const [y, m] = todayInSaoPaulo().split("-").map(Number);
    return { year: y, month: m - 1 };
  });
  const saved = useSavedGames({
    onLogout,
    // Se o mês atual está vazio mas existe um jogo futuro, já abre no mês dele.
    onLoaded: (list) => {
      const today = todayInSaoPaulo();
      const [ty, tm] = today.split("-").map(Number);
      const hasThisMonth = list.some((g) => g.parts.year === ty && g.parts.month === tm - 1);
      const nextGame = list.find((g) => g.parts.dateKey >= today);
      if (!hasThisMonth && nextGame) setView({ year: nextGame.parts.year, month: nextGame.parts.month });
    },
  });
  const { games } = saved;
  const daysWithGames = useMemo(() => new Set((games || []).map((g) => g.parts.dateKey)), [games]);
  const monthGames = useMemo(() => (games || []).filter((g) => g.parts.year === view.year && g.parts.month === view.month), [games, view]);
  const grid = useMemo(() => buildMonthGrid(view.year, view.month), [view]);
  const goMonth = (delta) => setView((v) => shiftMonth(v.year, v.month, delta));
  return { ...saved, view, goMonth, grid, daysWithGames, monthGames };
}
