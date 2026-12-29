import { audited, shortName } from "@/lib/adminAudit";
import { peopleById } from "@/lib/adminData";
import { change, median } from "@/lib/adminMetrics";
import { short } from "@/lib/adminReports";
import { adminRoute, must, optional, text, UserError } from "@/lib/adminRoute";

export const dynamic = "force-dynamic";
const HOUR = 3600000, WEEK = 7 * 24 * HOUR;

/** GET /api/admin/support?filter=open|resolved&ticket=312 — fila e a conversa do ticket aberto na tela. */
export const GET = adminRoute("suporte", "read", async ({ supabase, query }) => {
  const { rows: all, pending } = await supabase.from("support_tickets").select("*").order("created_at", { ascending: false }).limit(1000).then(optional);
  if (pending) return { pending: true, kpis: { open: null }, rows: [], ticket: null };
  const people = await peopleById(supabase), name = (t) => short(people.get(t.user_id)?.name || "Sem conta");
  const open = all.filter((t) => t.status !== "resolved"), age = (t) => Date.now() - new Date(t.resolved_at), solved = all.filter((t) => t.resolved_at);
  const first = median(all.filter((t) => t.first_reply_at && Date.now() - new Date(t.created_at) < 30 * 24 * HOUR).map((t) => (new Date(t.first_reply_at) - new Date(t.created_at)) / HOUR));
  const rank = (t) => (t.status === "resolved" ? 2 : t.urgent ? 0 : 1);
  const rows = all.filter((t) => (query.filter === "resolved" ? t.status === "resolved" : query.filter === "open" ? t.status !== "resolved" : true)).sort((a, b) => rank(a) - rank(b));
  const shown = all.find((t) => String(t.id) === query.ticket) || rows[0] || null;
  const messages = shown ? must(await supabase.from("support_messages").select("id, from_team, author_name, body, created_at").eq("ticket_id", shown.id).order("created_at").order("id")) : [];
  const week = solved.filter((t) => age(t) < WEEK).length;
  return {
    kpis: { open: open.length, unanswered: open.filter((t) => !t.first_reply_at).length, first: first === null ? null : Math.round(first * 10) / 10, solved: week, change: change(week, solved.filter((t) => age(t) >= WEEK && age(t) < 2 * WEEK).length) },
    rows: rows.slice(0, 100).map((t) => ({ id: t.id, subject: t.subject, user: name(t), at: t.created_at, status: t.status, urgent: t.urgent, area: t.area })),
    ticket: shown && { id: shown.id, subject: shown.subject, status: shown.status, area: shown.area, userId: shown.user_id, user: name(shown), messages },
  };
});

/** POST /api/admin/support { action: new|reply|resolve|reopen|finance, ... } — nada é enviado ao torcedor: ainda não existe canal. */
export const POST = adminRoute("suporte", "write", async ({ request, supabase, gate, body }) => {
  must(await supabase.from("support_tickets").select("id").limit(1));
  const me = shortName(gate.user), now = new Date().toISOString(), { action } = body;
  if (action === "new") {
    const subject = text(body.subject, 140), message = text(body.message, 2000), handle = text(body.username, 40).replace(/^@/, "").toLowerCase();
    if (subject.length < 3 || !message) throw new UserError("Preencha o assunto e a mensagem.");
    const person = handle ? [...(await peopleById(supabase)).values()].find((p) => p.username === handle) : null;
    if (handle && !person) throw new UserError(`Não existe ninguém com o usuário @${handle}.`);
    const made = await audited(supabase, request, gate, { category: "suporte", action: "Abriu ticket", targetType: "ticket", target: subject }, async () => {
      const t = must(await supabase.from("support_tickets").insert({ user_id: person?.id || null, subject, urgent: body.urgent === true }).select("id").single());
      must(await supabase.from("support_messages").insert({ ticket_id: t.id, from_team: false, author_name: person ? short(person.name) : "Torcedor", body: message }));
      return t;
    });
    return { ok: true, id: made.id };
  }
  const id = Number(body.id);
  const ticket = Number.isSafeInteger(id) ? must(await supabase.from("support_tickets").select("*").eq("id", id).maybeSingle()) : null;
  if (!ticket) throw new UserError("Ticket não encontrado.", 404);
  const entry = { category: "suporte", targetType: "ticket", targetId: id, target: `#${id} · ${ticket.subject}` };
  const change1 = async (row) => must(await supabase.from("support_tickets").update(row).eq("id", id));
  if (action === "reply") {
    const reply = text(body.reply, 2000);
    if (!reply) throw new UserError("Escreva a resposta.");
    await audited(supabase, request, gate, { ...entry, action: "Registrou resposta" }, async () => {
      must(await supabase.from("support_messages").insert({ ticket_id: id, from_team: true, author_name: me, body: reply }));
      await change1({ first_reply_at: ticket.first_reply_at || now, status: ticket.status === "open" ? "review" : ticket.status });
    });
  } else if (action === "resolve") await audited(supabase, request, gate, { ...entry, action: "Resolveu ticket" }, () => change1({ status: "resolved", resolved_at: now }));
  else if (action === "reopen") await audited(supabase, request, gate, { ...entry, action: "Reabriu ticket" }, () => change1({ status: "review", resolved_at: null }));
  else if (action === "finance") await audited(supabase, request, gate, { ...entry, action: "Passou ticket para o financeiro" }, () => change1({ area: "financeiro", status: "review", resolved_at: null }));
  else throw new UserError("Ação desconhecida.");
  return { ok: true };
});
