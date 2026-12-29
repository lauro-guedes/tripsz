/**
 * Leituras que várias telas do painel dividem, com um guardado curto na memória. SÓ no servidor.
 * Os números são somados aqui (não no navegador). Quem altera algo chama `dropCache()`.
 */
import { isActiveSub, paidOnce } from "./adminMetrics";
import { must } from "./adminRoute";
import { totalXp } from "./xpRules";

const store = new Map(); // chave -> { at, value (promessa) }
export function cached(key, seconds, load) {
  const hit = store.get(key);
  if (hit && Date.now() - hit.at < seconds * 1000) return hit.value;
  const value = Promise.resolve().then(load);
  store.set(key, { at: Date.now(), value });
  value.catch(() => { if (store.get(key)?.value === value) store.delete(key); }); // erro não fica guardado
  return value;
}
export const dropCache = () => store.clear();

const PAGE = 1000;
/** Todas as linhas de uma consulta (o banco devolve no máximo 1000 por vez). `build` precisa ordenar por algo único. */
export async function readAll(build) {
  const out = [];
  for (let at = 0; ; at += PAGE) {
    const rows = must(await build().range(at, at + PAGE - 1)) || [];
    out.push(...rows);
    if (rows.length < PAGE) return out;
  }
}
const table = (supabase, name, cols, order, seconds = 60) => cached(name, seconds, () => readAll(() => supabase.from(name).select(cols).order(order, { ascending: true })));

/** Contas com e-mail confirmado (as que contam nas métricas) e as demais, com os dados que o painel usa. */
export const loadUsers = (supabase) => cached("users", 60, async () => {
  const users = [];
  for (let page = 1; page <= 200; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: PAGE });
    if (error) throw error;
    users.push(...data.users);
    if (data.users.length < PAGE) break;
  }
  const profiles = await loadProfiles(supabase);
  const byId = new Map(profiles.map((p) => [p.user_id, p]));
  return users.map((u) => {
    const p = byId.get(u.id);
    return {
      id: u.id, email: u.email || null, username: p?.username || null, avatar: p?.avatar_url || null,
      name: u.user_metadata?.name || p?.display_name || (p?.username ? `@${p.username}` : "Sem nome"),
      country: u.user_metadata?.country || p?.country || null,
      createdAt: u.created_at, confirmed: !!(u.email_confirmed_at || u.confirmed_at), signedInAt: u.last_sign_in_at || null,
      blocked: !!u.banned_until && new Date(u.banned_until) > new Date(),
      provider: u.app_metadata?.provider || "email",
      favoriteTeams: u.user_metadata?.favorite_teams || [],
    };
  });
});
export const loadProfiles = (supabase) => table(supabase, "profiles", "user_id, username, display_name, avatar_url, country", "user_id");
export const loadGames = (supabase) => table(supabase, "attended_games", "id, user_id, stadium, city, country, competition, home_team, away_team, match_date, created_at, source", "id");
export const loadSubs = (supabase) => table(supabase, "subscriptions", "id, user_id, plan, status, payment_method_id, current_period_end, created_at, updated_at, mercadopago_payment_id, mercadopago_preapproval_id", "id");
export const loadPosts = (supabase) => table(supabase, "posts", "id, author_id, kind, body, photos, stadium_name, stadium_city, stadium_country, created_at, deleted_at", "id");
export const loadReports = (supabase) => table(supabase, "reports", "id, reporter_id, target_type, target_id, reason, details, status, created_at, reviewed_at", "id", 15);
export const loadSaved = (supabase) => table(supabase, "saved_games", "id, user_id, created_at", "id");
export const loadTrips = (supabase) => table(supabase, "trip_answers", "id, user_id, countries, date_start, date_end, selected_option, plan, created_at", "id", 120);
export const loadRatings = (supabase) => table(supabase, "stadium_ratings", "user_id, stadium_key, stadium_name, location, comfort, pitch_view, value, atmosphere", "stadium_key");
/** Curtidas e comentários: só quem e quando. */
export const loadTouches = (supabase) => cached("touches", 60, async () => {
  const [likes, comments] = await Promise.all([
    readAll(() => supabase.from("post_likes").select("user_id, post_id, created_at").order("post_id").order("user_id")),
    readAll(() => supabase.from("post_comments").select("id, author_id, post_id, created_at, deleted_at").order("id")),
  ]);
  return { likes, comments };
});

/** Tudo que conta como "ação" de uma pessoa: [{ user, at, kind }]. */
export const loadActions = (supabase) => cached("actions", 60, async () => {
  const [games, posts, touches] = await Promise.all([loadGames(supabase), loadPosts(supabase), loadTouches(supabase)]);
  return [
    ...games.map((g) => ({ user: g.user_id, at: g.created_at, kind: "checkin" })),
    ...posts.map((p) => ({ user: p.author_id, at: p.created_at, kind: p.kind === "checkin" ? "checkin" : p.photos?.length ? "photo" : "post" })),
    ...touches.likes.map((l) => ({ user: l.user_id, at: l.created_at, kind: "touch" })),
    ...touches.comments.map((c) => ({ user: c.author_id, at: c.created_at, kind: "touch" })),
  ];
});

const groupBy = (list, key) => { const m = new Map(); for (const x of list) { const k = key(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); } return m; };
/** Uma linha por pessoa: nível, estádios, plano, último acesso. */
export const loadPeople = (supabase) => cached("people", 60, async () => {
  const [users, games, subs, actions] = await Promise.all([loadUsers(supabase), loadGames(supabase), loadSubs(supabase), loadActions(supabase)]);
  const gamesOf = groupBy(games, (g) => g.user_id), subsOf = groupBy(subs, (s) => s.user_id);
  const last = new Map();
  for (const a of actions) if (!last.has(a.user) || a.at > last.get(a.user)) last.set(a.user, a.at);
  return users.map((u) => {
    const mine = gamesOf.get(u.id) || [], own = subsOf.get(u.id) || [];
    const active = own.find((s) => isActiveSub(s)) || null;
    const ending = active ? null : own.find((s) => s.status === "cancelled" && paidOnce(s) && s.current_period_end && new Date(s.current_period_end) >= new Date()) || null;
    const seen = [u.signedInAt, last.get(u.id)].filter(Boolean).map((d) => new Date(d).toISOString()).sort().pop() || null;
    return { ...u, games: mine.length, stadiums: new Set(mine.map((g) => g.stadium).filter(Boolean)).size, xp: totalXp(mine), plan: active?.plan || ending?.plan || null, active: !!active, ending: !!ending, seen };
  });
});
/** user_id -> pessoa */
export const peopleById = async (supabase) => new Map((await loadPeople(supabase)).map((p) => [p.id, p]));
