/** Confere e grava a ficha de um estádio. SÓ no servidor. */
import { must, text, UserError } from "./adminRoute";

function number(v, label, min, max, whole) {
  const s = String(v ?? "").trim();
  if (!s) return null;
  // "78.838" é milhar em português; latitude usa ponto ou vírgula como decimal.
  const x = Number(whole ? s.replace(/\./g, "") : s.replace(",", "."));
  if (!Number.isFinite(x) || x < min || x > max || (whole && !Number.isInteger(x))) throw new UserError(`${label}: valor inválido.`);
  return x;
}
export async function saveEdit(supabase, key, b, gate, log) {
  const row = {
    stadium_key: key, name: text(b.name, 160), nickname: text(b.nickname, 160) || null, city: text(b.city, 120) || null, country: text(b.country, 80) || null, clubs: text(b.clubs, 300) || null, source: text(b.source, 80) || "Manual",
    capacity: number(b.capacity, "Capacidade", 0, 300000, true), opened: number(b.opened, "Inauguração", 1800, 2100, true), lat: number(b.lat, "Latitude", -90, 90), lon: number(b.lon, "Longitude", -180, 180),
    status: b.status === "pending" ? "pending" : "published", updated_by: gate.user.id, updated_at: new Date().toISOString(),
  };
  if (row.name.length < 2) throw new UserError("Preencha o nome do estádio.");
  must(await supabase.from("stadium_edits").select("stadium_key").limit(1)); // sem a tabela, para antes de registrar
  await log(row.name, async () => must(await supabase.from("stadium_edits").upsert(row, { onConflict: "stadium_key" })));
}
