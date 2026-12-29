import { adminGate } from "@/lib/adminAuth";
import { logAudit } from "@/lib/adminAudit";
import { supabaseAdmin } from "@/lib/supabase";
import { pickTestGames, runRefresh } from "@/lib/broadcastJob";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
const NO_STORE = { "Cache-Control": "private, no-store" };
const json = (body, status = 200) => Response.json(body, { status, headers: NO_STORE });

/**
 * Teste do admin: GET /api/admin/broadcasts-test?scope=brasil|europa&days=2&save=0|1
 * Pergunta ao Gemini os próximos jogos da faixa (uma leva) e mostra TUDO: o pedido, a resposta crua, as fontes, o que foi aceito e por que cada
 * recusado foi recusado. Com save=1 guarda o que passou na validação; sem isso, só mostra.
 */
export async function GET(request) {
  const gate = await adminGate(request, "jogos", "write");
  if (gate.response) return gate.response;
  const q = new URL(request.url).searchParams;
  const scope = q.get("scope") === "europa" ? "europa" : "brasil";
  try {
    const supabase = supabaseAdmin();
    const ids = await pickTestGames(supabase, { scope, days: Number(q.get("days")) || 2 });
    if (ids.length === 0) return json({ ok: true, none: true, message: "Nenhum jogo dessa faixa nos próximos dias." });
    const save = q.get("save") === "1";
    if (save) await logAudit(supabase, request, gate, { category: "jogos", action: "Buscou e salvou transmissões", target: scope === "brasil" ? "Jogos do Brasil" : "Europa e Libertadores" });
    const r = await runRefresh(supabase, { ids, apiKey: process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL || undefined, force: true, admin: true, dryRun: !save });
    return json(r);
  } catch {
    return json({ error: "Não foi possível concluir agora." }, 500);
  }
}
