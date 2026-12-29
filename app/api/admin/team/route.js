import { audited } from "@/lib/adminAudit";
import { dropCache, loadUsers } from "@/lib/adminData";
import { ROLES } from "@/lib/adminModules";
import { adminRoute, must, needReason, optional, text, UserError, UUID } from "@/lib/adminRoute";
import { isAdminEmail } from "@/lib/serverAuth";
import { SITE_URL } from "@/lib/siteUrl";
import { EMAIL_RE } from "@/lib/authMessages";

export const dynamic = "force-dynamic";
const mask = (email) => String(email || "").replace(/@(.{0,3}).*$/, "@$1…");

/** GET /api/admin/team — quem entra no painel. Quem está em ADMIN_EMAILS é "fixo": só muda na Vercel. */
export const GET = adminRoute("equipe", "read", async ({ supabase, gate }) => {
  const [{ rows: team, pending }, users] = await Promise.all([supabase.from("admin_team").select("user_id, role, status, created_at").order("created_at").then(optional), loadUsers(supabase)]);
  const byId = new Map(users.map((u) => [u.id, u])), fixed = users.filter((u) => u.confirmed && isAdminEmail(u.email)), fixedIds = new Set(fixed.map((u) => u.id));
  const list = [...fixed.map((u) => ({ user_id: u.id, role: "admin", status: "active", fixed: true })), ...team.filter((t) => !fixedIds.has(t.user_id))];
  const rows = await Promise.all(list.map(async (t) => {
    const u = byId.get(t.user_id), { data } = await supabase.auth.admin.mfa.listFactors({ userId: t.user_id });
    return { id: t.user_id, name: u?.name || "Convite enviado", email: mask(u?.email), role: t.role, roleLabel: ROLES[t.role], fixed: !!t.fixed, self: t.user_id === gate.user.id, twoFactor: !!data?.factors?.some((f) => f.status === "verified"), seen: u?.signedInAt || null, status: t.status === "disabled" ? "disabled" : u?.confirmed ? "active" : "invited" };
  }));
  return { pending, rows };
});

/** POST /api/admin/team { action: invite|resend|role|disable|enable|reset2fa, ... } — só Admin. */
export const POST = adminRoute("equipe", "write", async ({ request, supabase, gate, body }) => {
  must(await supabase.from("admin_team").select("user_id").limit(1));
  const { action } = body, role = ROLES[body.role] ? body.role : null, redirectTo = `${SITE_URL}/admin/senha`;
  const log = (what, target, id, run, reason) => audited(supabase, request, gate, { category: "equipe", action: what, targetType: "equipe", targetId: id, target, reason }, run);
  if (action === "invite") {
    const email = text(body.email, 200).toLowerCase();
    if (!EMAIL_RE.test(email) || !role) throw new UserError("Preencha um e-mail válido e o papel.");
    if (isAdminEmail(email)) throw new UserError("Esta pessoa já é Admin.");
    dropCache();
    const known = (await loadUsers(supabase)).find((u) => u.email?.toLowerCase() === email);
    if (known && must(await supabase.from("admin_team").select("user_id").eq("user_id", known.id).maybeSingle())) throw new UserError("Esta pessoa já está na equipe. Mude o papel dela na lista.", 409);
    await log("Convidou pessoa", `${mask(email)} · ${ROLES[role]}`, known?.id, async () => {
      let id = known?.id;
      if (!id) {
        const { data, error } = await supabase.auth.admin.inviteUserByEmail(email, { redirectTo });
        if (error) throw new UserError("Não foi possível enviar o convite agora. Espere um minuto e tente de novo.");
        id = data.user.id;
      }
      must(await supabase.from("admin_team").insert({ user_id: id, role, created_by: gate.user.id }));
    });
    dropCache();
    return { ok: true, message: known ? "Esta pessoa já tinha conta: ela entra no painel com a senha de sempre e ativa o segundo fator." : "Convite enviado por e-mail." };
  }
  if (!UUID.test(body.id)) throw new UserError("Pessoa não encontrada.", 404);
  const person = (await loadUsers(supabase)).find((u) => u.id === body.id), label = person?.name || "Pessoa da equipe";
  if (action === "reset2fa") {
    if (body.id === gate.user.id) throw new UserError("Você não pode zerar o seu próprio segundo fator por aqui.");
    const { data, error } = await supabase.auth.admin.mfa.listFactors({ userId: body.id });
    if (error) throw error;
    if (!isAdminEmail(person?.email) && !must(await supabase.from("admin_team").select("user_id").eq("user_id", body.id).maybeSingle())) throw new UserError("Pessoa não encontrada na equipe.", 404);
    await log("Zerou segundo fator", label, body.id, async () => { for (const f of data.factors || []) { const r = await supabase.auth.admin.mfa.deleteFactor({ id: f.id, userId: body.id }); if (r.error) throw r.error; } }, needReason(body.reason));
    return { ok: true };
  }
  const member = must(await supabase.from("admin_team").select("user_id, role, status").eq("user_id", body.id).maybeSingle());
  if (!member) throw new UserError("Pessoa não encontrada na equipe.", 404);
  if (body.id === gate.user.id) throw new UserError("Você não pode mudar o seu próprio acesso.");
  const set = async (row) => must(await supabase.from("admin_team").update({ ...row, updated_at: new Date().toISOString() }).eq("user_id", body.id));
  if (action === "role") { if (!role) throw new UserError("Escolha o papel."); await log("Mudou papel", `${label} · ${ROLES[member.role]} → ${ROLES[role]}`, body.id, () => set({ role }), needReason(body.reason)); }
  else if (action === "disable") await log("Desativou acesso", label, body.id, () => set({ status: "disabled" }), needReason(body.reason));
  else if (action === "enable") await log("Reativou acesso", label, body.id, () => set({ status: "active" }), needReason(body.reason));
  else if (action === "resend") {
    if (person?.confirmed) throw new UserError("Esta pessoa já aceitou o convite.");
    await log("Reenviou convite", mask(person?.email), body.id, async () => { const { error } = await supabase.auth.admin.inviteUserByEmail(person.email, { redirectTo }); if (error) throw new UserError("Não foi possível reenviar agora. Espere um minuto e tente de novo."); });
  } else throw new UserError("Ação desconhecida.");
  dropCache();
  return { ok: true };
});
