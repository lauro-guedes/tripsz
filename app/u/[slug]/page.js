import { Award, Globe, Landmark, Trophy } from "lucide-react";
import { PassportProfile, ProfileNotFound } from "../../../components/site/PassportProfile";
import { stampDate } from "../../../lib/stamps";
import { PublicShell } from "../../../components/site/PublicShell";
import { BORDER, FONT_MONO, GREEN, GREEN_SOFT, MUTED, TEXT } from "../../../lib/tokens";

export const dynamic = "force-dynamic";

async function getProfile(slug) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "";
  try {
    const res = await fetch(`${siteUrl}/api/public-profile/${slug}`, { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    return data.found ? data : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const profile = await getProfile(params.slug);
  if (!profile) return { title: "Perfil não encontrado — Vou de Arquibancada", robots: { index: false, follow: false } };
  return {
    title: `Passaporte de Estádios de ${profile.name} | Vou de Arquibancada`,
    alternates: { canonical: `/u/${params.slug}` },
    description: `Nível ${profile.level} · ${profile.levelName} — ${profile.stadiums} estádios, ${profile.countries} países, ${profile.games} jogos assistidos.`,
    openGraph: { title: `Passaporte de Estádios de ${profile.name}`, description: `Nível ${profile.level} · ${profile.levelName} no Vou de Arquibancada` },
  };
}

export default async function PublicProfilePage({ params }) {
  const profile = await getProfile(params.slug);

  if (!profile) return <PublicShell><ProfileNotFound /></PublicShell>;

  return (
    <PublicShell>
      <PassportProfile
        name={profile.name}
        avatarUrl={profile.avatarUrl}
        handle={`Passaporte #${profile.shortId} · desde ${profile.activationYear}`}
        level={`Nível ${profile.level} · ${profile.levelName}`}
        numbers={[["Jogos", profile.games], ["Estádios", profile.stadiums], ["Países", profile.countries], ["XP", profile.xp]]}
        stamps={profile.stamps || []}
      >
        {profile.badgeCategories.length > 0 && (
          <section className="vda-prof-card" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <h2 style={{ fontWeight: 700, fontSize: 22, lineHeight: 1.25, color: TEXT, margin: 0 }}>Conquistas</h2>
            {profile.badgeCategories.map((cat) => (
              <div key={cat.title} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                  <p style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, color: MUTED, textTransform: "uppercase", margin: 0 }}>{cat.title}</p>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 12 }}>
                  {cat.badges.map((b) => {
                    // Mesmo critério de ícone por categoria usado em "Minhas
                    // Conquistas": Globe pra país/continente, estádio pros
                    // estádios, Trophy pra competição, Award pro resto.
                    let BadgeIcon = Award;
                    if (cat.title === "Estádios & Geografia") {
                      BadgeIcon = /país|continente/i.test(b.label) ? Globe : Landmark;
                    } else if (cat.title === "Competições") {
                      BadgeIcon = Trophy;
                    }
                    return (
                      <div key={b.label} style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 12, padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
                        <div style={{ background: GREEN_SOFT, width: 36, height: 36, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <BadgeIcon size={18} color={GREEN} />
                        </div>
                        <div>
                          <p style={{ fontWeight: 700, fontSize: 15, color: TEXT, margin: 0 }}>{b.label}</p>
                          {stampDate(b.detail) && <p style={{ fontWeight: 700, fontSize: 10, color: MUTED, textTransform: "uppercase", margin: "2px 0 0" }}>{stampDate(b.detail)}</p>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </section>
        )}
      </PassportProfile>
    </PublicShell>
  );
}
