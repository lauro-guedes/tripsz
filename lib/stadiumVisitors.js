import { supabaseAdmin } from "@/lib/supabase";

/** Quantas pessoas já registraram um jogo neste estádio (SÓ no servidor). Devolve apenas o número: nunca quem são. */
export async function stadiumVisitors(name) {
  const pattern = String(name || "").trim().replace(/[\\%_]/g, "\\$&"); // sem curingas: nome igual, só ignorando maiúsculas
  if (pattern.length < 3) return 0;
  const PAGE = 1000;
  const people = new Set();
  for (let start = 0; ; start += PAGE) {
    const { data, error } = await supabaseAdmin().from("attended_games").select("user_id").ilike("stadium", pattern).order("id", { ascending: true }).range(start, start + PAGE - 1);
    if (error) throw new Error(error.message);
    for (const r of data || []) people.add(r.user_id);
    if (!data || data.length < PAGE) return people.size;
  }
}
