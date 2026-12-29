import { growth } from "@/lib/adminReports";
import { adminRoute } from "@/lib/adminRoute";

export const dynamic = "force-dynamic";

/** GET /api/admin/growth — aquisição, ativação e retenção no período (?period=7|30|90|365). */
export const GET = adminRoute("crescimento", "read", ({ supabase, query }) => growth(supabase, query.period));
