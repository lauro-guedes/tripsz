import { adminGate, json, NO_STORE } from "@/lib/adminAuth";
import { logAudit } from "@/lib/adminAudit";
import { auditQuery, auditRow, cleanFilters, EXPORT_MAX } from "@/lib/adminAuditQuery";
import { AUDIT_FILTERS } from "@/lib/adminModules";
import { toCsv } from "@/lib/csv";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

/** POST /api/admin/audit/export { filter, q, from, to } — CSV do que está filtrado. A própria exportação fica registrada. */
export async function POST(request) {
  const gate = await adminGate(request, "auditoria");
  if (gate.response) return gate.response;
  try {
    const f = cleanFilters(await request.json().catch(() => ({})));
    const supabase = supabaseAdmin();
    const label = AUDIT_FILTERS.find(([id]) => id === f.filter)[1];
    await logAudit(supabase, request, gate, { category: "exportacoes", action: "Exportou CSV", target: `Auditoria · ${label}`, details: f });
    const rows = [];
    for (let at = 0; at < EXPORT_MAX; at += 1000) {
      const { data, error } = await auditQuery(supabase, f).range(at, at + 999);
      if (error) throw new Error("Não foi possível gerar o arquivo.");
      rows.push(...data.map(auditRow));
      if (data.length < 1000) break;
    }
    const when = (d) => new Date(d).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });
    const csv = toCsv(["Data e hora", "Pessoa", "Papel", "Ação", "Alvo", "Motivo", "IP"], rows.map((r) => [when(r.at), r.person, r.role, r.action, r.target, r.reason, r.ip]));
    return new Response(csv, { headers: { ...NO_STORE, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="auditoria.csv"' } });
  } catch (e) {
    return json({ error: e.message }, 500);
  }
}
