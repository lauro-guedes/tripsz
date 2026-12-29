import { adminIdentity, json } from "@/lib/adminAuth";
import { shortName } from "@/lib/adminAudit";
import { ROLES } from "@/lib/adminModules";

export const dynamic = "force-dynamic";

/** GET /api/admin/me — quem sou eu no painel: papel e se o segundo fator já foi confirmado nesta sessão. 403 para quem não é da equipe. */
export async function GET(request) {
  try {
    const who = await adminIdentity(request);
    if (!who) return json({ error: "Acesso não autorizado.", code: "forbidden" }, 403);
    return json({ role: who.role, roleLabel: ROLES[who.role], name: shortName(who.user), mfa: who.mfa });
  } catch (e) {
    console.error("[admin/me]", e?.message);
    return json({ error: "Não foi possível conferir o seu acesso agora." }, 503);
  }
}
