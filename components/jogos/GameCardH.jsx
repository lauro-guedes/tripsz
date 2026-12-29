import { kickoffParts } from "../../lib/calendarUtils";
import { teamLabel } from "../../lib/textUtils";
import { BORDER, FONT_DISPLAY, FONT_MONO, GREEN, MUTED, TEXT } from "../../lib/tokens";
import TeamBadge from "../TeamBadge";
import { Icon } from "../ui/Icon";

const mono = (color) => ({ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, color, textTransform: "uppercase", margin: 0 });

/** Jogo do calendário da pessoa (linha de saved_games): data, os dois times com a hora no meio e o estádio. */
export function GameCardH({ game }) {
  const k = kickoffParts(game.kickoff);
  const team = (name, logo) => (
    <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <TeamBadge name={name} url={logo} size={40} resolve />
      <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 14, lineHeight: 1.25, color: TEXT, margin: 0, textAlign: "center", overflowWrap: "anywhere" }}>{teamLabel(name)}</p>
    </div>
  );
  return (
    <article style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 12, padding: "14px 16px", display: "flex", flexDirection: "column", gap: 12 }}>
      <p style={mono(GREEN)}>{k.weekdayAbbr}, {String(k.day).padStart(2, "0")} {k.monthAbbr}</p>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {team(game.home_team, game.home_logo)}
        <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 28, lineHeight: 1.2, color: GREEN, margin: 0 }}>{k.time}</p>
        {team(game.away_team, game.away_logo)}
      </div>
      <p style={{ display: "flex", gap: 6, alignItems: "flex-start", fontFamily: FONT_DISPLAY, fontSize: 12, lineHeight: 1.35, color: MUTED, margin: 0 }}>
        <Icon name="stadium" size={14} color={GREEN} />{[game.venue_name, game.venue_city, game.league_name].filter(Boolean).join(" · ")}
      </p>
    </article>
  );
}
