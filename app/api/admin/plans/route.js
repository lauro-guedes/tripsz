import { plansPage } from "@/lib/adminReports";
import { adminRoute } from "@/lib/adminRoute";

export const dynamic = "force-dynamic";
const PAGE = 20;
const PASS = { active: (r) => r.state === "active", ending: (r) => r.state === "ending", failed: (r) => r.state === "failed", refunded: (r) => r.refunded };

/** GET /api/admin/plans?filter=&page= — assinaturas. Só leitura: valores e cobranças mudam nos painéis dos provedores. */
export const GET = adminRoute("planos", "read", async ({ supabase, query }) => {
  const { kpis, rows: all } = await plansPage(supabase);
  const rows = all.filter(PASS[query.filter] || (() => true));
  const page = Math.min(Math.max(1, Number.parseInt(query.page, 10) || 1), Math.max(1, Math.ceil(rows.length / PAGE)));
  return { kpis, rows: rows.slice((page - 1) * PAGE, page * PAGE), total: rows.length, page, pageSize: PAGE };
});
