"use client";
import { Check, ChevronRight, MapPin, Search, X } from "lucide-react";
import { useState } from "react";
import { countryPt } from "../../lib/countryPt";
import { computeTier, XP_TIERS } from "../../lib/fanLevels";
import { POST_BODY_MAX } from "../../lib/socialPostRules";
import { BODY, BORDER, GREEN, GREEN_SOFT, MUTED, SLATE, TEXT } from "../../lib/tokens";
import { xpBreakdown } from "../../lib/xpRules";
import { CardTag, GameCardH } from "../jogos/GameCardH";
import { ErrorNote, JogosPage } from "../jogos/siteKit";
import { StadiumPhoto } from "../site/StadiumPhoto";
import { Button } from "../ui/Button";
import { Loading } from "../ui/Loading";
import { AvaliarEstadio } from "./AvaliarEstadio";
import { PhotoPicker, VisibilityPicker } from "./PhotoPicker";
import { SocialShell } from "./ui";
import { distanceLabel, plural, useCheckin, useCheckinDone } from "./useCheckin";
import { useMyId } from "./useMyId";
import { num, useMyPassport, xpPct } from "./useMyPassport";

const VIS = { public: "Público", friends: "Seguidores", private: "Só eu" };
const CSS = `
.vda-jg.vda-ck { max-width: 640px; gap: 20px; }
.vda-ck-row { width: 100%; box-sizing: border-box; min-height: 72px; display: flex; gap: 12px; align-items: center; padding: 12px; background: #fff; border: 1px solid ${BORDER}; border-radius: 12px; text-align: left; font-family: inherit; }
button.vda-ck-row { cursor: pointer; }
button.vda-ck-row:disabled { cursor: default; background: transparent; }
.vda-ck-row b, .vda-ck-row small { display: block; }
.vda-ck-row b { font-size: 16px; font-weight: 600; line-height: 1.3; color: ${TEXT}; overflow-wrap: anywhere; }
.vda-ck-row small { margin-top: 2px; font-size: 13px; line-height: 1.4; color: ${MUTED}; }
.vda-ck-game { width: 100%; padding: 0; border: none; background: none; font: inherit; text-align: inherit; cursor: pointer; border-radius: 12px; }
.vda-ck-game[aria-pressed="true"] { box-shadow: 0 0 0 2px ${GREEN}; }
.vda-ck textarea.vda-jg-field { height: auto; padding: 12px 14px; line-height: 1.5; resize: vertical; }
.vda-ck .vda-jg-head > button { display: inline-flex !important; width: 44px; justify-content: center; color: ${TEXT}; }
.vda-ck [role="button"][aria-pressed] { min-height: 44px; box-sizing: border-box; display: flex; align-items: center; }
.vda-ck [aria-label="Adicionar foto"] { border: 1.5px dashed ${MUTED} !important; background: #fff !important; }
@media (max-width: 700px) {
  .vda-jg.vda-ck { margin: 0; padding: 0 16px 32px; }
  .vda-jg.vda-ck > * { margin-left: 0; margin-right: 0; }
  .vda-jg.vda-ck > .vda-jg-head { margin: 0 -16px; }
}
`;

const Thumb = ({ s }) => (
  <span style={{ width: 48, height: 48, borderRadius: 8, overflow: "hidden", flexShrink: 0 }}>
    <span style={{ display: "block", width: 86, height: 48, marginLeft: -19 }}><StadiumPhoto stadium={{ name: s.name, city: s.city, photo: null, lookup: true }} alt="" iconSize={20} /></span>
  </span>
);
const where = (s) => [s.city, countryPt(s.country)].filter(Boolean).join(", ");

function Tela({ title, onClose, onNavigate, onLogout, children }) {
  return (
    <SocialShell active="central" wide onNavigate={onNavigate} onLogout={onLogout}>
      <style>{CSS}</style>
      <JogosPage className="vda-ck">
        <div className="vda-jg-head vda-jg-sub">
          <h1>{title}</h1>
          <button type="button" aria-label="Fechar" className="vda-jg-back" onClick={onClose} style={{ marginTop: 0 }}><X size={24} aria-hidden="true" /></button>
        </div>
        {children}
      </JogosPage>
    </SocialShell>
  );
}

