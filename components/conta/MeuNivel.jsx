"use client";
import { countryKey } from "../../lib/countries";
import { FAN_LEVEL_TEXTS, XP_TIERS, computeTier } from "../../lib/fanLevels";
import { checkPassportAccess } from "../../lib/passportAccess";
import { supabaseBrowser } from "../../lib/supabase";
import { BG, BODY, BORDER, BRAND_DARK, BRAND_LIME, GREEN, MUTED, PALETTE_GREEN, TEXT } from "../../lib/tokens";
import { XP, totalXp } from "../../lib/xpRules";
import { AuthedFooter } from "../nav/AuthedFooter";
import { AuthedNav } from "../nav/AuthedNav";
import { LevelLadder } from "../passaporte/LevelLadder";
import { mono, teko, ui } from "../passaporte/PassportCard";
import { num, xpPct } from "../social/useMyPassport";
import { Button } from "../ui/Button";
import { Loading } from "../ui/Loading";
import { PassportPaywall } from "./PassportPaywall";
import { useEffect, useState } from "react";

export function MeuNivel({ onNavigate, onLogout, onCreateNew, embedded = false }) {
  const [userName, setUserName] = useState("");
  const [userAvatar, setUserAvatar] = useState(null);
  const [progress, setProgress] = useState(null);
  const [access, setAccess] = useState(null); // null = carregando

  useEffect(() => {
    (async () => {
      const acc = await checkPassportAccess();
      setAccess(acc);
      if (!acc.hasAccess) return;

      const supabase = supabaseBrowser();
      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user;
      setUserName(user?.user_metadata?.name || user?.email || "");
      setUserAvatar(user?.user_metadata?.avatar_url || null);

      // Só jogos REGISTRADOS de verdade contam pra XP — gerar um roteiro
      // sugerido é só uma sugestão de viagem, não uma confirmação de que
      // a pessoa foi ao jogo, então não deveria valer conquista.
      const { data: attendedRows } = await supabase.from("attended_games").select("*");
      const attended = attendedRows || [];

      const stadiums = new Set(attended.map((g) => g.stadium).filter(Boolean));
      const countries = new Set(attended.map((g) => countryKey(g.country)).filter(Boolean));
      const totalGames = attended.length;
      // O XP vem de lib/xpRules.js (a mesma fórmula de sempre, agora num lugar só — Meus Jogos mostra o XP de cada jogo).
      const xp = totalXp(attended);
      setProgress({ xp, totalGames, stadiums: stadiums.size, countries: countries.size });
    })();
  }, []);

  if (access === null) {
    return (
      <div style={{ background: BG, width: "100%", minHeight: "100vh" }}>
        {!embedded && <AuthedNav active="nivel" userName={userName} userAvatar={userAvatar} onNavigate={onNavigate} onLogout={onLogout} />}
        <Loading />
      </div>
    );
  }
  if (!access.hasAccess) {
    return (
      <div style={{ background: BG, width: "100%" }}>
        {!embedded && <AuthedNav active="nivel" userName={userName} userAvatar={userAvatar} onNavigate={onNavigate} onLogout={onLogout} />}
        <PassportPaywall userId={access.userId} userEmail={access.userEmail} userName={userName} userAvatar={userAvatar} onCreateNew={onCreateNew} />
        {!embedded && <AuthedFooter />}
      </div>
    );
  }

  const xp = progress?.xp ?? 0;
  const tier = computeTier(xp);
  const nextTier = XP_TIERS[tier.level] || null;
  const card = { background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 16, padding: 16 };

  return (
    <div style={{ background: BG, width: "100%" }}>
      {!embedded && <AuthedNav active="nivel" userName={userName} userAvatar={userAvatar} onNavigate={onNavigate} onLogout={onLogout} />}
      <div style={{ boxSizing: "border-box", width: "100%", maxWidth: 640, margin: "0 auto", padding: "8px 16px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
        <section aria-label="Seu progresso" className="site-dark" style={{ background: BRAND_DARK, borderRadius: 16, padding: 18, display: "flex", flexDirection: "column", gap: 10 }}>
          <p style={mono(BRAND_LIME)}>Seu progresso atual · Nível {tier.level}</p>
          <h2 style={{ ...teko(36, "#fff"), textTransform: "uppercase" }}>{tier.name}</h2>
          <div style={{ height: 8, borderRadius: 4, background: GREEN, overflow: "hidden" }}><div style={{ width: `${xpPct(xp, nextTier)}%`, height: "100%", borderRadius: 4, background: BRAND_LIME }} /></div>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "4px 12px" }}>
            <p style={ui(13, "#fff", 600)}>{num(xp)} XP</p>
            {nextTier && <p style={ui(13, PALETTE_GREEN[200], 600)}>{num(nextTier.min)} XP · {nextTier.name}</p>}
          </div>
          <p style={ui(13, PALETTE_GREEN[200])}>{nextTier ? `Mais ${num(nextTier.min - xp)} XP para atingir o nível ${nextTier.name}` : "Nível máximo atingido!"}</p>
        </section>
        <p style={ui(14, BODY)}>{FAN_LEVEL_TEXTS.pageIntro}</p>
        <h2 style={mono(MUTED)}>{FAN_LEVEL_TEXTS.sectionTitle}</h2>
        <LevelLadder current={tier.level} />
        <section aria-label="Como ganhar XP" style={{ ...card, display: "flex", flexDirection: "column", gap: 12 }}>
          <h2 style={ui(16, TEXT, 600)}>Como ganhar XP</h2>
          <dl style={{ margin: 0, display: "flex", gap: 8 }}>
            {[["Jogo", XP.game], ["Estádio novo", XP.stadium], ["País novo", XP.country], ["Conquista", XP.achievement]].map(([label, v]) => (
              <div key={label} style={{ flex: "1 1 0", minWidth: 0, display: "flex", flexDirection: "column-reverse", justifyContent: "flex-end", textAlign: "center" }}>
                <dt style={ui(12, MUTED)}>{label}</dt>
                <dd style={teko(30, GREEN)}>+{v}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section style={{ ...card, display: "flex", flexDirection: "column", gap: 10 }}>
          <h2 style={ui(16, TEXT, 600)}>Pronto para planejar sua próxima arquibancada?</h2>
          <p style={ui(14, BODY)}>Gere um roteiro inteligente personalizado com os melhores clássicos, derbies e sequências possíveis de jogos.</p>
          <Button fullWidth onClick={onCreateNew}>Montar meu roteiro</Button>
        </section>
      </div>

      {!embedded && <AuthedFooter />}
    </div>
  );
}
