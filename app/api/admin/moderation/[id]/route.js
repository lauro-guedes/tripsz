import { isTeamMember } from "@/lib/adminAuth";
import { audited, logAudit, shortName } from "@/lib/adminAudit";
import { dropCache, loadPosts, loadProfiles, loadTouches, peopleById } from "@/lib/adminData";
import { can } from "@/lib/adminModules";
import { loadCases, REASON } from "@/lib/adminReports";
import { adminRoute, must, needReason, UserError, UUID } from "@/lib/adminRoute";

export const dynamic = "force-dynamic";
const NOUN = { post: "Publicação", comment: "Comentário", profile: "Perfil" };

async function find(supabase, id) {
  const cases = await loadCases(supabase), hit = UUID.test(id) && cases.find((c) => c.reports.some((r) => r.id === id));
  if (!hit) throw new UserError("Denúncia não encontrada.", 404);
  const [posts, profiles, { comments, likes }, people] = await Promise.all([loadPosts(supabase), loadProfiles(supabase), loadTouches(supabase), peopleById(supabase)]);
  const content = hit.type === "post" ? posts.find((p) => p.id === hit.target) : hit.type === "comment" ? comments.find((c) => c.id === hit.target) : null;
  const authorId = hit.type === "profile" ? profiles.find((p) => p.username === hit.target)?.user_id : content?.author_id;
  return { hit, cases, posts, comments, likes, content, author: people.get(authorId) || null, people };
}

/** GET /api/admin/moderation/[id] — o conteúdo, quem denunciou e o histórico do autor. */
export const GET = adminRoute("moderacao", "read", async ({ supabase, gate, params }) => {
  const { hit, cases, posts, comments, content, author, people } = await find(supabase, params.id);
  const body = hit.type === "comment" && content ? must(await supabase.from("post_comments").select("body").eq("id", content.id).maybeSingle())?.body : content?.body;
  const mine = posts.filter((p) => p.author_id === author?.id), myComments = new Set(comments.filter((c) => c.author_id === author?.id).map((c) => c.id)), ids = new Set(mine.map((p) => p.id));
  const against = cases.filter((c) => (c.type === "profile" && author?.username && c.target === author.username) || (c.type === "post" && ids.has(c.target)) || (c.type === "comment" && myComments.has(c.target)));
  return {
    id: hit.id, number: hit.number, type: hit.type, noun: NOUN[hit.type], open: hit.open, status: hit.status, decidedAt: hit.decidedAt, review: hit.review && { by: hit.review.asked_name, reason: hit.review.reason, at: hit.review.created_at },
    content: { exists: hit.type === "profile" ? !!author : !!content, removed: !!content?.deleted_at, at: content?.created_at || null, body: body || null, photos: content?.photos || [], stadium: content?.stadium_name || null, avatar: hit.type === "profile" ? author?.avatar : null },
    author: author && { id: author.id, name: author.name, username: author.username, blocked: author.blocked, createdAt: author.createdAt, posts: mine.length, reports: against.reduce((a, c) => a + c.reports.length, 0), removed: against.filter((c) => !c.open && c.type === "post" && mine.find((p) => p.id === c.target)?.deleted_at).length },
    reports: hit.reports.map((r) => ({ id: r.id, by: people.get(r.reporter_id)?.username || null, reason: REASON[r.reason] || r.reason, details: r.details, at: r.created_at })),
    can: { decide: can(gate.role, "moderacao", "write") && hit.open, openUser: can(gate.role, "usuarios") },
  };
});

const ACTIONS = { keep: "Manteve", remove: "Removeu", block: "Removeu e bloqueou autor", second: "Pediu segunda opinião" };
/** POST /api/admin/moderation/[id] { decision: keep|remove|block|second, reason } — resolve todas as denúncias abertas do mesmo conteúdo. */
export const POST = adminRoute("moderacao", "write", async ({ request, supabase, gate, params, body }) => {
  dropCache(); // decide sempre em cima do que está no banco agora
  const { hit, content, author } = await find(supabase, params.id), { decision } = body;
  if (!hit.open) throw new UserError("Esta denúncia já foi decidida.", 409);
  if (!ACTIONS[decision]) throw new UserError("Decisão desconhecida.");
  const reason = needReason(body.reason), now = new Date().toISOString();
  const entry = { category: "moderacao", action: decision === "keep" || decision === "remove" ? `${ACTIONS[decision]} ${NOUN[hit.type].toLowerCase()}` : ACTIONS[decision], targetType: hit.type, targetId: hit.target, target: `${NOUN[hit.type]} #${hit.number}${author?.username ? ` · @${author.username}` : ""}`, reason };

  if (decision === "second") {
    if (hit.review) throw new UserError("Este caso já está esperando uma segunda opinião.");
    must(await supabase.from("moderation_reviews").select("target_id").limit(1));
    await audited(supabase, request, gate, entry, async () => must(await supabase.from("moderation_reviews").insert({ target_type: hit.type, target_id: hit.target, asked_by: gate.user.id, asked_name: shortName(gate.user), reason })));
    dropCache();
    return { ok: true };
  }
  if (decision === "remove" && hit.type === "profile") throw new UserError("Um perfil não é removido. Mantenha ou bloqueie a pessoa.");
  if (decision === "remove" && !content) throw new UserError("O conteúdo não existe mais.");
  if (decision === "block") {
    if (!author) throw new UserError("A conta do autor não existe mais.");
    if (author.id === gate.user.id) throw new UserError("Você não pode bloquear a sua própria conta.");
    if (gate.role !== "admin" && (await isTeamMember(author))) throw new UserError("Só um Admin pode bloquear alguém da equipe.", 403);
  }
  await audited(supabase, request, gate, entry, async () => {
    if (decision !== "keep" && content && !content.deleted_at) must(await supabase.from(hit.type === "post" ? "posts" : "post_comments").update({ deleted_at: now }).eq("id", hit.target));
    if (decision === "block") { const { error } = await supabase.auth.admin.updateUserById(author.id, { ban_duration: "87600h" }); if (error) throw error; }
    must(await supabase.from("reports").update({ status: decision === "keep" ? "dismissed" : "reviewed", reviewed_at: now }).eq("target_type", hit.type).eq("target_id", hit.target).eq("status", "open"));
    if (hit.review) must(await supabase.from("moderation_reviews").delete().eq("target_type", hit.type).eq("target_id", hit.target));
  });
  if (decision === "block") await logAudit(supabase, request, gate, { category: "usuarios", action: "Bloqueou usuário", targetType: "usuario", targetId: author.id, target: author.username ? `@${author.username}` : author.name, reason });
  dropCache();
  return { ok: true };
});
