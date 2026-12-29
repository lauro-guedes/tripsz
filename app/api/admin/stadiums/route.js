import { audited } from "@/lib/adminAudit";
import { dropCache } from "@/lib/adminData";
import { ratio } from "@/lib/adminMetrics";
import { loadCatalogue, stadiumId } from "@/lib/adminStadiums";
import { saveEdit } from "@/lib/adminStadiumEdit";
import { adminRoute, UserError } from "@/lib/adminRoute";
import { searchKey } from "@/lib/searchKey";
import { ratingKey } from "@/lib/stadiumRatings";

export const dynamic = "force-dynamic";
const PAGE = 20;
const PASS = { published: (s) => s.status === "published" && !s.main, pending: (s) => s.status === "pending" && !s.main, nophoto: (s) => !s.photo, twins: (s) => !!s.main || s.names.length > 1 };

/** GET /api/admin/stadiums?filter=&q=&page= */
export const GET = adminRoute("estadios", "read", async ({ supabase, query }) => {
  const { list, pending } = await loadCatalogue(supabase), q = searchKey(query.q);
  const rows = list.filter(PASS[query.filter] || (() => true)).filter((s) => !q || searchKey(`${s.name} ${s.base} ${s.city || ""} ${s.country || ""} ${s.names.map((n) => n.name).join(" ")}`).includes(q));
  const page = Math.min(Math.max(1, Number.parseInt(query.page, 10) || 1), Math.max(1, Math.ceil(rows.length / PAGE)));
  const photo = list.filter((s) => s.photo).length;
  return {
    pending, kpis: { total: list.length, calendar: list.filter((s) => s.inCalendar).length, photo, photoShare: ratio(photo, list.length, 0), waiting: list.filter(PASS.pending).length, twins: list.filter(PASS.twins).length },
    rows: rows.slice((page - 1) * PAGE, page * PAGE).map((s) => ({ id: s.id, name: s.name, city: s.city, country: s.country, capacity: s.capacity, photo: !!s.photo, checkins: s.checkins, score: s.score, ratings: s.ratings, status: s.main ? "twin" : s.status, main: s.main, spellings: s.names.length })),
    total: rows.length, page, pageSize: PAGE,
  };
});

/** POST /api/admin/stadiums — estádio novo. */
export const POST = adminRoute("estadios", "write", async ({ request, supabase, gate, body }) => {
  const key = ratingKey(body.name, body.country);
  if (key.length < 3 || !body.country) throw new UserError("Preencha pelo menos o nome e o país.");
  if ((await loadCatalogue(supabase)).list.some((s) => s.key === key)) throw new UserError("Este estádio já está no catálogo.", 409);
  await saveEdit(supabase, key, body, gate, (name, run) => audited(supabase, request, gate, { category: "estadios", action: "Criou estádio", targetType: "estadio", targetId: key.slice(0, 80), target: name }, run));
  dropCache();
  return { ok: true, id: stadiumId(key) };
});
