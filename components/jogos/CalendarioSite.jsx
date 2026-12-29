"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { WEEKDAY_HEADERS, formatLongDate, kickoffParts, monthName, monthTitle } from "../../lib/calendarUtils";
import { BG_ALT, FONT_DISPLAY, GREEN, GREEN_SOFT, MUTED, TEXT } from "../../lib/tokens";
import { SocialShell } from "../social/ui";
import { Button } from "../ui/Button";
import { Loading } from "../ui/Loading";
import { JogoSalvoCard } from "./JogoSalvoCard";
import { EmptyBox, ErrorNote, JogosPage, SubHead } from "./siteKit";
import { useMonth } from "./useMonth";

const CSS = `
.vda-cal-cols { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 32px; align-items: start; }
.vda-cal { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; }
.vda-cal > * { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; height: 64px; box-sizing: border-box; padding: 0; border: none; border-radius: 8px; background: none; font: 600 15px ${FONT_DISPLAY}; color: ${TEXT}; }
.vda-cal > .wd { height: 28px; }
.vda-cal > button { cursor: pointer; background: ${GREEN_SOFT}; }
.vda-cal i { width: 5px; height: 5px; border-radius: 5px; background: ${GREEN}; }
.vda-cal > button[aria-pressed="true"] { background: ${GREEN}; color: #fff; }
.vda-cal > button[aria-pressed="true"] i { background: #fff; }
.vda-cal-nav { width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; border: none; border-radius: 8px; background: ${BG_ALT}; cursor: pointer; }
@media (max-width: 1000px) { .vda-cal-cols { grid-template-columns: minmax(0, 1fr); gap: 20px; } }
@media (max-width: 768px) {
  .vda-cal-cols { gap: 16px; }
  .vda-cal { gap: 2px; }
  .vda-cal > * { height: 44px; font-size: 13px; }
  .vda-cal-box { padding: 8px 6px !important; }
  .vda-cal-nav { background: none; }
}
`;

/** Calendário no site: o mês com os dias que têm jogo guardado e, ao lado, os jogos do mês ou do dia escolhido. */
export function CalendarioSite({ onNavigate, onLogout }) {
  const { games, error, remove, removingId, view, goMonth, grid, daysWithGames, monthGames } = useMonth({ onLogout });
  const [picked, setPicked] = useState(null);
  const day = picked && daysWithGames.has(picked) ? picked : null; // remover o último jogo do dia volta para o mês
  const list = day ? monthGames.filter((g) => g.parts.dateKey === day) : monthGames;
  const move = (delta) => { setPicked(null); goMonth(delta); };
  const k = day && kickoffParts(`${day}T12:00:00-03:00`);
  const title = k ? `${k.weekdayAbbr}, ${String(k.day).padStart(2, "0")} ${k.monthAbbr}` : monthTitle(view.year, view.month);

  return (
    <SocialShell active="calendario" wide onNavigate={onNavigate} onLogout={onLogout}>
      <style>{CSS}</style>
      <JogosPage>
        <SubHead title="Calendário" onBack={() => onNavigate("jogos")}><Button onClick={() => onNavigate("buscar")}>Buscar jogos</Button></SubHead>
        <ErrorNote>{error}</ErrorNote>
        <div className="vda-cal-cols">
          <div className="vda-jg-stack">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <button type="button" className="vda-cal-nav" aria-label="Mês anterior" onClick={() => move(-1)}><ChevronLeft size={22} color={TEXT} aria-hidden="true" /></button>
              <h2 aria-live="polite" style={{ fontSize: 20 }}>{monthTitle(view.year, view.month)}</h2>
              <button type="button" className="vda-cal-nav" aria-label="Próximo mês" onClick={() => move(1)}><ChevronRight size={22} color={TEXT} aria-hidden="true" /></button>
            </div>
            <div className="vda-jg-card vda-cal-box">
              <div className="vda-cal">
                {WEEKDAY_HEADERS.map((d) => <span key={d} className="wd vda-jg-label">{d}</span>)}
                {grid.flat().map((c) => {
                  if (!c.inMonth) return <span key={c.dateKey} />;
                  if (!daysWithGames.has(c.dateKey)) return <span key={c.dateKey}>{c.day}</span>;
                  return <button key={c.dateKey} type="button" aria-pressed={c.dateKey === day} aria-label={`${formatLongDate(c.dateKey)}, com jogo`} onClick={() => setPicked(c.dateKey === day ? null : c.dateKey)}>{c.day}<i /></button>;
                })}
              </div>
            </div>
          </div>
          <div className="vda-jg-stack">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, minHeight: 44 }}>
              <p className="vda-jg-label" role="status">{title}{games && ` · ${list.length} ${list.length === 1 ? "jogo" : "jogos"}`}</p>
              {day && <button type="button" className="vda-jg-link" onClick={() => setPicked(null)}>Ver o mês todo</button>}
            </div>
            {!games && <Loading text="Carregando seu calendário..." compact />}
            {games && list.length === 0 && !error && (
              <EmptyBox title={`Nenhum jogo em ${monthName(view.month)}`} text="Busque um jogo a que você quer ir e guarde no calendário."><Button variant="outline" onClick={() => onNavigate("buscar")}>Buscar jogos</Button></EmptyBox>
            )}
            <ul className="vda-jg-list">{list.map((g) => <li key={g.id}><JogoSalvoCard game={g} onRemove={remove} removingId={removingId} /></li>)}</ul>
            <p style={{ fontSize: 12, lineHeight: 1.5, color: MUTED }}>Horários de Brasília. Salvar um jogo não reserva ingressos.</p>
          </div>
        </div>
      </JogosPage>
    </SocialShell>
  );
}
