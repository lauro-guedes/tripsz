import { isTeamMember } from "@/lib/adminAuth";
import { audited, logAudit } from "@/lib/adminAudit";
import { dropCache, loadActions, loadGames, loadPosts, loadSubs, peopleById } from "@/lib/adminData";
import { dayOf, isActiveSub, paidOnce } from "@/lib/adminMetrics";
import { can, seesEmail } from "@/lib/adminModules";
import { levelOf, loadCases, originOf, payments, REASON, userStatus } from "@/lib/adminReports";
import { adminRoute, must, needReason, optional, text, UserError, UUID } from "@/lib/adminRoute";
import { shortName } from "@/lib/adminAudit";
import { computeTier, XP_TIERS } from "@/lib/fanLevels";
import { countryKey } from "@/lib/countries";
import { planPriceLabel } from "@/lib/plans";
import { SITE_URL } from "@/lib/siteUrl";
import { xpBreakdown } from "@/lib/xpRules";

export const dynamic = "force-dynamic";

const desc = (key) => (a, b) => String(b[key] || "").localeCompare(String(a[key] || ""));

/** GET /api/admin/users/[id] — tudo sobre um torcedor. E-mail e plano só para quem pode ver. */
export const GET = adminRoute("usuarios", "read", async ({ supabase, gate, params }) => {
  const person = UUID.test(params.id) && (await peopleById(supabase)).get(params.id);
  if (!person) throw new UserError("Usuário não encontrado.", 404);
  const id = person.id, money = can(gate.role, "planos"), full = can(gate.role, "usuarios", "write");
  const [allGames, allPosts, allSubs, cases, actions, notes, erasures, log, pay] = await Promise.all([
    loadGames(supabase), loadPosts(supabase), loadSubs(supabase), loadCases(supabase), loadActions(supabase),
    supabase.from("admin_notes").select("id, author_name, body, created_at").eq("user_id", id).order("created_at", { ascending: false }).limit(50).then(optional),
    supabase.from("admin_erasures").select("id, reason, requested_by, requested_name, created_at").eq("user_id", id).eq("status", "pending").then(optional),
    supabase.from("admin_audit").select("id, created_at, actor_name, action, reason").eq("target_type", "usuario").eq("target_id", id).order("created_at", { ascending: false }).limit(30).then(optional),
    money ? payments(supabase) : null,
  ]);
  const games = allGames.filter((g) => g.user_id === id).sort(desc("match_date")), { byId } = xpBreakdown(games);
  const posts = allPosts.filter((p) => p.author_id === id).sort(desc("created_at")), mineIds = new Set(posts.map((p) => p.id));
  const subs = allSubs.filter((s) => s.user_id === id).sort(desc("created_at")), sub = subs.find((s) => isActiveSub(s)) || subs.find(paidOnce) || null;
  const against = cases.filter((c) => (c.type === "profile" && c.target === person.username) || (c.type === "post" && mineIds.has(c.target))), made = cases.flatMap((c) => c.reports).filter((r) => r.reporter_id === id).length;
  const tier = computeTier(person.xp), next = XP_TIERS.find((t) => t.level === tier.level + 1) || null;
  return {
    id, name: person.name, username: person.username, email: seesEmail(gate.role) ? person.email : null, status: userStatus(person), plan: person.plan,
    level: tier.name, xp: person.xp, next: next && { name: next.name, min: next.min }, stadiums: person.stadiums, games: games.length, countries: new Set(games.map((g) => countryKey(g.country)).filter(Boolean)).size,
    createdAt: person.createdAt, seen: person.seen, country: person.country,
    checkins: games.slice(0, 100).map((g) => ({ id: g.id, date: g.match_date, stadium: g.stadium, game: g.home_team && g.away_team ? `${g.home_team} × ${g.away_team}` : null, xp: byId.get(g.id)?.total ?? 0 })),
    posts: posts.slice(0, 60).map((p) => ({ id: p.id, at: p.created_at, kind: p.kind, body: p.body, stadium: p.stadium_name, photos: p.photos?.length || 0, removed: !!p.deleted_at })),
    subscription: money ? { rows: subs.map((s) => ({ id: s.id, plan: planPriceLabel(s.plan), origin: originOf(s), start: s.created_at, until: s.current_period_end, state: isActiveSub(s) ? "active" : s.status === "active" ? "ended" : s.status })), current: sub && { plan: planPriceLabel(sub.plan), origin: originOf(sub), until: sub.current_period_end }, failures: pay?.state === "ok" ? pay.rows.filter((p) => p.user === id && p.status === "refused").length : null } : null,
    reports: { made, received: against.length, removed: against.filter((c) => c.type === "post" && c.status === "reviewed" && posts.find((p) => p.id === c.target)?.deleted_at).length, rows: against.map((c) => ({ id: c.id, number: c.number, type: c.type, reason: REASON[c.reason] || c.reason, at: c.openedAt, open: c.open, status: c.status })) },
    access: { signedInAt: person.signedInAt, provider: person.provider, days: [...new Set(actions.filter((a) => a.user === id).map((a) => dayOf(a.at)))].sort().reverse().slice(0, 20) },
    log: log.rows, notes: full ? notes : null, erasure: full && erasures.rows[0] ? { ...erasures.rows[0], mine: erasures.rows[0].requested_by === gate.user.id } : null, erasurePending: erasures.pending,
    can: { act: full, erase: gate.role === "admin" }, self: id === gate.user.id, levelName: levelOf(person.xp),
  };
});

