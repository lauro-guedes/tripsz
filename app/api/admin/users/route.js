import { seesEmail } from "@/lib/adminModules";
import { usersPage } from "@/lib/adminReports";
import { adminRoute } from "@/lib/adminRoute";

export const dynamic = "force-dynamic";
const PAGE = 20;

/** GET /api/admin/users?filter=&q=&page= — quem não vê e-mail também não consegue buscar por e-mail. */
export const GET = adminRoute("usuarios", "read", async ({ supabase, gate, query }) => {
  const { kpis, rows } = await usersPage(supabase, { ...query, withEmail: seesEmail(gate.role) });
  const page = Math.min(Math.max(1, Number.parseInt(query.page, 10) || 1), Math.max(1, Math.ceil(rows.length / PAGE)));
  return { kpis, rows: rows.slice((page - 1) * PAGE, page * PAGE), total: rows.length, page, pageSize: PAGE };
});
