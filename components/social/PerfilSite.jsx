"use client";
import { Heart, MoreVertical, Share2, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { loadBadgeContext } from "../../lib/badgeContext";
import { XP_TIERS } from "../../lib/fanLevels";
import { stampDate, stampsFromGames } from "../../lib/stamps";
import { BG, BODY, BORDER, BRAND_DARK, FONT_DISPLAY, FONT_MONO, GREEN, GREEN_SOFT, MUTED, TEXT } from "../../lib/tokens";
import { computeBadgeCategories } from "../conta/MinhasConquistas";
import { Message } from "../convite/ConviteUi";
import { StadiumCover } from "../site/StadiumCover";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Stamp } from "../ui/Stamp";
import { ConquistasTab } from "./ConquistasTab";
import { LevelCard } from "./LevelCard";
import { ProfilePosts } from "./ProfilePosts";
import { SiteTabs } from "./SiteTabs";
import { Avatar, SocialShell } from "./ui";
import { num, useMyPassport } from "./useMyPassport";

const CSS = `
.vda-perf-cover { position: relative; height: 220px; overflow: hidden; background: ${BRAND_DARK}; }
.vda-perf-tint { position: absolute; inset: 0; background: rgba(11,61,46,0.45); }
.vda-perf { position: relative; max-width: 1120px; margin: 0 auto; padding: 0 0 72px; display: grid; grid-template-columns: 320px minmax(0, 1fr); gap: 32px; align-items: start; font-family: ${FONT_DISPLAY}; }
.vda-perf p, .vda-perf h1, .vda-perf h2 { margin: 0; }
.vda-perf-side, .vda-perf-main { display: flex; flex-direction: column; gap: 20px; min-width: 0; }
.vda-perf-side { margin-top: -40px; }
.vda-perf-main { padding-top: 24px; }
.vda-perf-id { background: #fff; border: 1px solid ${BORDER}; border-radius: 16px; padding: 24px; display: flex; flex-direction: column; gap: 12px; }
.vda-perf-level { font-family: ${FONT_MONO}; font-weight: 700; font-size: 11px; color: ${GREEN}; text-transform: uppercase; }
.vda-perf-pill, .vda-perf-inline { display: none; }
.vda-perf-count { border: none; background: none; padding: 0; text-align: left; font-family: inherit; }
button.vda-perf-count { cursor: pointer; min-height: 44px; }
.vda-perf-acts { display: flex; flex-direction: column; gap: 8px; }
.vda-perf-more { display: flex; flex-wrap: wrap; gap: 0 20px; }
.vda-perf-link { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0; border: none; background: none; cursor: pointer; font-family: inherit; font-weight: 600; font-size: 14px; color: ${BODY}; }
.vda-perf-nums { margin: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
.vda-perf-nums > div { background: #fff; border: 1px solid ${BORDER}; border-radius: 16px; padding: 16px 24px; }
.vda-perf-stamps { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 16px; }
.vda-perf-plan > div { margin: 0 !important; }
.vda-perf-plan > div [role="button"] { padding: 13px 14px !important; }
.vda-perf .vda-post-grid { gap: 12px !important; }
.vda-perf .vda-post-grid > div { aspect-ratio: auto !important; height: 240px; border-radius: 12px; border: 1px solid ${BORDER}; box-sizing: border-box; }
.vda-perf-posts > div { padding-left: 0 !important; padding-right: 0 !important; padding-top: 0 !important; }
.vda-perf-checkins { max-width: 600px; }
@media (max-width: 1200px) { .vda-perf { margin: 0 40px; gap: 24px; } }
@media (max-width: 1000px) { .vda-perf { grid-template-columns: 280px minmax(0, 1fr); margin: 0 24px; } .vda-perf-nums { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; } .vda-perf .vda-post-grid > div { height: 160px; } }
@media (max-width: 768px) {
  .vda-perf-cover { height: 150px; }
  .vda-perf { grid-template-columns: minmax(0, 1fr); gap: 0; margin: 0; padding-bottom: 0; background: #fff; }
  .vda-perf-side { margin-top: -48px; gap: 0; padding: 0 16px; }
  .vda-perf-id { background: none; border: none; border-radius: 0; padding: 0 0 12px; gap: 8px; }
  .vda-perf-side > section, .vda-perf-side .vda-perf-level, .vda-perf-follow, .vda-perf-nums { display: none !important; }
  .vda-perf-pill { display: inline-flex; align-items: center; gap: 6px; background: ${GREEN_SOFT}; color: ${GREEN}; border-radius: 999px; padding: 4px 10px; font-weight: 700; font-size: 11px; white-space: nowrap; }
  .vda-perf-inline { display: flex; flex-wrap: wrap; align-items: center; gap: 0 20px; }
  .vda-perf-inline .vda-perf-count { display: inline-flex; align-items: center; gap: 5px; min-height: 44px; }
  .vda-perf-inline b { font-size: 17px; color: ${TEXT}; }
  .vda-perf-plan { padding-bottom: 12px; }
  .vda-perf-main { padding-top: 0; gap: 0; }
  .vda-perf-locked { margin: 8px 16px 32px; }
  .vda-perf-panel { background: ${BG}; min-height: 160px; padding-bottom: 32px; }
  .vda-perf .vda-post-grid { gap: 3px !important; }
  .vda-perf .vda-post-grid > div { height: auto; aspect-ratio: 1 / 1 !important; border-radius: 0; border: none; }
  .vda-perf-checkins { max-width: none; padding: 16px 16px 0; }
  .vda-perf-stamps { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; padding: 16px; }
}
`;

