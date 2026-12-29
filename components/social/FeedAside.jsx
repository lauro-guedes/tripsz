"use client";
import { Route } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { followUser, suggestedPeople, unfollowUser } from "../../lib/socialClient";
import { supabaseBrowser } from "../../lib/supabase";
import { BG_ALT, BORDER, FEEDBACK_ERROR_TEXT, FONT_DISPLAY, FONT_MONO, GREEN, MUTED, TEXT } from "../../lib/tokens";
import { GameCardH } from "../jogos/GameCardH";
import { Button } from "../ui/Button";
import { Icon, iconStroke } from "../ui/Icon";
import { Avatar } from "./ui";
import { num, useMyPassport, xpPct } from "./useMyPassport";

const card = { background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 16, boxSizing: "border-box" };
const p = (size, color, weight = 400) => ({ fontFamily: FONT_DISPLAY, fontSize: size, fontWeight: weight, color, margin: 0, lineHeight: 1.35 });
const mono = (size, color) => ({ fontFamily: FONT_MONO, fontWeight: 700, fontSize: size, color, margin: 0, textTransform: "uppercase" });

/** Coluna da esquerda do Início (computador): quem eu sou, o nível e os atalhos. */
export function FeedResumo({ me, onNavigate }) {
  const { games, xp, tier, next } = useMyPassport();
  const links = [["Meu Passaporte", "conquistas", "stadium"], ["Ranking", "ranking", "trophy"], ["Meus roteiros", "roteiros", null], ["Encontrar torcedores", "amigos", "search"]];
  return (
    <>
      <section aria-label="Meu resumo" style={{ ...card, padding: 24, display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <Avatar url={me.avatar} name={me.name} size={64} />
          <div style={{ minWidth: 0 }}>
            <p style={{ ...p(18, TEXT, 800), lineHeight: 1.2, overflowWrap: "anywhere" }}>{me.name}</p>
            {tier && <p style={{ ...mono(10, GREEN), marginTop: 4 }}>Nível {tier.level} · {tier.name}</p>}
          </div>
        </div>
        {games && (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}><p style={mono(12, TEXT)}>{num(xp)} XP</p>{next && <p style={mono(12, MUTED)}>{num(next.min)} XP</p>}</div>
            <div style={{ height: 8, borderRadius: 4, background: BG_ALT, overflow: "hidden" }}><div style={{ width: `${xpPct(xp, next)}%`, height: "100%", borderRadius: 4, background: GREEN }} /></div>
          </div>
        )}
      </section>
      <nav aria-label="Atalhos" style={{ ...card, padding: "12px 8px", display: "flex", flexDirection: "column" }}>
        {links.map(([label, key, icon]) => (
          <button key={key} type="button" onClick={() => onNavigate(key)} style={{ display: "flex", gap: 12, alignItems: "center", minHeight: 44, padding: "0 16px", border: "none", background: "none", cursor: "pointer", textAlign: "left", ...p(15, TEXT, 600) }}>{icon ? <Icon name={icon} size={20} color={GREEN} /> : <Route size={20} color={GREEN} strokeWidth={iconStroke(20)} aria-hidden="true" />}{label}</button>
        ))}
      </nav>
    </>
  );
}

/** "Próximos jogos": os que a pessoa guardou no calendário. */
export function ProximosJogos({ onNavigate }) {
  const [games, setGames] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    (async () => {
      const supabase = supabaseBrowser();
      const { data: s } = await supabase.auth.getSession();
      const id = s?.session?.user?.id;
      if (!id) return;
      const { data, error } = await supabase.from("saved_games").select("*").eq("user_id", id).gte("kickoff", new Date().toISOString()).order("kickoff", { ascending: true }).limit(2);
      if (alive) { setFailed(!!error); setGames(data || []); }
    })().catch(() => { if (alive) { setFailed(true); setGames([]); } });
    return () => { alive = false; };
  }, []);
  if (!games) return null;
  return (
    <section aria-labelledby="vda-proximos" style={{ ...card, padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
      <h2 id="vda-proximos" style={p(18, TEXT, 800)}>Próximos jogos</h2>
      {games.map((g) => <GameCardH key={g.id} game={g} />)}
      {games.length === 0 && <p style={p(14, MUTED)}>{failed ? "Não foi possível carregar seu calendário agora." : "Os jogos que você guardar no calendário aparecem aqui."}</p>}
      <Button variant={games.length ? "secondary" : "outline"} fullWidth onClick={() => onNavigate(games.length ? "calendario" : "buscar")}>{games.length ? "Ver calendário" : "Buscar jogos"}</Button>
    </section>
  );
}

/** "Torcedores para seguir": as sugestões que já existiam na tela Amigos (amigos e estádios em comum). */
export function TorcedoresParaSeguir({ onNavigate }) {
  const [people, setPeople] = useState([]);
  const [error, setError] = useState(null);
  const busy = useRef(false); // trava imediata contra clique duplo
  useEffect(() => { let alive = true; suggestedPeople().then((r) => alive && r.ok && setPeople(r.people.slice(0, 3))); return () => { alive = false; }; }, []);
  const toggle = async (who) => {
    if (busy.current) return;
    busy.current = true;
    const r = who.iFollow || who.requested ? await unfollowUser(who.username) : await followUser(who.username);
    busy.current = false;
    if (!r.ok) return setError(r.message);
    setError(null);
    const state = r.relation && r.relation.state;
    setPeople((list) => list.map((x) => (x.username === who.username ? { ...x, iFollow: state === "following", requested: state === "requested" } : x)));
  };
  if (people.length === 0) return null;
  return (
    <section aria-labelledby="vda-seguir" style={{ ...card, padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
      <h2 id="vda-seguir" style={p(18, TEXT, 800)}>Torcedores para seguir</h2>
      {error && <p role="alert" style={p(13, FEEDBACK_ERROR_TEXT)}>{error}</p>}
      {people.map((x) => (
        <div key={x.username} style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <button type="button" aria-label={`Abrir perfil de @${x.username}`} onClick={() => onNavigate("usuario", x.username)} style={{ display: "flex", gap: 12, alignItems: "center", flex: 1, minWidth: 0, border: "none", background: "none", padding: 0, cursor: "pointer", textAlign: "left" }}>
            <Avatar url={x.avatarUrl} name={x.displayName} size={44} />
            <span style={{ minWidth: 0 }}><span style={{ ...p(14, TEXT, 700), display: "block" }}>{x.displayName}</span><span style={{ ...p(12, MUTED), display: "block" }}>{x.reason || `@${x.username}`}</span></span>
          </button>
          <Button small variant={x.iFollow || x.requested ? "secondaryMuted" : "outline"} onClick={() => toggle(x)}>{x.iFollow ? "Seguindo" : x.requested ? "Solicitado" : "Seguir"}</Button>
        </div>
      ))}
    </section>
  );
}
