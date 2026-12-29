import { refreshCalendar } from "@/lib/fixturesCalendar";
import { tooManyRequests } from "@/lib/rateLimit";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * GET /api/calendar/refresh — rotina diária do calendário de jogos (agendada em vercel.json).
 * Só relê o que está velho, então chamar de novo no mesmo dia não gasta a cota da API-Football.
 * Se CRON_SECRET existir no projeto, a Vercel o envia sozinha e só ela pode chamar.
 */
export async function GET(request) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) return Response.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const limited = tooManyRequests(request, "calendar-refresh", 2);
  if (limited) return limited;
  try {
    const summary = await refreshCalendar(supabaseAdmin());
    console.log("[calendar/refresh]", JSON.stringify(summary));
    return Response.json(summary);
  } catch (e) {
    console.error("Erro em /api/calendar/refresh:", e.message);
    return Response.json({ error: "SERVER" }, { status: 500 });
  }
}