const iconBtn = { width: 44, height: 44, border: "none", borderRadius: 22, background: "rgba(15,23,42,0.6)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" };

/** Quantas conquistas a pessoa já desbloqueou (a mesma conta da tela Conquistas). Nulo enquanto carrega ou se falhar. */
function useUnlocked(enabled) {
  const [n, setN] = useState(null);
  useEffect(() => {
    if (!enabled) return undefined;
    let alive = true;
    loadBadgeContext().then((ctx) => { if (alive && ctx) setN(computeBadgeCategories(ctx).flatMap((c) => c.badges).filter((b) => b.unlocked).length); }).catch(() => {});
    return () => { alive = false; };
  }, [enabled]);
  return n;
}

function Carimbos({ stamps, self, onNavigate }) {
  if (stamps.length === 0) return (
    <div style={{ padding: "32px 16px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center" }}>
      <h2 style={{ fontWeight: 700, fontSize: 18, color: TEXT }}>Ainda sem carimbos</h2>
      <p style={{ fontSize: 14, color: MUTED }}>{self ? "Cada estádio que você registrar vira um carimbo aqui." : "Nenhum estádio registrado."}</p>
      {self && <Button onClick={() => onNavigate("registrar-jogo")}>Registrar jogo</Button>}
    </div>
  );
  return <div className="vda-perf-stamps">{stamps.map((s) => <Stamp key={s.stadium} tile name={s.stadium} date={stampDate(s.date)} />)}</div>;
}

/**
 * Perfil no site (o meu e o dos outros): capa, cartão com nome e nível, números e abas. Os dados e as ações vêm do PerfilSocial.
 * `plan`: cartão do plano (só no meu); `modals`: menu e escolha do clube.
 */
