/**
 * Quem pode o quê no painel administrativo. SÓ no servidor.
 * Três checagens, nesta ordem: conta logada e confirmada, papel na equipe e segundo fator nesta sessão.
 */
import { authUser, isAdminEmail } from "./serverAuth";
import { can, ROLES } from "./adminModules";
import { supabaseAdmin } from "./supabase";

export const NO_STORE = { "Cache-Control": "private, no-store" };
export const json = (body, status = 200) => Response.json(body, { status, headers: NO_STORE });

/** A tabela ainda não foi criada (migração pendente)? */
export const isMissingTable = (error) => ["42P01", "PGRST205"].includes(error?.code);

/** "aal2" = a sessão passou pelo segundo fator. Só ler depois de authUser, que confere a assinatura do token. */
function sessionLevel(request) {
  try {
    const token = (request.headers.get("authorization") || "").slice(7).trim();
    return JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8")).aal || "aal1";
  } catch {
    return "aal1";
  }
}

async function roleOf(user) {
  if (isAdminEmail(user.email)) return "admin"; // dono do painel (ADMIN_EMAILS)
  const { data, error } = await supabaseAdmin().from("admin_team").select("role, status").eq("user_id", user.id).maybeSingle();
  if (error && !isMissingTable(error)) throw error;
  return data?.status === "active" && ROLES[data.role] ? data.role : null;
}

/** A pessoa faz parte da equipe do painel? */
export const isTeamMember = async (user) => (await roleOf(user)) !== null;

/** Quem está chamando: { user, role, mfa } ou null quando não é da equipe. */
export async function adminIdentity(request) {
  const user = await authUser(request);
  if (!user || (!user.email_confirmed_at && !user.confirmed_at)) return null;
  const role = await roleOf(user);
  return role ? { user, role, mfa: sessionLevel(request) === "aal2" } : null;
}

/**
 * Porteiro das rotas: `const gate = await adminGate(request, "usuarios", "write"); if (gate.response) return gate.response;`
 * Devolve { user, role } ou uma resposta 403 pronta.
 */
export async function adminGate(request, moduleKey, level = "read") {
  let who;
  try {
    who = await adminIdentity(request);
  } catch (e) {
    console.error("[admin/acesso]", e?.message);
    return { response: json({ error: "Não foi possível conferir o seu acesso agora." }, 503) };
  }
  if (!who) return { response: json({ error: "Acesso não autorizado.", code: "forbidden" }, 403) };
  if (!who.mfa) return { response: json({ error: "Confirme o segundo fator para continuar.", code: "mfa_required" }, 403) };
  if (!can(who.role, moduleKey, level)) return { response: json({ error: "O seu papel não tem acesso a esta área.", code: "forbidden" }, 403) };
  return { user: who.user, role: who.role };
}
