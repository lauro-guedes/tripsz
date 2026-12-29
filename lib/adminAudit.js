/** Auditoria do painel: o único caminho para registrar o que a equipe faz. SÓ no servidor. */
import { isIP } from "net";
import { isMissingTable } from "./adminAuth";
import { clientIp } from "./rateLimit";

const cut = (v, n) => (v === null || v === undefined || String(v).trim() === "" ? null : String(v).trim().slice(0, n));

/** "Ana Paula Souza" -> "Ana S." */
export function shortName(user) {
  const parts = String(user.user_metadata?.name || user.user_metadata?.full_name || user.email?.split("@")[0] || "Equipe").trim().split(/\s+/);
  return parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.` : parts[0];
}

/** Só o começo do endereço aparece na tela: 187.20.x.x */
export function maskIp(ip) {
  const v = String(ip || "").split("/")[0];
  if (!v) return "—";
  return v.includes(":") ? `${v.split(":").slice(0, 2).join(":")}:x` : `${v.split(".").slice(0, 2).join(".")}.x.x`;
}

/** Grava uma linha. Lança erro se não conseguir: sem registro, a ação não pode acontecer. */
export async function logAudit(supabase, request, gate, { category, action, targetType, targetId, target, reason, details }) {
  const ip = clientIp(request);
  const { error } = await supabase.from("admin_audit").insert({
    actor_id: gate.user.id,
    actor_name: cut(shortName(gate.user), 80),
    actor_role: gate.role,
    category,
    action: cut(action, 120),
    target_type: cut(targetType, 40),
    target_id: cut(targetId, 80),
    target_label: cut(target, 160),
    reason: cut(reason, 500),
    ip: isIP(ip) ? ip : null,
    details: details || null,
  });
  if (!error) return;
  console.error("[admin/auditoria]", error.code, error.message);
  throw new Error(isMissingTable(error) ? "A auditoria ainda não foi criada no banco, então a ação não foi feita." : "Não foi possível registrar na auditoria, então a ação não foi feita.");
}

/** Registra, faz a ação e, se ela falhar, registra também a falha. */
export async function audited(supabase, request, gate, entry, run) {
  await logAudit(supabase, request, gate, entry);
  try {
    return await run();
  } catch (e) {
    await logAudit(supabase, request, gate, { ...entry, action: `${entry.action} (falhou)` }).catch(() => {});
    throw e;
  }
}
