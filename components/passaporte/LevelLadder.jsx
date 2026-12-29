"use client";
import { Check, Lock } from "lucide-react";
import { XP_TIERS } from "../../lib/fanLevels";
import { BRAND_DARK, BRAND_LIME, GREEN } from "../../lib/tokens";
import { num } from "../social/useMyPassport";
import { iconStroke } from "../ui/Icon";
import { LEVEL_LOOK, LevelIcon } from "./LevelIcon";
import { mono, teko, ui } from "./PassportCard";

/** Os 5 níveis, cada um com o ícone e a cor dele; `current` é o número do nível da pessoa. */
export function LevelLadder({ current }) {
  return (
    <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 10 }}>
      {XP_TIERS.map((t, i) => {
        const look = LEVEL_LOOK[i];
        const now = t.level === current;
        const Mark = t.level < current ? Check : Lock;
        const ink = look.dark ? "#fff" : BRAND_DARK;
        return (
          <li key={t.level} aria-current={now ? "step" : undefined} style={{ background: look.bg, border: `1px solid ${look.border || look.bg}`, borderRadius: 16, padding: 14, display: "flex", gap: 14, alignItems: "flex-start", boxShadow: now ? `0 0 0 2px #fff, 0 0 0 4px ${GREEN}` : "none" }}>
            <LevelIcon look={look} />
            <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, minHeight: 20, alignItems: "center" }}>
                <p style={mono(look.tag)}>Nível {t.level}</p>
                {now ? <span style={{ ...mono(BRAND_DARK), background: BRAND_LIME, borderRadius: 999, padding: "3px 8px" }}>Atual</span> : <><Mark size={16} color={ink} strokeWidth={iconStroke(16)} aria-hidden="true" /><span className="vda-sr">{t.level < current ? "Alcançado" : "Bloqueado"}</span></>}
              </div>
              <h3 style={{ ...teko(28, ink), textTransform: "uppercase" }}>{t.name}</h3>
              <p style={mono(ink)}>{t.max === Infinity ? `${num(t.min)}+ XP` : `${num(t.min)}–${num(t.max)} XP`}</p>
              <p style={ui(13, look.dark ? "#fff" : "#2c5446")}>{t.perk}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
