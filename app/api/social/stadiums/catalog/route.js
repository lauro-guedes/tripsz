import { fail, guard } from "@/lib/socialServer";
import { allow } from "@/lib/rateLimit";
import { authUser } from "@/lib/serverAuth";
import { stadiumCards } from "@/lib/stadiumCards";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "private, no-store" };
const send = (r) => (r.error ? Response.json({ error: r.error, message: r.message }, { status: r.status, headers: NO_STORE }) : Response.json(r, { headers: NO_STORE }));

/** GET /api/social/stadiums/catalog — todos os estádios do catálogo (os mesmos da página pública /estadios). Quem já visitou é conta do navegador. */
export async function GET(request) {
  const user = await authUser(request);
  if (!user) return send(fail("unauthorized"));
  if (!allow(`social-catalog:${user.id}`, 30, 60_000)) return send(fail("rate_limited"));
  return send(await guard(async () => ({ ok: true, stadiums: (await stadiumCards()).stadiums })));
}
