import { audited } from "@/lib/adminAudit";
import { dropCache } from "@/lib/adminData";
import { saveEdit } from "@/lib/adminStadiumEdit";
import { loadCatalogue } from "@/lib/adminStadiums";
import { adminRoute, must, needReason, UserError } from "@/lib/adminRoute";
import { stadiumIdentity } from "@/lib/stadiumAlias";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

async function find(supabase, id) {
  const { list, pending } = await loadCatalogue(supabase), stadium = list.find((s) => s.id === id);
  if (!stadium) throw new UserError("Estádio não encontrado.", 404);
  return { stadium, list, pending };
}
/** Nome que o app mostra para o principal: o mais usado nos registros ou, sem registros, o do calendário. */
const mainName = (s) => s.names[0]?.name || s.base;
const variants = (s) => s.names.slice(1);

/** GET /api/admin/stadiums/[id] */
export const GET = adminRoute("estadios", "read", async ({ supabase, params }) => {
  const { stadium: s, pending } = await find(supabase, params.id), e = s.edit || {};
  return {
    pending, id: s.id, name: s.name, photo: s.photo, slug: s.slug, next: s.next, inCalendar: s.inCalendar, updatedAt: e.updated_at || null,
    form: { name: s.name, nickname: e.nickname || (stadiumIdentity(s.base).label !== s.name ? stadiumIdentity(s.base).label : ""), city: s.city || "", country: s.country || "", capacity: s.capacity ? String(s.capacity) : "", clubs: s.club || "", opened: e.opened ? String(e.opened) : "", lat: e.lat ?? "", lon: e.lon ?? "", source: e.source || (s.inCalendar ? "API-Football" : "Registros dos torcedores"), status: s.status },
    numbers: { checkins: s.checkins, ratings: s.ratings, score: s.score, trips: s.trips },
    keepName: mainName(s),
    twins: [
      ...(variants(s).length ? [{ id: "nomes", kind: "names", name: variants(s).map((v) => `"${v.name}"`).join(", "), checkins: variants(s).reduce((a, v) => a + v.count, 0), ratings: 0 }] : []),
      ...s.twins.map((t) => ({ id: t.id, kind: "stadium", name: `"${t.name}"${t.city ? ` · ${t.city}` : ""}`, checkins: t.checkins, ratings: t.ratings })),
    ],
  };
});

/** POST /api/admin/stadiums/[id] { action: save|merge|distinct } — mesclar é tudo ou nada, no banco, e não dá para desfazer. */
export const POST = adminRoute("estadios", "write", async ({ request, supabase, gate, params, body }) => {
  dropCache();
  const { stadium: s, list } = await find(supabase, params.id), entry = { category: "estadios", targetType: "estadio", targetId: s.key.slice(0, 80) };
  if (body.action === "save") {
    await saveEdit(supabase, s.key, body, gate, (name, run) => audited(supabase, request, gate, { ...entry, action: "Editou estádio", target: name, reason: body.reason }, run));
  } else if (body.action === "distinct") {
    const other = list.find((x) => x.id === body.other);
    if (!other) throw new UserError("Estádio não encontrado.", 404);
    const [key_a, key_b] = [s.key, other.key].sort();
    must(await supabase.from("stadium_distinct").select("key_a").limit(1));
    await audited(supabase, request, gate, { ...entry, action: "Marcou como não duplicado", target: `${s.name} e ${other.name}`, reason: needReason(body.reason) }, async () => must(await supabase.from("stadium_distinct").upsert({ key_a, key_b })));
  } else if (body.action === "merge") {
    const reason = needReason(body.reason), names = body.other === "nomes", other = names ? s : s.twins.find((x) => x.id === body.other);
    if (!other) throw new UserError("Estes dois não estão marcados como possíveis duplicados.", 404);
    const keep = mainName(s), from = other.raw.filter((r) => !names || r.stadium !== keep).map(({ stadium, country }) => ({ stadium, country }));
    if (!from.length) throw new UserError("O outro estádio não tem nenhum registro de torcedor para mover.");
    // País como os registros já escrevem ("Brazil"), para a contagem de países não mudar.
    const country = s.raw.find((r) => r.stadium === keep)?.country ?? from[0].country;
    const moved = await audited(supabase, request, gate, { ...entry, action: "Mesclou estádios", target: `${names ? [...new Set(from.map((f) => f.stadium))].join(", ") : other.name} → ${keep}`.slice(0, 160), reason, details: { from } }, async () => must(await supabase.rpc("admin_merge_stadiums", { p_from: from, p_to_name: keep, p_to_city: s.city, p_to_country: country, p_from_key: other.key, p_to_key: s.key })));
    dropCache();
    return { ok: true, moved };
  } else throw new UserError("Ação desconhecida.");
  dropCache();
  return { ok: true };
});
