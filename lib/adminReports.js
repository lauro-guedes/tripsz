/** Os números de cada tela do painel. SÓ no servidor. As exportações usam as mesmas funções. */
import { REPORT_REASONS } from "./social";
import { countryLabelFromApi, LEAGUE_META } from "./calendarCore";
import { countryCodeFromName } from "./cities";
import { computeTier, XP_TIERS } from "./fanLevels";
import { footballQuota, mpPayments } from "./adminExternal";
import { cached, loadActions, loadGames, loadPeople, loadPosts, loadReports, loadSaved, loadSubs, loadTrips, loadUsers, readAll } from "./adminData";
import { activation, activeBetween, change, cohorts, countBy, dayLabel, dayOf, firstOf, isActiveSub, lastDays, monthLabel, monthOf, paidOnce, perDay, ratio, shiftDay, shiftMonth, startOf, subsByMonth, top, uniq } from "./adminMetrics";
import { planMonthlyAmount } from "./plans";
import { optional } from "./adminRoute";
import { stadiumIdentity } from "./stadiumAlias";
import { xpBreakdown } from "./xpRules";

const HOUR = 3600000;
const between = (list, from, to, key = "created_at") => list.filter((x) => x[key] && x[key] >= startOf(from) && x[key] < startOf(shiftDay(to, 1)));
const money = (v) => Math.round(v * 100) / 100;
/** "Marcos Ribeiro" -> "Marcos R." */
export const short = (name) => { const p = String(name || "Alguém").trim().split(/\s+/); return p.length > 1 && !p[0].startsWith("@") ? `${p[0]} ${p[p.length - 1][0].toUpperCase()}.` : p[0]; };

/* ---------- pagamentos ---------- */
export async function payments(supabase) {
  const [users, subs] = await Promise.all([loadUsers(supabase), loadSubs(supabase)]);
  return mpPayments(new Set(users.map((u) => u.id)), new Map(subs.filter((s) => s.mercadopago_payment_id).map((s) => [String(s.mercadopago_payment_id), s.user_id])));
}

/* ---------- moderação ---------- */
const URGENT = new Set(["nudez", "violencia"]);
export const REASON = Object.fromEntries(REPORT_REASONS.map((r) => [r.id, r.label]));
/** Um caso por alvo: junta todas as denúncias da mesma coisa. */
export const loadCases = (supabase) => cached("cases", 15, async () => {
  const [reports, reviews] = await Promise.all([loadReports(supabase), supabase.from("moderation_reviews").select("*").then(optional)]);
  const review = new Map(reviews.rows.map((r) => [`${r.target_type}:${r.target_id}`, r]));
  const cases = new Map();
  for (const r of [...reports].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    const open = r.status === "open";
    const key = `${r.target_type}:${r.target_id}:${open ? "open" : r.reviewed_at || r.id}`;
    if (!cases.has(key)) cases.set(key, { id: r.id, type: r.target_type, target: r.target_id, open, status: r.status, openedAt: r.created_at, decidedAt: r.reviewed_at, reports: [] });
    cases.get(key).reports.push(r);
  }
  return [...cases.values()].map((c) => {
    const hours = (Date.now() - new Date(c.openedAt)) / HOUR;
    const urgent = c.reports.some((r) => URGENT.has(r.reason));
    const asked = c.open ? review.get(`${c.type}:${c.target}`) || null : null;
    return { ...c, number: c.id.slice(0, 6).toUpperCase(), reason: top(countBy(c.reports, (r) => r.reason), 1)[0][0], hours, late: c.open && hours > 24, review: asked, priority: !c.open ? null : hours > 24 || c.reports.length >= 3 || urgent ? "alta" : c.reports.length > 1 || hours > 6 ? "media" : "baixa" };
  });
});

