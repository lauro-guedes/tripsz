"use client";
import { ChevronDown, Globe, Lock, Users } from "lucide-react";
import { useState } from "react";
import { countryPt } from "../../lib/countryPt";
import { POST_BODY_MAX, VISIBILITIES, VISIBILITY_LABELS } from "../../lib/socialPostRules";
import { GREEN, MUTED } from "../../lib/tokens";
import { useAuthedUser } from "../jogos/acompanhantes/useAcompanhantes";
import { EmptyBox, ErrorNote } from "../jogos/siteKit";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Loading } from "../ui/Loading";
import { PhotoPicker } from "./PhotoPicker";
import { Tela, Thumb } from "./TelaSite";
import { Avatar, Sheet } from "./ui";
import { Opcao } from "./Opcao";
import { dmy, useNovaPublicacao } from "./useNovaPublicacao";

const WHO = { public: [Globe, "Qualquer pessoa vê no feed e no seu perfil."], friends: [Users, "Só quem segue você."], private: [Lock, "Fica guardada só para você."] };
const game = (g) => `${g.home} × ${g.away}`;

/** Nova publicação no site: texto, fotos, estádio (já visitado) com o jogo, e quem pode ver. */
export function NovaPublicacaoSite({ onNavigate, onLogout }) {
  const c = useNovaPublicacao(onNavigate);
  const me = useAuthedUser();
  const [sheet, setSheet] = useState(null); // estadio | jogo | quem
  const { visited, current } = c;
  const picked = current && current.games.find((g) => g.id === c.gameId);
  const close = () => setSheet(null);
  const WhoIcon = WHO[c.visibility][0];
  const label = c.publishing ? "Publicando..." : c.uploading ? "Enviando..." : "Publicar";
  const row = (icon, title, sub, onClick) => (
    <button type="button" className="vda-ck-row" style={{ minHeight: 60 }} onClick={onClick}>{icon}<span style={{ flex: 1, minWidth: 0 }}><b style={{ fontSize: 15 }}>{title}</b>{sub && <small>{sub}</small>}</span><ChevronDown size={20} color={MUTED} aria-hidden="true" /></button>
  );
  return (
    <Tela title="Nova publicação" active="feed" onClose={() => onNavigate("feed")} onNavigate={onNavigate} onLogout={onLogout} action={current && <Button disabled={!c.canPublish} onClick={c.publish}>{label}</Button>}>
      {visited === null && !c.loadError && <Loading compact />}
      {c.loadError && <EmptyBox title="Não foi possível carregar seus estádios" text={c.loadError}><Button onClick={c.load}>Tentar de novo</Button></EmptyBox>}
      {visited?.length === 0 && (
        <EmptyBox title="Você ainda não tem estádios no Passaporte" text="As publicações são sobre estádios que você já visitou. Registre um jogo para poder publicar, ou faça check-in quando estiver no estádio.">
          <Button onClick={() => onNavigate("registrar-jogo")}>Registrar jogo</Button>
          <Button variant="secondaryMuted" onClick={() => onNavigate("checkin")}>Fazer check-in</Button>
        </EmptyBox>
      )}
      {current && (
        <>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <Avatar url={me.avatar} name={me.name} size={44} />
            <div><p style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.3 }}>{me.name}</p><p className="vda-jg-text" style={{ fontSize: 12 }}>{VISIBILITY_LABELS[c.visibility]}</p></div>
          </div>
          <div>
            <textarea className="vda-jg-field" rows={5} aria-label="Texto da publicação" placeholder="O que você viu no estádio?" value={c.body} onChange={(e) => c.setBody(e.target.value.slice(0, POST_BODY_MAX))} />
            <p className="vda-jg-text" style={{ fontSize: 12, textAlign: "right", marginTop: 6 }}>{c.body.length}/{POST_BODY_MAX}</p>
          </div>
          <PhotoPicker photos={c.photos} setPhotos={c.setPhotos} userId={c.userId} onBusy={c.setUploading} />
          {row(<Icon name="stadium" size={24} color={GREEN} />, current.name, picked ? `${game(picked)}${picked.date ? ` · ${dmy(picked.date)}` : ""}` : "Sem jogo marcado", () => setSheet("estadio"))}
          {row(<WhoIcon size={22} color={GREEN} aria-hidden="true" />, `Quem pode ver: ${VISIBILITY_LABELS[c.visibility]}`, null, () => setSheet("quem"))}
          <ErrorNote>{c.error?.text}</ErrorNote>
          <p className="vda-jg-text" style={{ fontSize: 13 }}>Escreva algo ou adicione uma foto para publicar.</p>
        </>
      )}
      {sheet === "estadio" && (
        <Sheet title="Em qual estádio?" onClose={close}>
          <p style={{ fontSize: 14, lineHeight: 1.5, color: MUTED, margin: 0 }}>Aparecem os estádios do seu Passaporte.</p>
          {visited.map((s) => <Opcao key={s.name} on={s.name === current.name} icon={<Thumb s={s} />} title={s.name} sub={`${[s.city, countryPt(s.country)].filter(Boolean).join(", ")} · ${s.visits} ${s.visits === 1 ? "visita" : "visitas"}`} onClick={() => { if (s.name !== current.name) { c.setStadium(s.name); c.setGameId(null); } setSheet(s.games.length ? "jogo" : null); }} />)}
        </Sheet>
      )}
      {sheet === "jogo" && (
        <Sheet title="Qual foi o jogo?" onClose={close}>
          <p style={{ fontSize: 14, lineHeight: 1.5, color: MUTED, margin: 0 }}>{current.name}. Marcar o jogo é opcional.</p>
          <Opcao on={c.gameId === null} title="Sem jogo" onClick={() => { c.setGameId(null); close(); }} />
          {current.games.map((g) => <Opcao key={g.id} on={g.id === c.gameId} title={game(g)} sub={g.date ? dmy(g.date) : null} onClick={() => { c.setGameId(g.id); close(); }} />)}
        </Sheet>
      )}
      {sheet === "quem" && (
        <Sheet title="Quem pode ver?" onClose={close}>
          {VISIBILITIES.map((v) => { const [I, sub] = WHO[v]; return <Opcao key={v} on={v === c.visibility} icon={<I size={22} color={GREEN} aria-hidden="true" />} title={VISIBILITY_LABELS[v]} sub={sub} onClick={() => { c.setVisibility(v); close(); }} />; })}
        </Sheet>
      )}
    </Tela>
  );
}
