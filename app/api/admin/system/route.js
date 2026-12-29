import { payments, loadImports } from "@/lib/adminReports";
import { footballQuota } from "@/lib/adminExternal";
import { adminRoute, must } from "@/lib/adminRoute";
import { can } from "@/lib/adminModules";

export const dynamic = "force-dynamic";
const DAY = 86400000;
const BROADCAST = { auth: "chave do Gemini recusada", quota: "limite de uso do Gemini", timeout: "o Gemini demorou demais", blocked: "o Gemini recusou o pedido" };

/** GET /api/admin/system — só o que dá para saber de verdade daqui. Nunca devolve chave nem valor de variável, só se existe. */
export const GET = adminRoute("sistema", "read", async ({ supabase, gate }) => {
  const started = Date.now();
  must(await supabase.from("profiles").select("user_id").limit(1));
  const dbMs = Date.now() - started;
  const [quota, imports, runs, pay] = await Promise.all([
    footballQuota(), loadImports(supabase),
    supabase.from("broadcast_runs").select("id, kind, started_at, finished_at, error, accepted, asked").gte("started_at", new Date(Date.now() - 7 * DAY).toISOString()).order("started_at", { ascending: false }).limit(200).then(must),
    can(gate.role, "pagamentos") ? payments(supabase) : null,
  ]);
  const late = imports.filter((i) => i.state === "late"), failed = runs.filter((r) => r.error), has = (k) => !!process.env[k];
  const s = (name, state, line, sub) => ({ name, state, line, sub });
  const services = [
    quota.state === "ok" ? s("API-Football", quota.percent >= 85 || late.length ? "warn" : "ok", `Cota ${quota.percent}% do dia`, late.length ? `${late.length} ${late.length === 1 ? "campeonato" : "campeonatos"} sem atualizar` : `Plano ${quota.plan || "—"}`) : s("API-Football", quota.state === "off" ? "off" : "warn", quota.state === "off" ? "Sem chave neste ambiente" : "Não respondeu agora", "Importação de jogos"),
    s("Supabase", dbMs > 1500 ? "warn" : "ok", `Banco respondeu em ${dbMs} ms`, "Espaço e backups: no painel do Supabase"),
    !pay || pay.state === "ok" ? s("Mercado Pago", "ok", "Consulta de cobranças respondendo", `${pay?.rows.length ?? 0} cobranças em 62 dias`) : s("Mercado Pago", pay.state === "off" ? "off" : "warn", pay.state === "off" ? "Sem chave neste ambiente" : "Não respondeu agora", "Assinaturas do site"),
    has("REVENUECAT_SECRET_API_KEY") ? s("RevenueCat", "ok", "Chave configurada", "Assinaturas das lojas chegam por aviso") : s("RevenueCat", "off", "Não configurado", "Assinaturas das lojas"),
    process.env.VERCEL_ENV ? s("Vercel", "ok", `Versão ${(process.env.VERCEL_GIT_COMMIT_SHA || "").slice(0, 7) || "—"} no ar`, process.env.VERCEL_ENV === "production" ? "Produção" : "Prévia") : s("Vercel", "off", "Fora da Vercel", "Ambiente local"),
    s("Envio de e-mail", "off", "Não configurado", "Só os e-mails de conta, pelo Supabase"),
  ];
  const errors = new Map();
  for (const r of failed) { const k = r.error; const e = errors.get(k) || { at: r.started_at, origin: "Transmissões", message: BROADCAST[k] || "falha na busca de transmissões", times: 0 }; e.times++; errors.set(k, e); }
  for (const i of late) errors.set(i.id, { at: i.at, origin: "Importação", message: `${i.name} parou de atualizar`, times: 1 });
  const last = runs[0], newest = imports[0];
  const tasks = [
    { name: "Importar jogos", every: "diária 06:00", at: newest?.at || null, state: !newest ? "none" : late.length ? "fail" : "ok" },
    { name: "Buscar transmissões", every: "quando alguém abre os jogos", at: last?.started_at || null, state: !last ? "none" : last.error ? "fail" : "ok" },
  ];
  return { dbMs, failing: tasks.filter((t) => t.state === "fail").length, services, errors: [...errors.values()].sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 20), tasks };
});
