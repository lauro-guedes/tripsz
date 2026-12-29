import { adminGate, json, NO_STORE } from "@/lib/adminAuth";
import { logAudit } from "@/lib/adminAudit";
import { can, moduleByKey, seesEmail } from "@/lib/adminModules";
import { growth, overview, payments, paymentsPage, PERIODS, plansPage, revenue, usersPage } from "@/lib/adminReports";
import { toCsv } from "@/lib/csv";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";
const when = (d) => (d ? new Date(d).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "");
const num = (v) => (v === null || v === undefined ? "sem dados" : String(v).replace(".", ","));
const STATE = { active: "Ativo", blocked: "Bloqueado", ending: "Cancela", unconfirmed: "E-mail não confirmado" }, SUB = { active: "Ativa", ending: "Cancela em breve", failed: "Falha", pending: "Pendente", ended: "Encerrada" }, PAY = { paid: "Pago", refused: "Recusado", pending: "Pendente", refunded: "Reembolsado", cancelled: "Cancelado" };

// Cada módulo: o que sai no arquivo, com as mesmas contas da tela.
const FILES = {
  async painel(db, _f, role) {
    const d = await overview(db, { seesMoney: can(role, "receita"), seesPayments: false, seesGames: false, seesModeration: can(role, "moderacao") });
    return { header: ["Métrica", "Valor"], rows: [["Usuários", d.users.total], ["Novos em 7 dias", d.users.week], ["Ativos hoje", d.dau.value], ["Check-ins hoje", d.checkins.today], ["Assinantes", d.subscribers.value], ...(d.money ? [["MRR (R$)", num(d.money.mrr)], ["Churn mensal (%)", num(d.money.churn)]] : []), ["Publicações hoje", d.posts.today], ["Cota da API (%)", num(d.quota.percent)], ...d.checkins.days.map((x) => [`Check-ins em ${x.label}`, x.value])] };
  },
  async crescimento(db, f) {
    const d = await growth(db, f.period);
    return { note: PERIODS[d.period], header: ["Grupo", "Item", "Valor", "%"], rows: [["Resumo", "Novos usuários", d.joined.value, ""], ["Resumo", "Ativação em 7 dias", "", num(d.activation.value)], ["Resumo", "Retenção D30", "", num(d.d30.value)], ["Resumo", "Stickiness", "", num(d.stickiness)], ...d.series.map((x) => ["Novos usuários", x.label, x.value, ""]), ...d.funnel.map((x) => ["Funil", x.label, x.value, num(x.share)]), ...d.cohorts.flatMap((c) => [["Coorte", `${c.label} novos`, c.users, ""], ["Coorte", `${c.label} D1`, "", num(c.d1)], ["Coorte", `${c.label} D7`, "", num(c.d7)], ["Coorte", `${c.label} D30`, "", num(c.d30)]]), ...d.usage.map((x) => ["Uso por recurso", x.label, "", num(x.share)])] };
  },
  async receita(db) {
    const d = await revenue(db);
    return { header: ["Mês", "Novos", "Cancelados", "Assinantes", "MRR (R$)", "Variação (%)", "Churn (%)"], rows: d.months.map((m) => [m.month, m.created, m.cancelled, m.subscribers, num(m.mrr), num(m.change), num(m.churn)]) };
  },
  async usuarios(db, f, role) {
    const mail = seesEmail(role), { rows } = await usersPage(db, { filter: f.filter, q: f.q, withEmail: mail });
    return { header: ["Nome", "Usuário", ...(mail ? ["E-mail"] : []), "Nível", "XP", "Estádios", "Plano", "Cadastro", "Último acesso", "Status"], rows: rows.map((r) => [r.name, r.username ? `@${r.username}` : "", ...(mail ? [r.email] : []), r.level, r.xp, r.stadiums, r.plan === "annual" ? "Anual" : r.plan ? "Mensal" : "", when(r.createdAt), when(r.seen), STATE[r.status]]) };
  },
  async planos(db) {
    const { rows } = await plansPage(db);
    return { header: ["Usuário", "Plano", "Origem", "Início", "Válida até", "Status"], rows: rows.map((r) => [r.name, r.plan, r.origin, when(r.start), r.next || "", SUB[r.state]]) };
  },
  async pagamentos(db) {
    if ((await payments(db)).state !== "ok") throw new Error("O Mercado Pago não respondeu, então não há cobranças para exportar.");
    const { rows } = await paymentsPage(db);
    return { header: ["Data", "Pagamento", "Usuário", "Valor (R$)", "Meio", "Origem", "Status", "Motivo"], rows: rows.map((r) => [when(r.at), r.id, r.name, num(r.amount), r.method, "Mercado Pago", PAY[r.status], r.why || ""]) };
  },
};

/** POST /api/admin/export { module, ...filtros } — CSV de uma tela. Quem exportou e com qual filtro fica na auditoria. */
export async function POST(request) {
  const body = await request.json().catch(() => ({})), key = Object.hasOwn(FILES, body?.module) ? body.module : null;
  if (!key) return json({ error: "Exportação desconhecida." }, 400);
  const gate = await adminGate(request, key);
  if (gate.response) return gate.response;
  try {
    const db = supabaseAdmin(), filters = { filter: String(body.filter || "").slice(0, 20), q: String(body.q || "").slice(0, 60), period: String(body.period || "").slice(0, 4) };
    const file = await FILES[key](db, filters, gate.role);
    await logAudit(db, request, gate, { category: "exportacoes", action: "Exportou CSV", target: [moduleByKey(key).label, file.note, filters.filter && filters.filter !== "all" ? filters.filter : ""].filter(Boolean).join(" · "), details: { ...filters, linhas: file.rows.length } });
    return new Response(toCsv(file.header, file.rows), { headers: { ...NO_STORE, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${key}.csv"` } });
  } catch (e) {
    console.error("[admin/export]", key, e.message);
    return json({ error: /auditoria|Mercado Pago/.test(e.message) ? e.message : "Não foi possível gerar o arquivo." }, 500);
  }
}
