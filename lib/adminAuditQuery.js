/** Leitura da auditoria (lista e exportação usam os mesmos filtros). SÓ no servidor. */
import { AUDIT_FILTERS, ROLES } from "./adminModules";
import { maskIp } from "./adminAudit";

export const PAGE = 25;
export const EXPORT_MAX = 5000;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Filtros aceitos, já limpos. A busca perde os sinais que têm significado no filtro do banco. */
export function cleanFilters({ filter, q, from, to } = {}) {
  return {
    filter: AUDIT_FILTERS.some(([id]) => id === filter) ? filter : "todas",
    q: String(q || "").replace(/[^\p{L}\p{N}@._ -]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 60),
    from: DAY.test(from || "") ? from : "",
    to: DAY.test(to || "") ? to : "",
  };
}

export function auditQuery(supabase, f, { count } = {}) {
  let query = supabase.from("admin_audit").select("id, created_at, actor_name, actor_role, category, action, target_label, reason, ip", count ? { count: "exact" } : undefined);
  const categories = AUDIT_FILTERS.find(([id]) => id === f.filter)[2];
  if (categories) query = query.in("category", categories);
  if (f.q) { const like = `"%${f.q.replace(/_/g, "\\\\_")}%"`; query = query.or(["actor_name", "action", "target_label"].map((c) => `${c}.ilike.${like}`).join(",")); }
  // Os dias são os do Brasil (UTC-3).
  if (f.from) query = query.gte("created_at", `${f.from}T00:00:00-03:00`);
  if (f.to) query = query.lte("created_at", `${f.to}T23:59:59.999-03:00`);
  return query.order("created_at", { ascending: false }).order("id", { ascending: false });
}

export const auditRow = (r) => ({ id: r.id, at: r.created_at, person: r.actor_name, role: ROLES[r.actor_role] || r.actor_role, action: r.action, target: r.target_label || "—", reason: r.reason || "—", ip: maskIp(r.ip) });
