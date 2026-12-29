import { audited } from "@/lib/adminAudit";
import { loadPeople } from "@/lib/adminData";
import { adminRoute, must, optional, text, UserError } from "@/lib/adminRoute";

export const dynamic = "force-dynamic";
const CHANNELS = ["push", "email", "app"], AUDIENCES = ["all", "subscribers", "free", "inactive"];

/** GET /api/admin/campaigns — rascunhos e o tamanho de cada público. */
export const GET = adminRoute("comunicacao", "read", async ({ supabase }) => {
  const [{ rows, pending }, all] = await Promise.all([supabase.from("admin_campaigns").select("id, name, channel, title, body, audience, created_at").order("created_at", { ascending: false }).limit(200).then(optional), loadPeople(supabase)]);
  const people = all.filter((p) => p.confirmed && !p.blocked), limit = Date.now() - 30 * 86400000;
  return { pending, rows, audience: { all: people.length, subscribers: people.filter((p) => p.active).length, free: people.filter((p) => !p.active).length, inactive: people.filter((p) => !p.seen || new Date(p.seen) < limit).length } };
});

/** POST /api/admin/campaigns { action: save|delete } — só rascunho. Não existe código de envio: nenhum provedor foi escolhido. */
export const POST = adminRoute("comunicacao", "write", async ({ request, supabase, gate, body }) => {
  must(await supabase.from("admin_campaigns").select("id").limit(1));
  if (body.action === "delete") {
    const id = Number(body.id), row = Number.isSafeInteger(id) ? must(await supabase.from("admin_campaigns").select("id, name").eq("id", id).maybeSingle()) : null;
    if (!row) throw new UserError("Rascunho não encontrado.", 404);
    await audited(supabase, request, gate, { category: "comunicacao", action: "Apagou rascunho de campanha", targetType: "campanha", targetId: id, target: row.name }, async () => must(await supabase.from("admin_campaigns").delete().eq("id", id)));
    return { ok: true };
  }
  const row = { channel: body.channel, title: text(body.title, 80), body: text(body.body, 500), audience: body.audience, created_by: gate.user.id };
  row.name = text(body.name, 80) || row.title;
  if (!CHANNELS.includes(row.channel) || !AUDIENCES.includes(row.audience)) throw new UserError("Escolha o canal e o público.");
  if (row.title.length < 2 || row.body.length < 2) throw new UserError("Preencha o título e a mensagem.");
  await audited(supabase, request, gate, { category: "comunicacao", action: "Salvou rascunho de campanha", targetType: "campanha", target: row.name }, async () => must(await supabase.from("admin_campaigns").insert(row)));
  return { ok: true };
});
