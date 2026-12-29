import { adminGate, isMissingTable, json } from "@/lib/adminAuth";
import { auditQuery, auditRow, cleanFilters, PAGE } from "@/lib/adminAuditQuery";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

/** GET /api/admin/audit?filter=&q=&from=&to=&page=1 — só leitura; não existe rota para alterar ou apagar. */
export async function GET(request) {
  const gate = await adminGate(request, "auditoria");
  if (gate.response) return gate.response;
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const page = Math.min(10000, Math.max(1, Number.parseInt(params.page, 10) || 1));
  const { data, error, count } = await auditQuery(supabaseAdmin(), cleanFilters(params), { count: true }).range((page - 1) * PAGE, page * PAGE - 1);
  if (isMissingTable(error)) return json({ rows: [], total: 0, page, pageSize: PAGE, pending: true });
  if (error) {
    console.error("[admin/audit]", error.message);
    return json({ error: "Não foi possível carregar a auditoria." }, 500);
  }
  return json({ rows: data.map(auditRow), total: count || 0, page, pageSize: PAGE });
}