export function PerfilSite({ data: d, profile: p, self, share, note, onClub, onMenu, onNavigate, onLogout, plan, modals }) {
  const [tab, setTab] = useState("posts");
  const mine = useMyPassport(self);
  const unlocked = useUnlocked(self);
  const pr = d.profile;
  const rel = d.relation.state;
  const club = pr.heartClub;
  const where = [pr.city, pr.country].filter(Boolean).join(", ");
  const tier = d.stats && XP_TIERS.find((t) => t.name === d.stats.level);
  const stamps = self ? stampsFromGames(mine.games) : (d.passport?.stadiums || []).map((s) => ({ stadium: s.name, date: s.firstDate })).sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  const blocked = rel === "blocked";
  const count = (value, label, friends) => {
    const inside = <><b style={{ display: "block", fontWeight: 800, fontSize: 20, lineHeight: 1.2, color: TEXT }}>{num(value)}</b><span style={{ fontSize: 12, color: MUTED }}>{label}</span></>;
    return friends && self ? <button type="button" className="vda-perf-count" onClick={() => onNavigate("amigos", label)}>{inside}</button> : <div className="vda-perf-count">{inside}</div>;
  };
  const numbers = d.stats && [["Jogos", d.stats.games], ["Estádios", d.stats.stadiums], ["Países", d.stats.countries], self ? ["Conquistas", unlocked] : ["Ligas", d.stats.competitions]];
  const main = self ? <Button variant="secondary" fullWidth onClick={() => onNavigate("perfil-editar")}>Editar perfil</Button>
    : blocked ? <Button variant="outline" fullWidth disabled={p.busy} onClick={p.unblock}>Desbloquear</Button>
    : rel === "following" ? <Button variant="secondaryMuted" fullWidth disabled={p.busy} onClick={p.unfollow}>Seguindo</Button>
    : rel === "requested" ? <Button variant="secondaryMuted" fullWidth disabled={p.busy} onClick={p.unfollow}>Solicitado</Button>
    : <Button fullWidth disabled={p.busy} onClick={p.follow}>Seguir</Button>;
  const locked = blocked ? [`Você bloqueou @${pr.username}`, "Desbloqueie para voltar a ver o perfil e seguir."]
    : !d.canSeeContent ? ["Este perfil é privado", rel === "requested" ? "Pedido enviado. Quando for aprovado, você verá os jogos e estádios." : "Siga para ver os jogos, estádios e publicações."] : null;

  return (
    <SocialShell active={self ? "perfil" : ""} wide onNavigate={onNavigate} onLogout={onLogout}>
      <style>{CSS}</style>
      <div className="vda-perf-cover site-dark">
        {pr.coverUrl ? <><img src={pr.coverUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} /><div className="vda-perf-tint" /></> : <StadiumCover size={72} />}
        <div style={{ position: "absolute", top: 12, right: 12, display: "flex", gap: 8 }}>
          <button type="button" aria-label="Compartilhar perfil" onClick={share} style={iconBtn}><Share2 size={20} color="#fff" aria-hidden="true" /></button>
          {!self && <button type="button" aria-label="Mais opções" onClick={onMenu} style={iconBtn}><MoreVertical size={20} color="#fff" aria-hidden="true" /></button>}
        </div>
      </div>
      <div className="vda-perf">
        <div className="vda-perf-side">
          <div className="vda-perf-id">
            <Avatar url={pr.avatarUrl} name={pr.displayName} size={96} />
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 10px" }}>
              <h1 style={{ fontWeight: 800, fontSize: 26, lineHeight: 1.2, color: TEXT, overflowWrap: "anywhere" }}>{pr.displayName}</h1>
              {tier && <span className="vda-perf-pill"><Icon name={tier.icon} size={14} color={GREEN} />Nível {tier.level}</span>}
            </div>
            <p style={{ fontSize: 14, lineHeight: 1.4, color: MUTED, overflowWrap: "anywhere" }}>{[`@${pr.username}`, club && `Torce para ${club.name}`, where].filter(Boolean).join(" · ")}</p>
            {tier && <p className="vda-perf-level">Nível {tier.level} · {tier.name}</p>}
            {pr.bio && <p style={{ fontSize: 14, lineHeight: 1.5, color: BODY, whiteSpace: "pre-line", overflowWrap: "anywhere" }}>{pr.bio}</p>}
            {d.mutualCount > 0 && <p style={{ fontSize: 13, fontWeight: 600, color: GREEN }}>{d.mutualCount} {d.mutualCount === 1 ? "amigo" : "amigos"} em comum</p>}
            <div className="vda-perf-follow" style={{ display: "flex", gap: 24 }}>{count(d.counts.followers, "seguidores", true)}{count(d.counts.following, "seguindo", true)}</div>
            <div className="vda-perf-inline">
              {d.stats && count(d.stats.stadiums, "estádios")}{d.stats && count(d.stats.games, "jogos")}
              {count(d.counts.followers, "seguidores", true)}{count(d.counts.following, "seguindo", true)}
              {self && mine.games && count(mine.xp, "XP")}
            </div>
            <div className="vda-perf-acts">
              {main}
              {self && (
                <div className="vda-perf-more">
                  <button type="button" className="vda-perf-link" onClick={() => onNavigate("amigos")}><UserPlus size={18} color={GREEN} aria-hidden="true" />Encontrar torcedores</button>
                  <button type="button" className="vda-perf-link" onClick={onClub}><Heart size={18} color={GREEN} aria-hidden="true" />{club ? "Trocar clube do coração" : "Escolher clube do coração"}</button>
                </div>
              )}
            </div>
            <Message msg={note} />
            <Message msg={p.notice} />
          </div>
          {d.stats && <LevelCard level={d.stats.level} xp={self && mine.games ? mine.xp : null} />}
          {plan && <div className="vda-perf-plan">{plan}</div>}
        </div>
        <div className="vda-perf-main">
          {locked && <div className="vda-perf-locked" style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 16, padding: "32px 24px", textAlign: "center", display: "flex", flexDirection: "column", gap: 8 }}><h2 style={{ fontWeight: 700, fontSize: 18, color: TEXT }}>{locked[0]}</h2><p style={{ fontSize: 14, lineHeight: 1.5, color: MUTED }}>{locked[1]}</p></div>}
          {!locked && numbers && (
            <dl className="vda-perf-nums">
              {numbers.map(([label, value]) => (
                <div key={label}><dt style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, color: MUTED, textTransform: "uppercase" }}>{label}</dt><dd style={{ margin: "4px 0 0", fontWeight: 800, fontSize: 28, lineHeight: 1.2, color: TEXT }}>{value == null ? "–" : num(value)}</dd></div>
              ))}
            </dl>
          )}
          {!locked && (
            <>
              <SiteTabs label="Seções do perfil" value={tab} onChange={setTab} tabs={[["posts", "Publicações"], ["checkins", "Check-ins"], ["carimbos", "Carimbos"], ...(self ? [["conquistas", "Conquistas"]] : [])]} />
              <div className="vda-perf-panel">
                {tab === "posts" && <div className="vda-perf-posts"><ProfilePosts key="posts" username={pr.username} kind="post" self={self} onNavigate={onNavigate} /></div>}
                {tab === "checkins" && <div className="vda-perf-posts vda-perf-checkins"><ProfilePosts key="checkins" username={pr.username} kind="checkin" self={self} onNavigate={onNavigate} /></div>}
                {tab === "carimbos" && (self && !mine.games ? <p role="status" style={{ padding: 24, textAlign: "center", fontSize: 14, color: MUTED }}>{mine.error ? "Não foi possível carregar os seus jogos agora." : "Carregando..."}</p> : <Carimbos stamps={stamps} self={self} onNavigate={onNavigate} />)}
                {tab === "conquistas" && self && <ConquistasTab />}
              </div>
            </>
          )}
        </div>
      </div>
      {modals}
    </SocialShell>
  );
}
