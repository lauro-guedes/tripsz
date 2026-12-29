"use client";
import { kickoffParts } from "../../lib/calendarUtils";
import { supabaseBrowser } from "../../lib/supabase";
import { useEffect, useState } from "react";

/** Os jogos guardados no calendário da pessoa, do mais próximo ao mais distante. `games` nulo = carregando. */
export function useSavedGames({ onLogout, onLoaded }) {
  const [games, setGames] = useState(null);
  const [removingId, setRemovingId] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      const supabase = supabaseBrowser();
      const { data } = await supabase.auth.getUser();
      const u = data.user;
      if (!u) {
        onLogout();
        return;
      }
      const { data: rows, error: loadError } = await supabase
        .from("saved_games")
        .select("*")
        .eq("user_id", u.id)
        .order("kickoff", { ascending: true });
      if (loadError) {
        setError("Não foi possível carregar seu calendário agora.");
        setGames([]);
        return;
      }
      const list = (rows || []).map((g) => ({ ...g, parts: kickoffParts(g.kickoff) }));
      setGames(list);
      if (onLoaded) onLoaded(list);
    })();
  }, []);

  const remove = async (g) => {
    if (removingId) return;
    setRemovingId(g.id);
    setError(null);
    try {
      const supabase = supabaseBrowser();
      const { error: deleteError } = await supabase.from("saved_games").delete().eq("id", g.id);
      if (deleteError) throw deleteError;
      setGames((prev) => prev.filter((x) => x.id !== g.id));
    } catch {
      setError("Não foi possível remover o jogo agora. Tente de novo.");
    } finally {
      setRemovingId(null);
    }
  };

  return { games, error, remove, removingId };
}

/** Guardado há menos de 24 horas. */
export const justAdded = (g, now = Date.now()) => now - new Date(g.created_at).getTime() < 24 * 3600 * 1000;