/* ---------- calendário ---------- */
/** Situação da última importação de cada campeonato. A rotina é diária: mais de 36 h sem atualizar é atraso. Temporada ainda sem jogos não conta. */
export const loadImports = (supabase) => cached("imports", 60, async () => {
  const [logs, names] = await Promise.all([
    readAll(() => supabase.from("calendar_sync_log").select("league_id, season, fetched_at, covers_until, total, kept").order("league_id").order("season")),
    cached("leagues", 3600, async () => { const rows = await readAll(() => supabase.from("fixtures_calendar").select("league_id, league_name, league_country, fixture_id").order("fixture_id")); return new Map(rows.map((r) => [r.league_id, r.league_country && r.league_country !== "World" ? `${r.league_name} (${countryLabelFromApi(r.league_country, countryCodeFromName) || r.league_country})` : r.league_name])); }),
  ]);
  return logs.map((l) => ({ id: `${l.league_id}-${l.season}`, league: l.league_id, name: names.get(l.league_id) || `Campeonato ${l.league_id}`, season: l.season, at: l.fetched_at, until: l.covers_until, total: l.total, kept: l.kept, state: !LEAGUE_META[l.league_id] || !l.total ? "empty" : !l.fetched_at || Date.now() - new Date(l.fetched_at) > 36 * HOUR ? "late" : l.kept < l.total ? "partial" : "ok" })).sort((a, b) => String(b.at).localeCompare(String(a.at)));
});
export const activeLeagues = () => Object.keys(LEAGUE_META).map(Number);

/* ---------- 01 painel ---------- */
export async function overview(supabase, { seesMoney, seesPayments, seesGames, seesModeration }) {
  const today = dayOf(), yesterday = shiftDay(today, -1), week = shiftDay(today, -6), days = lastDays(30);
  const [all, games, posts, subs, actions, cases, quota, imports, pay] = await Promise.all([
    loadPeople(supabase), loadGames(supabase), loadPosts(supabase), loadSubs(supabase), loadActions(supabase), loadCases(supabase), footballQuota(),
    loadImports(supabase), seesPayments ? payments(supabase) : null,
  ]);
  const users = all.filter((u) => u.confirmed), byId = new Map(all.map((u) => [u.id, u]));
  const active = subs.filter((s) => isActiveSub(s)), months = subsByMonth(subs, [shiftMonth(monthOf(), -1), monthOf()]), [before, now] = months;
  const checkins = perDay(games.map((g) => g.created_at), days), postsToday = between(posts, today, today).filter((p) => !p.deleted_at);
  const reported = new Set(cases.filter((c) => c.open && c.type === "post").map((c) => c.target)), open = cases.filter((c) => c.open), late = open.filter((c) => c.late).length;
  const dau = activeBetween(actions, today, today).size, joined = between(users, week, today, "createdAt").length;

  const alerts = [];
  if (seesModeration && open.length) alerts.push({ tone: late ? "red" : "amber", tag: late ? "Urgente" : "Atenção", title: `${open.length} ${open.length === 1 ? "denúncia aberta" : "denúncias abertas"}`, text: late ? `${late} há mais de 24 horas` : "dentro do prazo de 24 horas", href: "/admin/moderacao" });
  const behind = imports.filter((i) => i.state === "late");
  if (seesGames && behind.length) alerts.push({ tone: "amber", tag: "Atenção", title: behind.length === 1 ? `${behind[0].name} sem atualizar` : `${behind.length} campeonatos sem atualizar`, text: "há mais de 36 horas", href: "/admin/jogos" });
  const refused = (pay?.rows || []).filter((p) => p.status === "refused" && dayOf(p.at) === today).length;
  if (refused) alerts.push({ tone: "amber", tag: "Atenção", title: `${refused} ${refused === 1 ? "pagamento recusado" : "pagamentos recusados"} hoje`, text: "no Mercado Pago", href: "/admin/pagamentos" });
  if (quota.state === "ok" && quota.percent >= 85) alerts.push({ tone: "amber", tag: "Atenção", title: `Cota da API-Football em ${quota.percent}%`, text: `${quota.used} de ${quota.limit} chamadas hoje`, href: seesGames ? "/admin/jogos" : null });

  // O que aconteceu, montado a partir dos registros de cada área.
  const who = (id) => short(byId.get(id)?.name);
  const recent = [
    ...users.map((u) => ({ at: u.createdAt, name: u.name, text: `${short(u.name)} criou a conta` })),
    ...(seesMoney || seesPayments ? subs.filter(paidOnce).flatMap((s) => [{ at: s.created_at, name: byId.get(s.user_id)?.name, text: `${who(s.user_id)} assinou o Passaporte ${s.plan === "annual" ? "anual" : "mensal"}` }, ...(s.status === "cancelled" ? [{ at: s.updated_at, name: byId.get(s.user_id)?.name, text: `${who(s.user_id)} cancelou o plano` }] : [])]) : []),
    ...games.map((g) => ({ at: g.created_at, name: byId.get(g.user_id)?.name, text: `${who(g.user_id)} registrou ${g.stadium || "um jogo"}` })),
    ...posts.filter((p) => !p.deleted_at).map((p) => ({ at: p.created_at, name: byId.get(p.author_id)?.name, text: `${who(p.author_id)} ${p.kind === "checkin" ? "fez check-in" : "publicou"}${p.stadium_name ? ` em ${p.stadium_name}` : ""}` })),
    ...(seesModeration ? cases.map((c) => ({ at: c.openedAt, name: "Denúncia", text: `Denúncia aberta em ${{ post: "uma publicação", comment: "um comentário", profile: "um perfil" }[c.type]}` })) : []),
    ...(pay?.rows || []).filter((p) => p.status === "refused").map((p) => ({ at: p.at, name: byId.get(p.user)?.name, text: `Pagamento de ${who(p.user)} recusado` })),
  ].filter((x) => x.at).sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 5);

  const weekGames = between(games, week, today);
  const spots = new Map();
  for (const g of weekGames.filter((x) => x.stadium)) { const { key, label } = stadiumIdentity(g.stadium); const s = spots.get(key) || { name: label, city: g.city, count: 0 }; s.count++; spots.set(key, s); }
  const perUser = perDay(users.map((u) => u.createdAt), lastDays(14));
  return {
    alerts, recent,
    users: { total: users.length, week: joined }, dau: { value: dau, share: ratio(dau, users.length, 0) },
    checkins: { today: checkins[29], change: change(checkins[29], checkins[28]), average: Math.round(checkins.reduce((a, b) => a + b, 0) / 30), days: days.map((d, i) => ({ label: dayLabel(d), value: checkins[i] })) },
    subscribers: { value: active.length, share: ratio(active.length, users.length) },
    money: seesMoney ? { mrr: money(active.reduce((a, s) => a + planMonthlyAmount(s.plan), 0)), change: change(now.mrr, before.mrr), churn: now.churn, churnBefore: before.churn } : null,
    posts: { today: postsToday.length, reported: postsToday.filter((p) => reported.has(p.id)).length }, quota,
    stadiums: [...spots.values()].sort((a, b) => b.count - a.count).slice(0, 5),
    newUsers: lastDays(14).map((d, i) => ({ label: dayLabel(d), value: perUser[i] })),
  };
}

