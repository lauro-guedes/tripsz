import { revenue } from "@/lib/adminReports";
import { adminRoute } from "@/lib/adminRoute";

export const dynamic = "force-dynamic";

/** GET /api/admin/revenue — MRR, churn, LTV e o movimento dos últimos seis meses. Só leitura. */
export const GET = adminRoute("receita", "read", ({ supabase }) => revenue(supabase));
