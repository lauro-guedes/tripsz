import { loadPosts, loadProfiles, loadTouches } from "@/lib/adminData";
import { countBy, dayOf, median, ratio, shiftDay, startOf, top } from "@/lib/adminMetrics";
import { loadCases, REASON } from "@/lib/adminReports";
import { adminRoute } from "@/lib/adminRoute";

export const dynamic = "force-dynamic";
const PASS = { open: (c) => c.open && !c.review, review: (c) => c.open && !!c.review, done: (c) => !c.open };
const RANK = { alta: 0, media: 1, baixa: 2 };

/** GET /api/admin/moderation?filter=open|review|done|all — fila de casos (um por conteúdo), os urgentes primeiro. Sem e-mail de ninguém. */
export const GET = adminRoute("moderacao", "read", async ({ supabase, query }) => {
  const [cases, posts, profiles, { comments }] = await Promise.all([loadCases(supabase), loadPosts(supabase), loadProfiles(supabase), loadTouches(supabase)]);
  const handle = new Map(profiles.map((p) => [p.user_id, p.username])), postOf = new Map(posts.map((p) => [p.id, p])), commentOf = new Map(comments.map((c) => [c.id, c]));
  const author = (c) => (c.type === "profile" ? c.target : handle.get((c.type === "post" ? postOf : commentOf).get(c.target)?.author_id)) || null;
  const gone = (c) => c.type !== "profile" && !!(c.type === "post" ? postOf : commentOf).get(c.target)?.deleted_at;
  const today = dayOf(), week = startOf(shiftDay(today, -6)), month = startOf(shiftDay(today, -29));
  const done = cases.filter((c) => !c.open), decided = done.filter((c) => c.decidedAt && dayOf(c.decidedAt) === today), removed = decided.filter((c) => c.status === "reviewed" && gone(c)).length;
  const hours = median(done.filter((c) => c.decidedAt && c.decidedAt >= month).map((c) => (new Date(c.decidedAt) - new Date(c.openedAt)) / 3600000));
  const recent = cases.flatMap((c) => c.reports).filter((r) => r.created_at >= month), reasons = countBy(recent, (r) => r.reason);
  const postsWeek = posts.filter((p) => p.created_at >= week).length, reportsWeek = cases.flatMap((c) => (c.type === "post" ? c.reports : [])).filter((r) => r.created_at >= week).length;
  const rows = cases.filter(PASS[query.filter] || (() => true)).sort((a, b) => (a.open === b.open ? (a.open ? RANK[a.priority] - RANK[b.priority] || a.openedAt.localeCompare(b.openedAt) : String(b.decidedAt).localeCompare(String(a.decidedAt))) : a.open ? -1 : 1));
  return {
    kpis: { open: cases.filter((c) => c.open).length, late: cases.filter((c) => c.late).length, hours: hours === null ? null : Math.round(hours * 10) / 10, today: decided.length, kept: decided.length - removed, removed, rate: ratio(reportsWeek, postsWeek) },
    counts: { open: cases.filter(PASS.open).length, review: cases.filter(PASS.review).length },
    rows: rows.slice(0, 200).map((c) => ({ id: c.id, number: c.number, type: c.type, reason: REASON[c.reason] || c.reason, author: author(c), reports: c.reports.length, openedAt: c.openedAt, decidedAt: c.decidedAt, open: c.open, priority: c.priority, outcome: c.open ? null : gone(c) ? "removed" : "kept" })),
    reasons: top(reasons).map(([id, count]) => ({ label: REASON[id] || id, share: ratio(count, recent.length, 0) })),
  };
});
