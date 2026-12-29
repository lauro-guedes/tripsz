import { audited } from "@/lib/adminAudit";
import { cached, dropCache, readAll } from "@/lib/adminData";
import { footballQuota } from "@/lib/adminExternal";
import { dayOf, shiftDay } from "@/lib/adminMetrics";
import { activeLeagues, loadImports } from "@/lib/adminReports";
import { adminRoute, UserError } from "@/lib/adminRoute";
import { refreshCalendar } from "@/lib/fixturesCalendar";
import { allow } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
const PROBLEM = { PST: "Jogo adiado", CANC: "Jogo cancelado", ABD: "Jogo abandonado", SUSP: "Jogo suspenso", TBD: "Horário a definir" };

/** GET /api/admin/games — saúde do calendário importado da API-Football. */
export const GET = adminRoute("jogos", "read", async ({ supabase }) => {
  const today = dayOf(), week = shiftDay(today, 7);
  const [imports, quota, games] = await Promise.all([
    loadImports(supabase), footballQuota(),
    cached("upcoming", 120, () => readAll(() => supabase.from("fixtures_calendar").select("fixture_id, match_date, league_id, league_name, home_team, away_team, venue_name, lat, status").gte("match_date", today).order("fixture_id"))),
  ]);
  const issue = (g) => PROBLEM[g.status] || (!g.venue_name ? "Sem estádio" : g.lat === null ? "Estádio sem localização" : null);
  const bad = games.map((g) => ({ g, problem: issue(g) })).filter((x) => x.problem).sort((a, b) => a.g.match_date.localeCompare(b.g.match_date) || a.g.fixture_id - b.g.fixture_id);
  const seen = new Set(imports.filter((i) => i.state !== "empty").map((i) => i.league)), names = new Map(imports.map((i) => [i.league, i.name]));
  return {
    kpis: { games: games.length, week: games.filter((g) => g.match_date <= week).length, last: imports[0]?.at || null, late: imports.filter((i) => i.state === "late").length }, quota,
    imports: imports.filter((i) => i.state !== "empty").slice(0, 60),
    leagues: activeLeagues().filter((id) => names.has(id)).map((id) => ({ id, name: names.get(id), on: seen.has(id) })),
    problems: { total: bad.length, rows: bad.slice(0, 30).map(({ g, problem }) => ({ id: g.fixture_id, game: `${g.home_team} × ${g.away_team}`, date: g.match_date, league: g.league_name, problem })) },
  };
});

/** POST /api/admin/games { action: "refresh" } — roda agora a mesma rotina diária, sem mudar a regra dela. Só relê o que está velho. */
export const POST = adminRoute("jogos", "write", async ({ request, supabase, gate, body }) => {
  if (body.action !== "refresh") throw new UserError("Ação desconhecida.");
  if (!allow("admin-refresh", 1, 60_000)) throw new UserError("A importação acabou de rodar. Espere um minuto.", 429);
  const summary = await audited(supabase, request, gate, { category: "jogos", action: "Reprocessou importação", target: `Calendário · ${dayOf().split("-").reverse().slice(0, 2).join("/")}` }, () => refreshCalendar(supabase));
  dropCache();
  return { ok: true, summary };
});
