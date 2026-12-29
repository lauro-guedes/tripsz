import { kickoffParts, todayInSaoPaulo } from "../../lib/calendarUtils";
import { teamLabel } from "../../lib/textUtils";
import { BG_ALT, BORDER, FONT_DISPLAY, FONT_MONO, GREEN, GREEN_SOFT, GREEN_SOFT_BORDER, MUTED, TEXT } from "../../lib/tokens";
import TeamBadge from "../TeamBadge";
import { Icon } from "../ui/Icon";

const mono = (color) => ({ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, color, textTransform: "uppercase", margin: 0 });

/** Etiqueta no canto do cartão: verde (recém-adicionado, XP) ou cinza (já passou, distância). */
export function CardTag({ children, gray, title }) {
  return <span title={title} style={{ ...mono(gray ? MUTED : GREEN), background: gray ? BG_ALT : GREEN_SOFT, border: `1px solid ${gray ? BG_ALT : GREEN_SOFT_BORDER}`, borderRadius: 4, padding: "5px 10px", whiteSpace: "nowrap" }}>{children}</span>;
}

/**
 * Cartão de jogo do site: data, os dois times com a hora (ou o placar) no meio e o estádio.
 * `game` tem o formato de uma linha de saved_games. `center` troca a hora por outro texto e `status` é a linha
 * embaixo dele; `tag` fica no canto e `children` no rodapé.
 */
export function GameCardH({ game, center, status, tag, past = false, children }) {
  const k = kickoffParts(game.kickoff);
  const year = k.year === Number(todayInSaoPaulo().slice(0, 4)) ? "" : ` ${k.year}`;
  const place = [game.venue_name, game.venue_city, game.league_name].filter(Boolean).join(" · ");
  const team = (name, logo) => (
    <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <TeamBadge name={name} url={logo} size={40} resolve />
      <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 14, lineHeight: 1.25, color: TEXT, margin: 0, textAlign: "center", overflowWrap: "anywhere" }}>{teamLabel(name)}</p>
    </div>
  );
  return (
    <article style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 12, padding: "14px 16px", display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
        <p style={mono(GREEN)}>{k.weekdayAbbr}, {String(k.day).padStart(2, "0")} {k.monthAbbr}{year}</p>
        {tag}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {team(game.home_team, game.home_logo)}
        <div style={{ textAlign: "center" }}>
          <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 28, lineHeight: 1.2, color: past ? TEXT : GREEN, margin: 0, whiteSpace: "nowrap" }}>{center ?? k.time}</p>
          {status && <p style={{ ...mono(MUTED), marginTop: 2 }}>{status}</p>}
        </div>
        {team(game.away_team, game.away_logo)}
      </div>
      {place && (
        <p style={{ display: "flex", gap: 6, alignItems: "flex-start", fontFamily: FONT_DISPLAY, fontSize: 12, lineHeight: 1.35, color: MUTED, margin: 0 }}>
          <Icon name="stadium" size={14} color={GREEN} />{place}
        </p>
      )}
      {children}
    </article>
  );
}
