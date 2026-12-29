"use client";
import { Trophy } from "lucide-react";
import { BRAND_DARK, BRAND_LIME, GREEN, PALETTE_GREEN, SAGE, SAGE_BORDER } from "../../lib/tokens";
import { Icon, iconStroke } from "../ui/Icon";

/** O visual de cada nível de torcedor (na ordem de XP_TIERS): do branco ao verde-escuro, com a bola no lugar do pino no nível 2. */
export const LEVEL_LOOK = [
  { bg: "#fff", border: SAGE_BORDER, tag: GREEN, iconBg: "#eaf6e6", icon: "sofa" },
  { bg: SAGE, tag: GREEN, iconBg: "#fff", icon: "soccerBall" },
  { bg: PALETTE_GREEN[100], tag: PALETTE_GREEN[800], iconBg: "#fff", icon: "globe" },
  { bg: GREEN, tag: "#fff", iconBg: "rgba(255,255,255,0.22)", icon: "trophy", dark: true },
  { bg: BRAND_DARK, tag: BRAND_LIME, iconBg: BRAND_LIME, iconColor: BRAND_DARK, icon: "crown", dark: true },
];

/** O ícone do nível dentro do círculo da cor dele. */
export function LevelIcon({ look, size = 48 }) {
  const color = look.iconColor || (look.dark ? "#fff" : BRAND_DARK);
  return (
    <span aria-hidden="true" style={{ width: size, height: size, borderRadius: 999, background: look.iconBg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      {look.icon === "trophy" ? <Trophy size={24} color={color} strokeWidth={iconStroke(24)} /> : <Icon name={look.icon} size={24} color={color} style={look.icon === "soccerBall" ? { transform: "translate(-3.2px, -3.2px) scale(1.15)" } : { alignItems: "center" }} />}
    </span>
  );
}
