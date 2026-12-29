import { audited } from "@/lib/adminAudit";
import { dropCache, loadPosts, loadTouches, peopleById } from "@/lib/adminData";
import { change, countBy, dayOf, ratio, shiftDay, startOf } from "@/lib/adminMetrics";
import { can } from "@/lib/adminModules";
import { loadCases } from "@/lib/adminReports";
import { adminRoute, must, needReason, UserError, UUID } from "@/lib/adminRoute";
import { searchKey } from "@/lib/searchKey";

export const dynamic = "force-dynamic";
const PAGE = 24;

/** GET /api/admin/posts?filter=recent|reported|removed&q=&page= — as denunciadas vêm primeiro. */
export const GET = adminRoute("publicacoes", "read", async ({ supabase, gate, query }) => {
  const [posts, { likes }, people, cases] = await Promise.all([loadPosts(supabase), loadTouches(supabase), peopleById(supabase), loadCases(supabase)]);
  const reported = new Map(cases.filter((c) => c.open && c.type === "post").map((c) => [c.target, c.id])), liked = countBy(likes, (l) => l.post_id);
  const today = dayOf(), on = (day) => posts.filter((p) => dayOf(p.created_at) === day).length, q = searchKey(query.q), who = (p) => people.get(p.author_id);
  const live = posts.filter((p) => !p.deleted_at), flagged = live.filter((p) => reported.has(p.id)).length, removed = posts.filter((p) => p.deleted_at && p.deleted_at >= startOf(shiftDay(today, -6))).length;
  const rows = (query.filter === "removed" ? posts.filter((p) => p.deleted_at) : query.filter === "reported" ? live.filter((p) => reported.has(p.id)) : live)
    .filter((p) => !q || searchKey(`${who(p)?.username || ""} ${who(p)?.name || ""} ${p.stadium_name || ""} ${p.body || ""}`).includes(q))
    .sort((a, b) => (query.filter === "removed" ? b.deleted_at.localeCompare(a.deleted_at) : reported.has(b.id) - reported.has(a.id) || b.created_at.localeCompare(a.created_at)));
  const page = Math.min(Math.max(1, Number.parseInt(query.page, 10) || 1), Math.max(1, Math.ceil(rows.length / PAGE)));
  return {
    kpis: { today: on(today), change: change(on(today), on(shiftDay(today, -1))), reported: flagged, reportedShare: ratio(flagged, live.length, 0), removed, removedShare: ratio(removed, posts.length) },
    rows: rows.slice((page - 1) * PAGE, page * PAGE).map((p) => ({ id: p.id, at: p.created_at, removedAt: p.deleted_at, author: who(p)?.username ? `@${who(p).username}` : who(p)?.name || "Conta removida", photo: p.photos?.[0] || null, body: p.body, kind: p.kind, stadium: p.stadium_name, likes: liked.get(p.id) || 0, report: reported.get(p.id) || null })),
    total: rows.length, page, pageSize: PAGE, can: { remove: can(gate.role, "publicacoes", "write"), judge: can(gate.role, "moderacao") },
  };
});

/** POST /api/admin/posts { id, reason } — tira do ar. Se havia denúncia aberta, ela fica como analisada. */
export const POST = adminRoute("publicacoes", "write", async ({ request, supabase, gate, body }) => {
  if (!UUID.test(body.id)) throw new UserError("Publicação não encontrada.", 404);
  const reason = needReason(body.reason), post = must(await supabase.from("posts").select("id, author_id, deleted_at").eq("id", body.id).maybeSingle());
  if (!post) throw new UserError("Publicação não encontrada.", 404);
  if (post.deleted_at) throw new UserError("Esta publicação já foi removida.", 409);
  const author = (await peopleById(supabase)).get(post.author_id), now = new Date().toISOString();
  await audited(supabase, request, gate, { category: "publicacoes", action: "Removeu publicação", targetType: "post", targetId: post.id, target: `Post #${post.id.slice(0, 6).toUpperCase()}${author?.username ? ` · @${author.username}` : ""}`, reason }, async () => {
    must(await supabase.from("posts").update({ deleted_at: now }).eq("id", post.id));
    must(await supabase.from("reports").update({ status: "reviewed", reviewed_at: now }).eq("target_type", "post").eq("target_id", post.id).eq("status", "open"));
  });
  dropCache();
  return { ok: true };
});
