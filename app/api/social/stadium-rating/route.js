import { fail, guard } from "@/lib/socialServer";
import { allow } from "@/lib/rateLimit";
import { authUser } from "@/lib/serverAuth";
import { getMyRating, saveMyRating } from "@/lib/stadiumRatings";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "private, no-store" };
const send = (r) => (r.error ? Response.json({ error: r.error, message: r.message }, { status: r.status, headers: NO_STORE }) : Response.json(r, { headers: NO_STORE }));

/** GET /api/social/stadium-rating?gameId= | ?postId= — a minha avaliação do estádio desse jogo ou check-in. */
export async function GET(request) {
  const user = await authUser(request);
  if (!user) return send(fail("unauthorized"));
  if (!allow(`rating-get:${user.id}`, 60, 60_000)) return send(fail("rate_limited"));
  const q = new URL(request.url).searchParams;
  return send(await guard(() => getMyRating(supabaseAdmin(), user, { gameId: q.get("gameId"), postId: q.get("postId") })));
}

/** POST { gameId | postId, scores } — grava, atualiza ou (sem nenhuma nota) apaga a minha avaliação. */
export async function POST(request) {
  const user = await authUser(request);
  if (!user) return send(fail("unauthorized"));
  if (!allow(`rating-save:${user.id}`, 20, 60_000)) return send(fail("rate_limited"));
  const body = await request.json().catch(() => null);
  return send(await guard(() => saveMyRating(supabaseAdmin(), user, body)));
}
