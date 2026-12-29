"use client";
import { useEffect, useState } from "react";
import { todayInSaoPaulo } from "../../lib/calendarUtils";
import { supabaseBrowser } from "../../lib/supabase";

/** Andamento da viagem. O roteiro nunca fica bloqueado por pagamento. */
export function tripStatus(row) {
  if (row.date_end && row.date_end.slice(0, 10) < todayInSaoPaulo()) return "Concluído";
  return row.date_start ? "Ativo" : "Rascunho";
}

export const hasConsultoria = (row) => row.orders?.some((o) => o.status === "paid" && o.item_type === "consultoria");

/** Linha de trip_answers no formato das respostas do questionário. */
export const rowToAnswers = (row) => ({
  tripAnswersId: row.id,
  countries: row.countries || [],
  dateStart: row.date_start,
  dateEnd: row.date_end,
  flexLevel: row.flex_level,
  adults: row.adults,
  kids: row.kids,
  budget: row.budget,
  packageType: row.package_type,
  priority: row.priority,
  pace: row.pace,
  modality: (row.plan && row.plan.modality) || "men",
  favoriteTeams: row.favorite_teams || [],
});

/** Os roteiros da pessoa: lista, busca por destino, filtro por andamento e exclusão. */
export function useRoteiros() {
  const [trips, setTrips] = useState(null); // null = carregando
  const [userName, setUserName] = useState("");
  const [userAvatar, setUserAvatar] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [error, setError] = useState(null);

  const load = async () => {
    setError(null);
    setTrips(null);
    try {
      const supabase = supabaseBrowser();
      const { data: userData } = await supabase.auth.getUser();
      setUserName(userData.user?.user_metadata?.name || userData.user?.email || "");
      setUserAvatar(userData.user?.user_metadata?.avatar_url || null);
      // RLS já garante que só voltam as viagens do próprio usuário.
      const { data, error: fetchError } = await supabase.from("trip_answers").select("*, orders(status, paid_at, item_type)").order("created_at", { ascending: false });
      if (fetchError) setError(fetchError.message);
      setTrips(data || []);
    } catch (e) {
      setError(e.message || "Sem resposta do servidor.");
      setTrips([]);
    }
  };
  useEffect(() => { load(); }, []);

  const remove = async (row) => {
    if (!window.confirm(`Excluir o roteiro de ${row.countries?.join(" & ") || "viagem"}? Essa ação não pode ser desfeita.`)) return;
    const { error: delError } = await supabaseBrowser().from("trip_answers").delete().eq("id", row.id);
    if (delError) {
      alert("Não foi possível excluir: " + delError.message);
      return;
    }
    setTrips((t) => t.filter((r) => r.id !== row.id));
  };

  const filtered = (trips || []).filter((row) => {
    if (statusFilter !== "all" && tripStatus(row) !== statusFilter) return false;
    return !search || (row.countries || []).join(" ").toLowerCase().includes(search.toLowerCase());
  });

  return { trips, filtered, error, load, remove, search, setSearch, statusFilter, setStatusFilter, userName, userAvatar };
}
