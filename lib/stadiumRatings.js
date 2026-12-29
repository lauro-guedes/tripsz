/**
 * Avaliação de estádios (SÓ no servidor). Grátis para todos. Só avalia quem tem o jogo ou o check-in: o estádio sai desse
 * registro, nunca do que o navegador mandar. As médias são só números, sem dizer quem avaliou.
 */
import { countryLabelFromApi } from "./calendarCore";
import { countryCodeFromName } from "./cities";
import { RATING_ITEMS, cleanScores, hasScore } from "./ratingItems";
import { searchKey } from "./searchKey";
import { UUID } from "./socialPostsShared";
import { fail, must } from "./socialShared";
import { stadiumIdentity } from "./stadiumAlias";
import { allStadiums } from "./stadiumPages";

const COLS = RATING_ITEMS.map(([key]) => key).join(", ");
const UNKNOWN = new Set(["", "world"]); // "World" é como a API escreve o país dos torneios internacionais

/** "Brazil" e "Brasil" -> "brasil"; país desconhecido -> "". */
function countryPart(country) {
  const k = searchKey(country);
  return UNKNOWN.has(k) ? "" : searchKey(countryLabelFromApi(country, countryCodeFromName) || country);
}
// "Estádio X (São Paulo, São Paulo)" -> "Estádio X"
const bareName = (name) => String(name || "").replace(/\s*\([^()]*,[^()]*\)\s*$/, "").trim();

/** Chave do estádio na tabela: "<nome, juntando apelidos>|<país>". */
export function ratingKey(name, country) {
  const { key } = stadiumIdentity(bareName(name));
  return key ? `${key}|${countryPart(country)}` : "";
}

/** Registro sem país (torneio internacional): usa o do calendário, se só houver um estádio possível. */
async function keyFor({ name, city, country }) {
  if (countryPart(country)) return ratingKey(name, country);
  const { key } = stadiumIdentity(bareName(name));
  const same = (await allStadiums()).filter((s) => s.country && stadiumIdentity(bareName(s.name)).key === key);
  const town = searchKey(String(city || "").split(",")[0]);
  const near = town ? same.filter((s) => searchKey(s.city) === town) : [];
  const found = new Set((near.length ? near : same).map((s) => ratingKey(s.name, s.country)));
  return found.size === 1 ? [...found][0] : ratingKey(name, country);
}

/** O estádio do jogo (`gameId`) ou do check-in (`postId`) da própria pessoa. */
async function myStadium(supabase, user, { gameId, postId } = {}) {
  const id = String(gameId || postId || "");
  if (!UUID.test(id)) return null;
  const { data } = must(gameId
    ? await supabase.from("attended_games").select("stadium, city, country").eq("id", id).eq("user_id", user.id).maybeSingle()
    : await supabase.from("posts").select("stadium_name, stadium_city, stadium_country").eq("id", id).eq("author_id", user.id).eq("kind", "checkin").is("deleted_at", null).maybeSingle());
  if (!data) return null;
  const st = gameId ? { name: data.stadium, city: data.city, country: data.country } : { name: data.stadium_name, city: data.stadium_city, country: data.stadium_country };
  const key = st.name ? await keyFor(st) : "";
  return key.length >= 3 ? { ...st, name: bareName(st.name).slice(0, 160), key: key.slice(0, 240) } : null;
}

const NOT_MINE = () => fail("not_found", "Não encontramos esse jogo ou check-in no seu Passaporte.");

/** A minha avaliação desse estádio (`scores` nulo = ainda não avaliei) e o nome do país em português. */
export async function getMyRating(supabase, user, ref) {
  const st = await myStadium(supabase, user, ref);
  if (!st) return NOT_MINE();
  const { data } = must(await supabase.from("stadium_ratings").select(COLS).eq("user_id", user.id).eq("stadium_key", st.key).maybeSingle());
  const country = countryPart(st.country) ? countryLabelFromApi(st.country, countryCodeFromName) || st.country : null;
  return { ok: true, scores: data || null, country };
}

/** Grava a avaliação (uma por pessoa em cada estádio: avaliar de novo atualiza). Sem nenhuma nota, apaga a que existia. */
export async function saveMyRating(supabase, user, input) {
  const b = input && typeof input === "object" ? input : {};
  const scores = cleanScores(b.scores);
  if (!scores) return fail("invalid_field", "Cada nota vai de 1 a 5 estrelas.");
  const st = await myStadium(supabase, user, b);
  if (!st) return NOT_MINE();
  if (!hasScore(scores)) {
    must(await supabase.from("stadium_ratings").delete().eq("user_id", user.id).eq("stadium_key", st.key));
    return { ok: true, scores: null };
  }
  must(await supabase.from("stadium_ratings").upsert({ user_id: user.id, stadium_key: st.key, stadium_name: st.name, ...scores, updated_at: new Date().toISOString() }, { onConflict: "user_id,stadium_key" }));
  return { ok: true, scores };
}

/** Médias de um estádio para a página pública, ou null com menos de 5 avaliações (o próprio banco só devolve médias a partir de 5). */
export async function ratingSummary(supabase, { name, country }) {
  const key = ratingKey(name, country);
  if (key.length < 3) return null;
  const { data } = must(await supabase.rpc("stadium_rating_summary", { p_key: key }));
  const r = Array.isArray(data) ? data[0] : data;
  if (!r || r.overall == null) return null;
  return { count: Number(r.ratings), overall: Number(r.overall), items: RATING_ITEMS.filter(([k]) => r[k] != null).map(([k, label]) => ({ label, value: Number(r[k]) })) };
}
