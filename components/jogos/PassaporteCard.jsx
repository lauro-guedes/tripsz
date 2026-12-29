"use client";
import { Lock } from "lucide-react";
import { useEffect, useState } from "react";
import { countryKey } from "../../lib/countries";
import { computeTier } from "../../lib/fanLevels";
import { dayLabel } from "../../lib/myStadiums";
import { getMyProfile } from "../../lib/socialClient";
import { supabaseBrowser } from "../../lib/supabase";
import { BRAND_DARK, BRAND_LIME, FONT_DISPLAY, FONT_MONO, PALETTE_GREEN } from "../../lib/tokens";
import { Avatar } from "../social/ui";
import { num } from "../social/useMyPassport";
import { Icon, iconStroke } from "../ui/Icon";

const SOFT = PALETTE_GREEN[200];
const SLOTS = 6; // carimbos à mostra no cartão
const p = (size, color, weight = 400) => ({ fontFamily: FONT_DISPLAY, fontWeight: weight, fontSize: size, lineHeight: 1.25, color, margin: 0 });
const mono = (color) => ({ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, color, textTransform: "uppercase", margin: 0 });
const circle = { width: 38, height: 38, borderRadius: 999, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 };

/** O Passaporte de Estádios da pessoa: nível, números e os carimbos já ganhos. Leva para a tela do Passaporte. */
export function PassaporteCard({ games, xp, onOpen }) {
  const [me, setMe] = useState(null);
  useEffect(() => {
    let alive = true;
    supabaseBrowser().auth.getUser().then(({ data }) => {
      const u = data?.user;
      if (alive && u) setMe((m) => ({ ...m, id: u.id, since: u.created_at, name: u.user_metadata?.name || u.email || "", avatar: u.user_metadata?.avatar_url || null }));
    });
    getMyProfile().then((r) => { if (alive && r.ok && r.profile?.username) setMe((m) => ({ ...m, username: r.profile.username })); });
    return () => { alive = false; };
  }, []);
  if (!me?.id || !games) return null;
  const tier = computeTier(xp);
  const stadiums = new Set(games.map((g) => g.stadium).filter(Boolean)).size;
  const countries = new Set(games.map((g) => countryKey(g.country)).filter(Boolean)).size;
  const numbers = [[stadiums, "estádio", "estádios"], [games.length, "jogo", "jogos"], [countries, "país", "países"]];
  return (
    <button type="button" aria-label="Abrir meu Passaporte de Estádios" onClick={onOpen} style={{ width: "100%", boxSizing: "border-box", border: "none", borderRadius: 16, background: BRAND_DARK, padding: "18px 18px 14px", display: "flex", flexDirection: "column", gap: 14, cursor: "pointer", textAlign: "left" }}>
      <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
        <span>
          <span style={{ ...mono(BRAND_LIME), display: "block" }}>Passaporte de Estádios</span>
          <span style={{ ...p(12, SOFT), display: "block", marginTop: 2 }}>Documento oficial do torcedor</span>
        </span>
        <span style={{ ...circle, background: BRAND_LIME }}><Icon name="stadium" size={22} color={BRAND_DARK} /></span>
      </span>
      <span style={{ display: "flex", gap: 12, alignItems: "center", width: "100%" }}>
        <Avatar url={me.avatar} name={me.name} size={44} />
        <span style={{ minWidth: 0, flex: 1 }}>
          <span style={{ ...p(16, "#fff", 600), display: "block", overflowWrap: "anywhere" }}>{me.name}</span>
          {me.username && <span style={{ ...p(12, SOFT), display: "block" }}>@{me.username}</span>}
        </span>
      </span>
      <span style={{ ...p(11, BRAND_LIME, 700), alignSelf: "flex-start", background: PALETTE_GREEN[800], borderRadius: 999, padding: "4px 10px" }}>Nível {tier.level} · {tier.name}</span>
      <span style={{ display: "flex", gap: 28 }}>
        {numbers.map(([n, one, many]) => <span key={many}><span style={{ ...p(20, "#fff", 700), display: "block" }}>{num(n)}</span><span style={{ ...p(12, SOFT), display: "block" }}>{n === 1 ? one : many}</span></span>)}
      </span>
      <span aria-hidden="true" style={{ display: "flex", gap: 10 }}>
        {Array.from({ length: SLOTS }, (_, i) => i < stadiums
          ? <span key={i} style={{ ...circle, background: PALETTE_GREEN[800], border: `1.5px solid ${BRAND_LIME}` }}><Icon name="stadium" size={18} color={BRAND_LIME} /></span>
          : <span key={i} style={{ ...circle, border: `1.5px dashed ${BRAND_LIME}`, opacity: 0.45 }}><Lock size={18} color={BRAND_LIME} strokeWidth={iconStroke(18)} /></span>)}
      </span>
      <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, width: "100%" }}>
        <span style={mono(SOFT)}>ID #{me.id.slice(0, 4)} · Ativação {dayLabel(me.since)}</span>
        <span style={{ ...mono(BRAND_DARK), background: BRAND_LIME, borderRadius: 999, padding: "3px 8px" }}>Ativo</span>
      </span>
    </button>
  );
}
