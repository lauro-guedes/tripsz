/** Molde das rotas do painel: porteiro, erros e resposta. SÓ no servidor. */
import { adminGate, isMissingTable, json } from "./adminAuth";
import { supabaseAdmin } from "./supabase";

/** Erro com texto para a pessoa ver. */
export class UserError extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}
export const PENDING_MESSAGE = "Esta área ainda depende de uma tabela que não foi criada no banco.";
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * export const GET = adminRoute("usuarios", "read", async ({ gate, supabase, query, body, params, request }) => ({...}))
 * O que `run` devolve vira a resposta (ou uma Response pronta).
 */
export const adminRoute = (moduleKey, level, run) => async (request, ctx) => {
  const gate = await adminGate(request, moduleKey, level);
  if (gate.response) return gate.response;
  try {
    const query = Object.fromEntries(new URL(request.url).searchParams);
    const body = request.method === "GET" ? {} : (await request.json().catch(() => null)) || {};
    const out = await run({ request, gate, query, body, params: ctx?.params || {}, supabase: supabaseAdmin() });
    return out instanceof Response ? out : json(out ?? { ok: true });
  } catch (e) {
    if (e instanceof UserError) return json({ error: e.message }, e.status);
    if (isMissingTable(e) || e?.code === "PGRST202") return json({ error: PENDING_MESSAGE }, 503);
    console.error(`[admin/${moduleKey}]`, e?.code || "", e?.message);
    return json({ error: /auditoria/i.test(e?.message || "") ? e.message : "Não foi possível concluir agora." }, 500);
  }
};

/** Resultado do Supabase: devolve os dados ou lança o erro. */
export const must = ({ data, error }) => { if (error) throw error; return data; };
/** Lê uma tabela que pode ainda não existir (migração pendente): { rows, pending }. */
export function optional({ data, error }) {
  if (isMissingTable(error)) return { rows: [], pending: true };
  if (error) throw error;
  return { rows: data || [], pending: false };
}
/** Motivo obrigatório das ações sensíveis. */
export function needReason(reason) {
  const v = String(reason || "").replace(/\s+/g, " ").trim().slice(0, 500);
  if (v.length < 3) throw new UserError("Escreva o motivo.");
  return v;
}
export const text = (v, max) => String(v ?? "").trim().slice(0, max);
