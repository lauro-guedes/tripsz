import { paymentsPage } from "@/lib/adminReports";
import { adminRoute } from "@/lib/adminRoute";

export const dynamic = "force-dynamic";

/** GET /api/admin/payments — cobranças e recusas. Só leitura: reembolso é feito no painel do provedor. */
export const GET = adminRoute("pagamentos", "read", ({ supabase }) => paymentsPage(supabase));
