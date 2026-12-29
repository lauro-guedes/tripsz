import { loadTrips, peopleById } from "@/lib/adminData";
import { dayOf, ratio, shiftDay, startOf } from "@/lib/adminMetrics";
import { adminRoute } from "@/lib/adminRoute";
import { searchKey } from "@/lib/searchKey";

export const dynamic = "force-dynamic";
const PAGE = 20;

/** GET /api/admin/trips?q=&page= — roteiros que os torcedores criaram. Hoje todo roteiro é particular: não há publicar, salvar nem destacar no app. */
export const GET = adminRoute("roteiros", "read", async ({ supabase, query }) => {
  const [trips, people] = await Promise.all([loadTrips(supabase), peopleById(supabase)]), q = searchKey(query.q);
  const uniq = (list) => [...new Set(list.filter(Boolean))];
  const all = [...trips].sort((a, b) => b.created_at.localeCompare(a.created_at)).map((t) => {
    const games = t.plan?.custom?.games?.length ? t.plan.custom.games : t.plan?.selected || [], cities = uniq(games.map((g) => g.venue?.city)), who = people.get(t.user_id);
    return { id: t.id, name: (t.countries || []).join(", ") || "Roteiro", author: who?.username ? `@${who.username}` : who?.name || "Conta removida", games: games.length, stadiums: uniq(games.map((g) => g.venue?.name)).length, cities, from: t.date_start, to: t.date_end, chosen: t.selected_option !== null && t.selected_option !== undefined && t.selected_option !== "", at: t.created_at };
  });
  const rows = all.filter((r) => !q || searchKey(`${r.name} ${r.author} ${r.cities.join(" ")}`).includes(q)), page = Math.min(Math.max(1, Number.parseInt(query.page, 10) || 1), Math.max(1, Math.ceil(rows.length / PAGE)));
  const chosen = all.filter((r) => r.chosen).length;
  return { kpis: { total: all.length, month: all.filter((r) => r.at >= startOf(shiftDay(dayOf(), -29))).length, chosen, chosenShare: ratio(chosen, all.length, 0), authors: uniq(all.map((r) => r.author)).length }, rows: rows.slice((page - 1) * PAGE, page * PAGE), total: rows.length, page, pageSize: PAGE };
});
