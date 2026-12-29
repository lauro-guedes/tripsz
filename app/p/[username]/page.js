import { cleanUsername } from "@/lib/social";
import { SITE_URL } from "@/lib/siteUrl";
import { passportStats, gamesByUsers, profileByUsername, publicProfile } from "@/lib/socialShared";
import { supabaseAdmin } from "@/lib/supabase";
import { computeTier } from "@/lib/fanLevels";
import { stampsFromGames } from "@/lib/stamps";
import { totalXp } from "@/lib/xpRules";
import { PassportProfile, ProfileNotFound } from "@/components/site/PassportProfile";
import { PublicShell } from "@/components/site/PublicShell";
import OpenInApp from "./OpenInApp";

export const dynamic = "force-dynamic";

/** O perfil que aparece pra QUEM NÃO TEM CONTA (o link do "Compartilhar perfil"): só o que é público. Perfil privado mostra só nome e foto. */
async function load(raw) {
  const username = cleanUsername(raw);
  if (!username) return null;
  try {
    const supabase = supabaseAdmin();
    const row = await profileByUsername(supabase, username);
    if (!row || !row.social_onboarded_at) return null;
    const profile = publicProfile(row);
    let stats = null;
    if (!profile.isPrivate) {
      const games = await gamesByUsers(supabase, [row.user_id]);
      const rows = games.get(row.user_id) || [];
      const s = passportStats(rows);
      const xp = totalXp(rows);
      stats = { stadiums: s.stadiums, countries: s.countries, games: s.games, xp, tier: computeTier(xp), stamps: stampsFromGames(rows) };
    }
    return { profile, stats };
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const data = await load(params.username);
  if (!data) return { title: "Perfil não encontrado | Vou de Arquibancada", robots: { index: false, follow: false } };
  const { profile } = data;
  const description = profile.isPrivate ? `Entre no Vou de Arquibancada para seguir ${profile.displayName}.` : profile.bio || `Veja os estádios e os jogos que ${profile.displayName} já viveu no Vou de Arquibancada.`;
  return {
    title: `${profile.displayName} (@${profile.username}) no Vou de Arquibancada`,
    description,
    robots: { index: false, follow: false },
    alternates: { canonical: `${SITE_URL}/p/${profile.username}` },
    openGraph: { title: `${profile.displayName} no Vou de Arquibancada`, description, ...(profile.avatarUrl ? { images: [profile.avatarUrl] } : {}) },
  };
}

export default async function PublicSocialProfile({ params }) {
  const data = await load(params.username);
  if (!data) return <PublicShell><ProfileNotFound /></PublicShell>;
  const { profile, stats } = data;
  const where = (profile.isPrivate ? [] : [profile.city, profile.country]).filter(Boolean).join(", ");
  const inside = `/conta/usuario/${profile.username}`;
  const club = !profile.isPrivate && profile.heartClub ? `Torcedor do ${profile.heartClub.name}` : null;
  return (
    <PublicShell>
      <OpenInApp path={inside} />
      <PassportProfile
        name={profile.displayName}
        avatarUrl={profile.avatarUrl}
        handle={[`@${profile.username}`, club, where].filter(Boolean).join(" · ")}
        level={stats ? `Nível ${stats.tier.level} · ${stats.tier.name}` : null}
        bio={profile.isPrivate ? null : profile.bio}
        notice={profile.isPrivate ? "Este perfil é privado. Entre no Vou de Arquibancada para pedir para seguir." : null}
        numbers={stats ? [["Jogos", stats.games], ["Estádios", stats.stadiums], ["Países", stats.countries], ["XP", stats.xp]] : null}
        stamps={stats ? stats.stamps : null}
        action={<a href={inside} className="vda-btn">Ver perfil e seguir</a>}
      />
    </PublicShell>
  );
}