const target = (person) => ({ targetType: "usuario", targetId: person.id, target: person.username ? `@${person.username}` : person.name });

/** POST /api/admin/users/[id] { action, reason, ... } — bloquear, reativar, redefinir senha, nota e pedidos de exclusão. */
export const POST = adminRoute("usuarios", "write", async ({ request, supabase, gate, params, body }) => {
  if (!UUID.test(params.id)) throw new UserError("Usuário não encontrado.", 404);
  const { data: found } = await supabase.auth.admin.getUserById(params.id);
  const user = found?.user, person = (await peopleById(supabase)).get(params.id);
  if (!user || !person) throw new UserError("Usuário não encontrado.", 404);
  const entry = { category: "usuarios", ...target(person) }, { action } = body;
  const guardTeam = async () => { if (gate.role !== "admin" && (await isTeamMember(user))) throw new UserError("Só um Admin pode fazer isso com alguém da equipe.", 403); };
  const onlyAdmin = () => { if (gate.role !== "admin") throw new UserError("Só um Admin pode excluir uma conta.", 403); };

  if (action === "block" || action === "unblock") {
    if (user.id === gate.user.id) throw new UserError("Você não pode bloquear a sua própria conta.");
    await guardTeam();
    const block = action === "block";
    await audited(supabase, request, gate, { ...entry, action: block ? "Bloqueou usuário" : "Reativou usuário", reason: needReason(body.reason) }, async () => {
      const { error } = await supabase.auth.admin.updateUserById(user.id, { ban_duration: block ? "87600h" : "none" }); // ~10 anos: até alguém reativar
      if (error) throw error;
    });
  } else if (action === "reset") {
    await guardTeam();
    if (!user.email) throw new UserError("Esta conta não tem e-mail.");
    await audited(supabase, request, gate, { ...entry, action: "Enviou redefinição de senha", reason: needReason(body.reason) }, async () => {
      const { error } = await supabase.auth.resetPasswordForEmail(user.email, { redirectTo: `${SITE_URL}/admin/senha` });
      if (error) throw new UserError("Não foi possível enviar o e-mail agora. Espere um minuto e tente de novo.");
    });
  } else if (action === "note") {
    const note = text(body.note, 1000);
    if (!note) throw new UserError("Escreva a nota.");
    must(await supabase.from("admin_notes").select("id").limit(1)); // sem a tabela, para antes de registrar
    await audited(supabase, request, gate, { ...entry, action: "Escreveu nota interna" }, async () => must(await supabase.from("admin_notes").insert({ user_id: user.id, author_id: gate.user.id, author_name: shortName(gate.user), body: note })));
  } else if (action === "erase_ask") {
    onlyAdmin();
    if (user.id === gate.user.id || (await isTeamMember(user))) throw new UserError("Conta da equipe não é excluída por aqui. Desative o acesso antes, em Equipe.");
    if ((await loadSubs(supabase)).some((s) => s.user_id === user.id && s.status !== "pending")) throw new UserError("Esta conta tem histórico de assinatura. Ele precisa ser tratado antes, fora do painel.");
    const reason = needReason(body.reason);
    if (optional(await supabase.from("admin_erasures").select("id").eq("user_id", user.id).eq("status", "pending")).rows.length) throw new UserError("Já existe um pedido aberto para esta conta.");
    must(await supabase.from("admin_erasures").select("id").limit(1));
    await audited(supabase, request, gate, { ...entry, action: "Pediu exclusão de conta", reason }, async () => must(await supabase.from("admin_erasures").insert({ user_id: user.id, user_label: person.username ? `@${person.username}` : person.name, reason, requested_by: gate.user.id, requested_name: shortName(gate.user) })));
  } else if (action === "erase_cancel" || action === "erase_approve") {
    onlyAdmin();
    const ask = must(await supabase.from("admin_erasures").select("id, requested_by").eq("user_id", user.id).eq("status", "pending").maybeSingle());
    if (!ask) throw new UserError("Não há pedido aberto para esta conta.", 404);
    const reason = needReason(body.reason);
    if (action === "erase_cancel") {
      await audited(supabase, request, gate, { ...entry, action: "Cancelou pedido de exclusão", reason }, async () => must(await supabase.from("admin_erasures").update({ status: "cancelled", decided_by: gate.user.id, decided_at: new Date().toISOString() }).eq("id", ask.id).eq("status", "pending")));
    } else {
      if (ask.requested_by === gate.user.id) throw new UserError("Quem pediu não pode aprovar. Precisa ser outro Admin.", 403);
      await audited(supabase, request, gate, { ...entry, action: "Excluiu conta e dados", reason }, async () => {
        const { error } = await supabase.rpc("admin_erase_user", { p_erasure: ask.id, p_by: gate.user.id });
        if (error?.code === "P0001") throw new UserError(error.message + ".");
        if (error) throw error;
        await removeFiles(supabase, user.id);
      });
    }
  } else if (action === "export") {
    // Cópia dos dados da pessoa (LGPD), em JSON.
    await logAudit(supabase, request, gate, { category: "exportacoes", action: "Exportou dados do usuário", ...target(person), reason: needReason(body.reason) });
    const own = async (table, column) => must(await supabase.from(table).select("*").eq(column, user.id).limit(5000));
    const [profile, games, saved, trips, posts, comments, likes, follows, ratings, subscriptions, orders] = await Promise.all([own("profiles", "user_id"), own("attended_games", "user_id"), own("saved_games", "user_id"), own("trip_answers", "user_id"), own("posts", "author_id"), own("post_comments", "author_id"), own("post_likes", "user_id"), own("follows", "follower_id"), own("stadium_ratings", "user_id"), own("subscriptions", "user_id"), own("orders", "user_id")]);
    const file = { gerado_em: new Date().toISOString(), conta: { id: user.id, email: user.email, criada_em: user.created_at, ultimo_login: user.last_sign_in_at, dados: user.user_metadata }, perfil: profile[0] || null, jogos: games, jogos_salvos: saved, roteiros: trips, publicacoes: posts, comentarios: comments, curtidas: likes, seguindo: follows, avaliacoes: ratings, assinaturas: subscriptions, pedidos: orders };
    return new Response(JSON.stringify(file, null, 2), { headers: { "Cache-Control": "private, no-store", "Content-Type": "application/json; charset=utf-8", "Content-Disposition": 'attachment; filename="dados-do-usuario.json"' } });
  } else throw new UserError("Ação desconhecida.");
  dropCache();
  return { ok: true };
});

/** Fotos da pessoa. A conta já saiu do banco: falha aqui só vai para o log, para limpar depois. */
async function removeFiles(supabase, userId) {
  for (const bucket of ["social", "avatars"]) {
    for (let turn = 0; turn < 50; turn++) {
      const { data, error } = await supabase.storage.from(bucket).list(userId, { limit: 100 });
      if (error || !data?.length) break;
      const { error: bad } = await supabase.storage.from(bucket).remove(data.map((f) => `${userId}/${f.name}`));
      if (bad) { console.error("[admin/usuarios] fotos que ficaram:", bucket, userId, bad.message); break; }
    }
  }
}