/** O que o check-in rendeu e quanto falta para a próxima categoria. Só com o jogo já no Passaporte. */
function Rendeu({ gameId }) {
  const { games } = useMyPassport();
  if (!games) return null;
  const all = xpBreakdown(games);
  const xp = all.byId.get(gameId);
  if (!xp) return null;
  const tier = computeTier(all.total);
  const next = XP_TIERS.find((t) => t.level === tier.level + 1) || null;
  return (
    <>
      <section aria-label="XP deste check-in" className="vda-jg-card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}><p className="vda-jg-label">Este check-in rendeu</p><p style={{ fontSize: 22, fontWeight: 800, color: GREEN }}>+{num(xp.total)} XP</p></div>
        {xp.parts.map((p) => <p key={p.key} style={{ display: "flex", justifyContent: "space-between", gap: 12, fontSize: 14, fontWeight: 600, color: BODY }}>{p.label}<span style={{ color: GREEN }}>+{p.xp}</span></p>)}
      </section>
      <section aria-label="Seu nível" className="vda-jg-card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "baseline" }}><p style={{ fontSize: 15, fontWeight: 600, color: TEXT }}>Nível {tier.level} · {tier.name}</p><p className="vda-jg-label">{num(all.total)}{next ? ` / ${num(next.min)}` : ""} XP</p></div>
        <div style={{ height: 8, borderRadius: 4, background: BORDER, overflow: "hidden" }}><div style={{ width: `${xpPct(all.total, next)}%`, height: "100%", background: GREEN }} /></div>
        <p className="vda-jg-text">{next ? `Faltam ${num(next.min - all.total)} XP para ${next.name}` : "Você chegou à categoria mais alta."}</p>
      </section>
    </>
  );
}

function Concluido({ done, onNavigate, onLogout }) {
  const { game, stadium, reg } = done;
  const d = useCheckinDone(done, onNavigate);
  const [rating, setRating] = useState(true); // etapa opcional: abre por cima, e ao fechar aparece esta tela
  const feed = () => onNavigate("feed");
  return (
    <Tela title="Check-in" onClose={feed} onNavigate={onNavigate} onLogout={onLogout}>
      <div style={{ position: "relative", marginBottom: 32 }}>
        <div style={{ height: 160, borderRadius: 16, overflow: "hidden", display: "flex", alignItems: "center" }}><div style={{ width: "100%", flexShrink: 0 }}><StadiumPhoto stadium={{ name: stadium.name, city: stadium.city, photo: null, lookup: true }} alt="" /></div></div>
        <span style={{ position: "absolute", left: "50%", bottom: -36, marginLeft: -40, width: 80, height: 80, borderRadius: 40, boxSizing: "border-box", border: "4px solid #fff", background: GREEN, display: "flex", alignItems: "center", justifyContent: "center" }}><Check size={36} color="#fff" aria-hidden="true" /></span>
      </div>
      <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: 6, alignItems: "center" }}>
        <h2 style={{ fontSize: 28 }}>Check-in feito!</h2>
        <p className="vda-jg-text">{[stadium.name, game && `${game.home} × ${game.away}`].filter(Boolean).join(" · ")}</p>
        <p className="vda-jg-text">{d.registered ? "O jogo já está no seu Passaporte." : d.note} Visível para: {VIS[d.visibility] || "Público"}.</p>
      </div>
      {d.registered && <Rendeu gameId={reg.game.id} />}
      <ErrorNote>{d.error?.text}</ErrorNote>
      <div className="vda-jg-stack" style={{ gap: 12 }}>
        {d.registered && <button type="button" className="vda-ck-row" onClick={d.companions}><span style={{ flex: 1 }}><b>Quem foi com você?</b><small>Marque amigos ou convide alguém</small></span><ChevronRight size={20} color={MUTED} aria-hidden="true" /></button>}
        <button type="button" className="vda-ck-row" onClick={() => setRating(true)}><span style={{ flex: 1 }}><b>Avaliar o estádio</b><small>Cinco itens, de 0 a 5 estrelas</small></span><CardTag gray>Opcional</CardTag><ChevronRight size={20} color={MUTED} aria-hidden="true" /></button>
        {d.visibility === "private"
          ? <><Button fullWidth onClick={d.share} disabled={d.sharing}>{d.sharing ? "Compartilhando..." : "Compartilhar no feed"}</Button><Button variant="secondaryMuted" fullWidth onClick={feed}>Voltar ao Início</Button></>
          : <Button fullWidth onClick={feed}>Ver no feed</Button>}
      </div>
      {rating && <AvaliarEstadio source={{ postId: done.post.id }} stadium={stadium} onClose={() => setRating(false)} />}
    </Tela>
  );
}

