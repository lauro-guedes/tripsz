/** Serviços de fora, só consulta: cota da API-Football e cobranças do Mercado Pago. SÓ no servidor. Nunca altera nada lá. */
import { cached } from "./adminData";
import { dayOf, shiftDay, startOf } from "./adminMetrics";
import { mpFetch } from "./mpServer";

/** Cota do dia. A consulta de situação da conta não gasta cota. Devolve { state: "ok"|"off"|"error", used, limit, percent, plan }. */
export const footballQuota = () => cached("quota", 600, async () => {
  if (!process.env.FOOTBALL_API_KEY) return { state: "off" };
  try {
    const res = await fetch("https://v3.football.api-sports.io/status", { headers: { "x-apisports-key": process.env.FOOTBALL_API_KEY }, cache: "no-store", signal: AbortSignal.timeout(6000) });
    const { response } = await res.json();
    const used = response?.requests?.current, limit = response?.requests?.limit_day;
    if (!res.ok || !limit) return { state: "error" };
    return { state: "ok", used, limit, percent: Math.round((used / limit) * 100), plan: response.subscription?.plan || null };
  } catch { return { state: "error" }; }
});

const STATUS = { approved: "paid", rejected: "refused", pending: "pending", in_process: "pending", authorized: "pending", in_mediation: "pending", refunded: "refunded", charged_back: "refunded", cancelled: "cancelled" };
const METHOD = { bank_transfer: "Pix", credit_card: "Cartão", debit_card: "Cartão", prepaid_card: "Cartão", account_money: "Saldo", ticket: "Boleto" };
const WHY = { cc_rejected_insufficient_amount: "Saldo insuficiente", cc_rejected_bad_filled_date: "Cartão expirado", cc_rejected_card_disabled: "Cartão desativado", cc_rejected_high_risk: "Suspeita de fraude", cc_rejected_blacklist: "Suspeita de fraude", cc_rejected_call_for_authorize: "Banco pediu autorização" };

/**
 * Cobranças dos últimos 62 dias feitas pelo site: { state, rows }. Só as que são de alguém do projeto
 * (a conta do Mercado Pago pode ter outras). `ids`: contas existentes; `known`: pagamentos já gravados aqui.
 */
export const mpPayments = (ids, known) => cached("payments", 300, async () => {
  if (!process.env.MERCADOPAGO_ACCESS_TOKEN) return { state: "off", rows: [] };
  try {
    const rows = [];
    const base = `/v1/payments/search?sort=date_created&criteria=desc&range=date_created&begin_date=${encodeURIComponent(startOf(shiftDay(dayOf(), -62)))}&end_date=${encodeURIComponent(new Date().toISOString())}&limit=100`;
    for (let offset = 0; offset < 5000; offset += 100) {
      const { results = [], paging } = await mpFetch(`${base}&offset=${offset}`, { cache: "no-store", signal: AbortSignal.timeout(8000) });
      rows.push(...results);
      if (results.length < 100 || rows.length >= (paging?.total || 0)) break;
    }
    return {
      state: "ok",
      rows: rows.filter((p) => ids.has(p.external_reference) || ids.has(p.metadata?.user_id) || known.has(String(p.id))).map((p) => ({
        id: String(p.id), user: ids.has(p.external_reference) ? p.external_reference : ids.has(p.metadata?.user_id) ? p.metadata.user_id : known.get(String(p.id)),
        at: p.date_created, amount: p.transaction_amount, method: METHOD[p.payment_type_id] || p.payment_type_id || "—", status: STATUS[p.status] || "pending",
        why: p.status === "rejected" ? WHY[p.status_detail] || "Outros" : null,
      })),
    };
  } catch (e) {
    console.error("[admin/pagamentos] Mercado Pago:", e.message);
    return { state: "error", rows: [] };
  }
});
