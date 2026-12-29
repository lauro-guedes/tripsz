/**
 * As contas do painel, como combinadas no dicionário de métricas. Puro: sem banco e sem rede.
 * Os dias são os do Brasil.
 */
import { planMonthlyAmount } from "./plans";

const DAY = 86400000;
const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" });
/** Dia do Brasil: "2026-12-29". */
export const dayOf = (d = Date.now()) => fmt.format(new Date(d));
export const shiftDay = (day, n) => new Date(Date.parse(`${day}T12:00:00Z`) + n * DAY).toISOString().slice(0, 10);
export const lastDays = (count, end = dayOf()) => Array.from({ length: count }, (_, i) => shiftDay(end, i - count + 1));
export const monthOf = (d = Date.now()) => dayOf(d).slice(0, 7);
export const shiftMonth = (month, n) => { const [y, m] = month.split("-").map(Number); return new Date(Date.UTC(y, m - 1 + n, 15)).toISOString().slice(0, 7); };
const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
export const monthLabel = (month) => MONTHS[Number(month.slice(5, 7)) - 1];
export const dayLabel = (day) => `${day.slice(8, 10)} ${monthLabel(day).toLowerCase()}`;
/** Início do dia do Brasil em ISO (UTC-3). */
export const startOf = (day) => `${day}T03:00:00.000Z`;

export const ratio = (a, b, digits = 1) => (b > 0 ? Math.round((a / b) * 100 * 10 ** digits) / 10 ** digits : null);
/** Variação em % sobre o período anterior; null sem base. */
export const change = (now, before) => (before > 0 ? Math.round(((now - before) / before) * 1000) / 10 : null);
export const median = (list) => { if (!list.length) return null; const s = [...list].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export function countBy(list, key) { const m = new Map(); for (const x of list) { const k = key(x); if (k !== null && k !== undefined && k !== "") m.set(k, (m.get(k) || 0) + 1); } return m; }
export const top = (map, count = Infinity) => [...map.entries()].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0]))).slice(0, count);
export const uniq = (list) => new Set(list).size;
export const perDay = (dates, days) => { const c = countBy(dates, dayOf); return days.map((d) => c.get(d) || 0); };

/* ---------- assinaturas ---------- */
/** Vale agora? O Pix anual não renova sozinho: fica "active" no banco, mas só vale até o fim do período. */
export const isActiveSub = (s, today = dayOf()) => s.status === "active" && (!s.current_period_end || String(s.current_period_end).slice(0, 10) >= today);
/** Chegou a ser assinante? (pedido abandonado não conta) */
export const paidOnce = (s) => s.status === "active" || s.status === "paused" || (s.status === "cancelled" && !!(s.current_period_end || s.payment_method_id));
/** Dia em que deixou de valer, ou null se continua. */
function endedOn(s, today) {
  if (isActiveSub(s, today)) return null;
  if (s.status === "active") return String(s.current_period_end).slice(0, 10);
  return dayOf(s.updated_at || s.created_at);
}
/**
 * Movimento por mês, do mais antigo ao atual. É uma reconstrução a partir das datas de cada assinatura:
 * o banco não guarda o histórico de mudanças de status.
 */
export function subsByMonth(subs, months, today = dayOf()) {
  const real = subs.filter(paidOnce).map((s) => ({ from: dayOf(s.created_at), to: endedOn(s, today), value: planMonthlyAmount(s.plan) }));
  const at = (day) => real.filter((s) => s.from <= day && (!s.to || s.to > day));
  return months.map((m) => {
    const first = `${m}-01`, last = m === today.slice(0, 7) ? today : shiftDay(`${shiftMonth(m, 1)}-01`, -1);
    const start = at(shiftDay(first, -1)), end = at(last);
    const cancelled = real.filter((s) => s.to && s.to >= first && s.to <= last && s.from <= last).length;
    return { month: m, label: monthLabel(m), created: real.filter((s) => s.from >= first && s.from <= last).length, cancelled, subscribers: end.length, mrr: Math.round(end.reduce((a, s) => a + s.value, 0) * 100) / 100, churn: ratio(cancelled, start.length) };
  });
}

/* ---------- retenção ---------- */
/** Coortes por mês de cadastro: % que fez alguma ação exatamente 1, 7 e 30 dias depois. Só entra quem já completou o prazo. */
export function cohorts(users, actions, months, today = dayOf()) {
  const days = new Map();
  for (const a of actions) { if (!days.has(a.user)) days.set(a.user, new Set()); days.get(a.user).add(dayOf(a.at)); }
  const back = (list, d) => { const ripe = list.filter((u) => shiftDay(dayOf(u.createdAt), d) < today); return ratio(ripe.filter((u) => days.get(u.id)?.has(shiftDay(dayOf(u.createdAt), d))).length, ripe.length, 0); };
  return months.map((m) => { const list = users.filter((u) => monthOf(u.createdAt) === m); return { month: m, label: monthLabel(m), users: list.length, d1: back(list, 1), d7: back(list, 7), d30: back(list, 30) }; });
}
/** % dos novos que registraram o primeiro jogo em até 7 dias. */
export function activation(users, firstGame) {
  return ratio(users.filter((u) => firstGame.has(u.id) && new Date(firstGame.get(u.id)) - new Date(u.createdAt) <= 7 * DAY).length, users.length, 0);
}
/** user -> primeiro jogo registrado */
export function firstOf(games) { const m = new Map(); for (const g of games) if (!m.has(g.user_id) || g.created_at < m.get(g.user_id)) m.set(g.user_id, g.created_at); return m; }
export const activeBetween = (actions, from, to) => new Set(actions.filter((a) => a.at >= startOf(from) && a.at < startOf(shiftDay(to, 1))).map((a) => a.user));