/** Check-in no site: escolher o estádio onde a pessoa está, o jogo de agora e publicar. */
export function CheckinSite({ onNavigate, onLogout }) {
  const userId = useMyId();
  const c = useCheckin();
  const { phase, stadiums, chosen, changing, game } = c;
  if (c.done) return <Concluido done={c.done} onNavigate={onNavigate} onLogout={onLogout} />;
  const page = (title, children) => <Tela title={title} onClose={() => onNavigate("central")} onNavigate={onNavigate} onLogout={onLogout}>{children}</Tela>;
  const note = (title, body) => (
    <div className="vda-jg-card" role="status" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center" }}>
      <MapPin size={32} color={GREEN} aria-hidden="true" />
      <p style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.3, color: TEXT }}>{title}</p>
      <p className="vda-jg-text">{body}</p>
      <Button onClick={c.locate}>Tentar de novo</Button>
    </div>
  );
  if (phase === "locating") return page("Onde você está?", <><Loading text="Procurando estádios perto de você..." compact /><p className="vda-jg-text" style={{ textAlign: "center" }}>Permita o acesso à localização se o navegador pedir.</p></>);
  if (phase !== "ready") return page("Onde você está?", note(phase === "denied" ? "Sem localização" : "Não foi possível conferir o local", c.message));
  if (stadiums.length === 0) return page("Onde você está?", note("Nenhum estádio por perto", "O check-in só vale dentro do estádio. Quando estiver lá, tente de novo."));

  if (!chosen || changing) {
    return page("Onde você está?", (
      <>
        <div style={{ position: "relative" }}>
          <Search size={20} color={MUTED} aria-hidden="true" style={{ position: "absolute", left: 14, top: 14 }} />
          <input type="search" className="vda-jg-field" style={{ paddingLeft: 44 }} aria-label="Buscar estádio ou time" placeholder="Buscar estádio ou time" value={c.query} onChange={(e) => c.setQuery(e.target.value)} />
        </div>
        <button type="button" className="vda-jg-link" style={{ display: "inline-flex", gap: 6, alignItems: "center", alignSelf: "flex-start" }} onClick={c.locate}><MapPin size={18} aria-hidden="true" />Atualizar minha localização</button>
        <p className="vda-jg-label">Perto de você</p>
        <ul className="vda-jg-list" style={{ gap: 12 }}>
          {c.shown.map((s) => (
            <li key={s.key}>
              <button type="button" className="vda-ck-row" disabled={!s.atStadium} onClick={() => c.choose(s)}>
                <Thumb s={s} /><span style={{ flex: 1, minWidth: 0 }}><b>{s.name}</b><small>{where(s)} · {distanceLabel(s.distance)}</small></span>
                <CardTag gray={!s.atStadium}>{s.atStadium ? "Você está aqui" : "Longe"}</CardTag>
              </button>
            </li>
          ))}
        </ul>
        {c.shown.length === 0 && <p className="vda-jg-text">Nenhum estádio com esse nome por perto.</p>}
        {!stadiums.some((s) => s.atStadium) && <p className="vda-jg-text">Você ainda não está dentro de um estádio. O check-in só vale lá dentro.</p>}
      </>
    ));
  }

  return page("Check-in", (
    <>
      <button type="button" className="vda-ck-row" aria-label={`Trocar estádio. Selecionado: ${chosen.name}`} onClick={() => c.setChanging(true)}><Thumb s={chosen} /><span style={{ flex: 1, minWidth: 0 }}><b>{chosen.name}</b><small>{where(chosen)} · {distanceLabel(chosen.distance)}</small></span><ChevronRight size={20} color={MUTED} aria-hidden="true" /></button>
      <p className="vda-jg-label">Qual é o jogo?</p>
      {chosen.games.length === 0 && <p className="vda-jg-text">Nenhum jogo acontecendo agora neste estádio. Você ainda pode fazer o check-in sem jogo.</p>}
      {chosen.games.map((g) => {
        const on = c.fixtureId === g.fixtureId;
        const row = { kickoff: g.kickoff, home_team: g.home, home_logo: g.homeLogo, away_team: g.away, away_logo: g.awayLogo, venue_name: chosen.name, venue_city: chosen.city, league_name: g.competition };
        return (
          <button key={g.fixtureId} type="button" className="vda-ck-game" aria-pressed={on} aria-label={`Jogo ${g.home} × ${g.away}`} onClick={() => c.setFixtureId(on ? null : g.fixtureId)}>
            <GameCardH game={row} tag={on && <CardTag>Selecionado</CardTag>} status="Hoje">{g.presentCount > 0 && <p style={{ fontSize: 13, fontWeight: 600, color: GREEN }}>{plural(g.presentCount, "torcedor presente", "torcedores presentes")}</p>}</GameCardH>
          </button>
        );
      })}
      {chosen.games.length > 0 && <p className="vda-jg-text">{game ? "Clique de novo no jogo para fazer o check-in só no estádio." : "Sem escolher um jogo, o check-in vale só para o estádio."} Jogos de outras datas entram em Registrar jogo.</p>}
      <label style={{ display: "flex", gap: 12, alignItems: "center", background: c.confirmed ? GREEN_SOFT : "#fff", border: `1px solid ${c.confirmed ? GREEN : SLATE}`, borderRadius: 12, padding: 16, cursor: "pointer" }}>
        <input type="checkbox" checked={c.confirmed} onChange={(e) => c.setConfirmed(e.target.checked)} style={{ width: 22, height: 22, margin: 0, flexShrink: 0, accentColor: GREEN }} />
        <span><b style={{ display: "block", fontSize: 15, lineHeight: 1.35, color: TEXT }}>Estou no estádio</b><span className="vda-jg-text">{game ? "Confirmo minha presença nesta partida." : "Confirmo minha presença neste estádio."}</span></span>
      </label>
      <PhotoPicker photos={c.photos} setPhotos={c.setPhotos} userId={userId} />
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <label htmlFor="vda-ck-texto" style={{ fontSize: 14, fontWeight: 600, color: TEXT }}>Legenda</label>
        <textarea id="vda-ck-texto" className="vda-jg-field" rows={3} placeholder="Conte como está sendo..." value={c.body} onChange={(e) => c.setBody(e.target.value.slice(0, POST_BODY_MAX))} />
        <p className="vda-jg-text" style={{ fontSize: 12, textAlign: "right" }}>{c.body.length}/{POST_BODY_MAX}</p>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}><p style={{ fontSize: 14, fontWeight: 600, color: TEXT }}>Quem pode ver?</p><VisibilityPicker value={c.visibility} onChange={c.setVisibility} /></div>
      <ErrorNote>{c.error?.text}</ErrorNote>
      <Button fullWidth onClick={c.publish} disabled={!c.confirmed || c.publishing}>{c.publishing ? "Publicando..." : "Publicar check-in"}</Button>
    </>
  ));
}