/* ---------- 02 crescimento ---------- */
export const PERIODS = { 7: "7 dias", 30: "30 dias", 90: "90 dias", 365: "12 meses" };
export async function growth(supabase, period) {
  const size = PERIODS[period] ? Number(period) : 30, today = dayOf(), from = shiftDay(today, 1 - size), prevTo = shiftDay(from, -1), prevFrom = shiftDay(prevTo, 1 - size);
  const [all, games, subs, actions, saved, trips] = await Promise.all([loadPeople(supabase), loadGames(supabase), loadSubs(supabase), loadActions(supabase), loadSaved(supabase), loadTrips(supabase)]);
  const users = all.filter((u) => u.confirmed), first = firstOf(games);
  const fresh = between(users, from, today, "createdAt"), older = between(users, prevFrom, prevTo, "createdAt");
  // Ativação só vale para quem já teve os 7 dias.
  const ripe = (list) => list.filter((u) => Date.now() - new Date(u.createdAt) >= 7 * 86400000);
  const months = Array.from({ length: 6 }, (_, i) => shiftMonth(monthOf(), i - 5)), table = cohorts(users, actions, months);
  const retained = cohorts(users, actions, [shiftMonth(monthOf(), -2)]);
  const mau = activeBetween(actions, shiftDay(today, -29), today), dau = activeBetween(actions, today, today);
  const paid = new Set(subs.filter(paidOnce).map((s) => s.user_id)), step = (list) => ({ value: list.length, share: ratio(list.length, fresh.length, 0) });
  const month = (list, key = "created_at") => between(list, shiftDay(today, -29), today, key);
  const acts = actions.filter((a) => a.at >= startOf(shiftDay(today, -29)));
  const people = new Set([...mau, ...month(saved).map((s) => s.user_id), ...month(trips).map((t) => t.user_id)]);
  const use = (ids) => ratio(uniq(ids), people.size, 0);
  const daily = size <= 90 ? lastDays(size) : null, counts = daily && perDay(users.map((u) => u.createdAt), daily);
  const byMonth = !daily && Array.from({ length: 12 }, (_, i) => shiftMonth(monthOf(), i - 11));
  const places = countBy(users.filter((u) => u.country), (u) => u.country);
  return {
    period: size,
    joined: { value: fresh.length, change: change(fresh.length, older.length) },
    activation: { value: activation(ripe(fresh), first), before: activation(ripe(older), first) },
    d30: { value: retained[0].d30, label: retained[0].label },
    stickiness: ratio(dau.size, mau.size, 0), dau: dau.size, mau: mau.size,
    series: daily ? daily.map((d, i) => ({ label: dayLabel(d), value: counts[i] })) : byMonth.map((m) => ({ label: `${monthLabel(m)}/${m.slice(2, 4)}`, value: users.filter((u) => monthOf(u.createdAt) === m).length })),
    funnel: [["Cadastro", step(fresh)], ["Perfil completo", step(fresh.filter((u) => u.username))], ["1º check-in", step(fresh.filter((u) => u.games >= 1))], ["3 ou mais check-ins", step(fresh.filter((u) => u.games >= 3))], ["Assinou o plano", step(fresh.filter((u) => paid.has(u.id)))]].map(([label, s]) => ({ label, ...s })),
    cohorts: table,
    usage: [["Check-in em estádio", use(acts.filter((a) => a.kind === "checkin").map((a) => a.user))], ["Curtidas e comentários", use(acts.filter((a) => a.kind === "touch").map((a) => a.user))], ["Salvar jogos do calendário", use(month(saved).map((s) => s.user_id))], ["Publicar foto", use(acts.filter((a) => a.kind === "photo").map((a) => a.user))], ["Ranking entre amigos", null], ["Roteiros", use(month(trips).map((t) => t.user_id))]].map(([label, share]) => ({ label, share })),
    countries: top(places, 4).map(([name, count]) => ({ name, share: ratio(count, users.length, 0) })), noCountry: ratio(users.filter((u) => !u.country).length, users.length, 0),
  };
}

