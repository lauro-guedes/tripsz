"use client";
import { useEffect, useState } from "react";
import { XP_TIERS, computeTier } from "../../lib/fanLevels";
import { supabaseBrowser } from "../../lib/supabase";
import { totalXp } from "../../lib/xpRules";

/** Os meus jogos registrados e o que sai deles: { games, xp, tier, next }. `games` nulo = carregando (ou `enabled` falso); `error` = não deu pra ler. */
export function useMyPassport(enabled = true) {
  const [state, setState] = useState({ games: null, xp: 0, tier: null, next: null, error: false });
  useEffect(() => {
    if (!enabled) return undefined;
    let alive = true;
    (async () => {
      try {
        const supabase = supabaseBrowser();
        const { data: s } = await supabase.auth.getSession();
        const id = s?.session?.user?.id;
        if (!id) return;
        const { data, error } = await supabase.from("attended_games").select("*").eq("user_id", id).order("match_date", { ascending: false });
        if (error) throw error;
        const games = data || [];
        const xp = totalXp(games);
        const tier = computeTier(xp);
        if (alive) setState({ games, xp, tier, next: XP_TIERS.find((t) => t.level === tier.level + 1) || null, error: false });
      } catch {
        if (alive) setState((prev) => ({ ...prev, error: true }));
      }
    })();
    return () => { alive = false; };
  }, [enabled]);
  return state;
}

export const num = (n) => Number(n || 0).toLocaleString("pt-BR");

/** Quanto falta pra próxima categoria, em % da barra (última categoria: cheia). */
export const xpPct = (xp, next) => (next ? Math.min(100, Math.round((xp / next.min) * 100)) : 100);
