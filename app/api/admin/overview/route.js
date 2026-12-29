import { can } from "@/lib/adminModules";
import { overview } from "@/lib/adminReports";
import { adminRoute } from "@/lib/adminRoute";

export const dynamic = "force-dynamic";

/** GET /api/admin/overview — números do dia. Dinheiro, pagamentos e denúncias só para quem tem acesso a essas áreas. */
export const GET = adminRoute("painel", "read", ({ supabase, gate }) => overview(supabase, { seesMoney: can(gate.role, "receita"), seesPayments: can(gate.role, "pagamentos"), seesGames: can(gate.role, "jogos"), seesModeration: can(gate.role, "moderacao") }));