/* ---------- 03 receita ---------- */
const ORIGIN = { apple: "App Store", google: "Google Play" };
export const originOf = (s) => ORIGIN[s.payment_method_id] || "Mercado Pago";
export async function revenue(supabase) {
  const [people, subs, actions, pay] = await Promise.all([loadPeople(supabase), loadSubs(supabase), loadActions(supabase), payments(supabase)]);
  const active = subs.filter((s) => isActiveSub(s)), mrr = money(active.reduce((a, s) => a + planMonthlyAmount(s.plan), 0));
  const months = subsByMonth(subs, Array.from({ length: 6 }, (_, i) => shiftMonth(monthOf(), i - 5)));
  const now = months[5], before = months[4], arppu = active.length ? money(mrr / active.length) : null;
  const today = dayOf(), mau = activeBetween(actions, shiftDay(today, -29), today).size;
  const tried = pay.rows.filter((p) => ["paid", "refused", "refunded"].includes(p.status) && p.at >= startOf(shiftDay(today, -29)));
  const share = (count) => ({ value: count, share: ratio(count, active.length, 0) });
  return {
    mrr, arr: money(mrr * 12), mrrChange: change(now.mrr, before.mrr), subscribers: active.length, net: now.subscribers - before.subscribers,
    churn: now.churn, churnBefore: before.churn, arppu, ltv: arppu && now.churn ? money(arppu / (now.churn / 100)) : null,
    conversion: ratio(now.created, mau), failure: pay.state === "ok" ? ratio(tried.filter((p) => p.status === "refused").length, tried.length) : null, payState: pay.state,
    months: months.map((m, i) => ({ ...m, change: i ? change(m.mrr, months[i - 1].mrr) : null })),
    newPerMonth: Math.round(months.reduce((a, m) => a + m.created, 0) / 6), users: people.length,
    mix: { monthly: share(active.filter((s) => s.plan !== "annual").length), annual: share(active.filter((s) => s.plan === "annual").length), origins: ["Mercado Pago", "App Store", "Google Play"].map((name) => ({ name, ...share(active.filter((s) => originOf(s) === name).length) })) },
  };
}

