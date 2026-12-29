import { achievements } from "@/lib/adminReports";
import { adminRoute } from "@/lib/adminRoute";

export const dynamic = "force-dynamic";

/** GET /api/admin/achievements — níveis, XP e a base para contar os selos. Só leitura. */
export const GET = adminRoute("conquistas", "read", ({ supabase }) => achievements(supabase));