/* ---------- 04 usuários ---------- */
export const levelOf = (xp) => computeTier(xp).name;
export function userStatus(p) { return p.blocked ? "blocked" : p.ending ? "ending" : p.confirmed ? "active" : "unconfirmed"; }
export async function usersPage(supabase, { filter, q, withEmail }) {
  const people = await loadPeople(supabase), confirmed = people.filter((p) => p.confirmed), week = Date.now() - 7 * 86400000, month = Date.now() - 30 * 86400000;
  const isNew = (p) => new Date(p.createdAt) >= week, plain = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const needle = plain(q).trim().replace(/^@/, "");
  const pass = { plan: (p) => p.active || p.ending, free: (p) => !p.active && !p.ending, blocked: (p) => p.blocked, new: isNew }[filter] || (() => true);
  const rows = people.filter(pass).filter((p) => !needle || plain(p.name).includes(needle) || plain(p.username).includes(needle) || (withEmail && plain(p.email).includes(needle))).sort((a, b) => String(b.seen || "").localeCompare(String(a.seen || "")) || b.createdAt.localeCompare(a.createdAt));
  const active = confirmed.filter((p) => p.active).length, idle = confirmed.filter((p) => !p.seen || new Date(p.seen) < month).length;
  return {
    kpis: { total: confirmed.length, week: confirmed.filter(isNew).length, plan: active, planShare: ratio(active, confirmed.length), idle, idleShare: ratio(idle, confirmed.length, 0), blocked: people.filter((p) => p.blocked).length },
    rows: rows.map((p) => ({ id: p.id, name: p.name, username: p.username, email: withEmail ? p.email : null, level: levelOf(p.xp), xp: p.xp, stadiums: p.stadiums, plan: p.plan, seen: p.seen, status: userStatus(p), createdAt: p.createdAt })),
  };
}

/* ---------- 14 planos ---------- */
export async function plansPage(supabase) {
  const [people, subs, pay] = await Promise.all([loadPeople(supabase), loadSubs(supabase), payments(supabase)]);
  const byId = new Map(people.map((p) => [p.id, p])), today = dayOf(), refunded = new Set(pay.rows.filter((p) => p.status === "refunded").map((p) => p.user));
  const stateOf = (s) => (isActiveSub(s) ? "active" : s.status === "cancelled" && s.current_period_end && String(s.current_period_end).slice(0, 10) >= today && paidOnce(s) ? "ending" : s.status === "paused" ? "failed" : s.status === "pending" ? "pending" : "ended");
  const rows = [...subs].sort((a, b) => b.created_at.localeCompare(a.created_at)).map((s) => { const state = stateOf(s); return { id: s.id, user: s.user_id, name: byId.get(s.user_id)?.name || "Conta removida", plan: s.plan === "annual" ? "Anual" : "Mensal", origin: originOf(s), start: s.created_at, next: state === "active" || state === "ending" ? s.current_period_end : null, state, refunded: refunded.has(s.user_id) }; });
  const active = subs.filter((s) => isActiveSub(s)), annual = active.filter((s) => s.plan === "annual").length, ending = rows.filter((r) => r.state === "ending").length;
  const [before, now] = subsByMonth(subs, [shiftMonth(monthOf(), -1), monthOf()]);
  return { kpis: { active: active.length, net: now.subscribers - before.subscribers, monthly: active.length - annual, annual, monthlyShare: ratio(active.length - annual, active.length, 0), annualShare: ratio(annual, active.length, 0), ending, endingShare: ratio(ending, active.length + ending, 0) }, rows };
}

/* ---------- 15 pagamentos ---------- */
export async function paymentsPage(supabase) {
  const [people, subs, pay] = await Promise.all([loadPeople(supabase), loadSubs(supabase), payments(supabase)]);
  const byId = new Map(people.map((p) => [p.id, p])), month = pay.rows.filter((p) => monthOf(p.at) === monthOf());
  const tried = month.filter((p) => ["paid", "refused", "refunded"].includes(p.status)), refused = month.filter((p) => p.status === "refused");
  // Recuperada: a mesma pessoa pagou depois da recusa.
  const saved = refused.filter((r) => pay.rows.some((p) => p.user === r.user && p.status === "paid" && p.at > r.at)).length;
  const paidUsers = new Set(pay.rows.filter((p) => p.status === "paid").map((p) => p.user));
  const web = subs.filter((s) => isActiveSub(s) && originOf(s) === "Mercado Pago" && s.created_at >= startOf(shiftDay(dayOf(), -60))), missing = web.filter((s) => !paidUsers.has(s.user_id)).length;
  const stores = !!process.env.REVENUECAT_SECRET_API_KEY;
  return {
    state: pay.state,
    kpis: pay.state === "ok" ? { received: money(month.filter((p) => p.status === "paid").reduce((a, p) => a + p.amount, 0)), charges: tried.length, refused: refused.length, refusedShare: ratio(refused.length, tried.length), saved, savedShare: ratio(saved, refused.length, 0) } : null,
    rows: pay.rows.map((p) => ({ ...p, name: byId.get(p.user)?.name || "Conta removida" })),
    reasons: top(countBy(pay.rows.filter((p) => p.why), (p) => p.why)).map(([label, value]) => ({ label, share: ratio(value, pay.rows.filter((p) => p.why).length, 0) })),
    checks: [
      { name: "Mercado Pago", state: pay.state !== "ok" ? "off" : missing ? "review" : "ok", text: pay.state === "off" ? "Não configurado neste ambiente" : pay.state === "error" ? "Não respondeu agora" : missing ? `${missing} ${missing === 1 ? "assinatura ativa" : "assinaturas ativas"} sem cobrança paga em 60 dias` : "Assinaturas recentes têm cobrança paga" },
      { name: "RevenueCat", state: "off", text: stores ? "Conectado; a conferência depende dos relatórios das lojas" : "Não configurado" },
      { name: "App Store", state: "off", text: `${subs.filter((s) => s.payment_method_id === "apple").length} assinaturas; sem relatório de cobranças` },
      { name: "Google Play", state: "off", text: `${subs.filter((s) => s.payment_method_id === "google").length} assinaturas; sem relatório de cobranças` },
    ],
  };
}

/* ---------- 13 conquistas ---------- */
export async function achievements(supabase) {
  const [all, games, subs, pub] = await Promise.all([loadPeople(supabase), loadGames(supabase), loadSubs(supabase), cached("public", 60, () => readAll(() => supabase.from("public_profiles").select("user_id").order("user_id")))]);
  const people = all.filter((p) => p.confirmed), today = dayOf(), from = startOf(shiftDay(today, -29)), prev = startOf(shiftDay(today, -59));
  const byUser = new Map(); for (const g of games) { if (!byUser.has(g.user_id)) byUser.set(g.user_id, []); byUser.get(g.user_id).push(g); }
  let recent = 0, older = 0;
  for (const list of byUser.values()) { const { byId } = xpBreakdown(list); for (const g of list) { const v = byId.get(g.id).total; if (g.created_at >= from) recent += v; else if (g.created_at >= prev) older += v; } }
  const tiers = XP_TIERS.map((t) => { const users = people.filter((p) => computeTier(p.xp).level === t.level).length; return { level: t.level, name: t.name, min: t.min, users, share: ratio(users, people.length, 0) }; });
  const publicIds = new Set(pub.map((p) => p.user_id)), paying = new Set(subs.filter((s) => isActiveSub(s)).map((s) => s.user_id));
  // Os selos são calculados na tela, com a mesma conta do app: vão os jogos de cada pessoa sem dizer de quem são.
  const fans = people.map((p) => ({ since: p.createdAt, teams: p.favoriteTeams, page: publicIds.has(p.id), paying: paying.has(p.id), games: (byUser.get(p.id) || []).map((g) => [g.match_date, g.stadium, g.city, g.country, g.competition, g.home_team, g.away_team, g.source]) }));
  return { tiers, xp: { value: recent, change: change(recent, older) }, common: [...tiers].sort((a, b) => b.users - a.users)[0], fans };
}
