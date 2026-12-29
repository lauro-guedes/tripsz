"use client";
import { useState } from "react";
import { timeAgo } from "../../lib/social";
import { answerRequest, followUser } from "../../lib/socialClient";
import { BORDER, GREEN, GREEN_SOFT, GREEN_SOFT_BORDER, TEXT } from "../../lib/tokens";
import { MarcacoesPendentes } from "../jogos/acompanhantes/MarcacoesPendentes";
import { EmptyBox, ErrorNote } from "../jogos/siteKit";
import { Button } from "../ui/Button";
import { Loading } from "../ui/Loading";
import { Tela } from "./TelaSite";
import { Avatar } from "./ui";
import { useAtividade } from "./useAtividade";

const CSS = `
.vda-nt { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.vda-nt li { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; background: #fff; border: 1px solid ${BORDER}; border-radius: 12px; padding: 8px 12px; }
.vda-nt li[data-new="true"] { background: ${GREEN_SOFT}; border-color: ${GREEN_SOFT_BORDER}; }
.vda-nt-open { flex: 1 1 200px; min-width: 0; min-height: 52px; display: flex; gap: 12px; align-items: center; padding: 0; border: none; background: none; font: inherit; color: ${TEXT}; text-align: left; cursor: pointer; }
.vda-nt-open > span { min-width: 0; }
.vda-nt-open b { font-weight: 700; }
.vda-nt-txt { display: block; font-size: 14px; line-height: 1.4; overflow-wrap: anywhere; }
.vda-nt-acts { display: flex; gap: 8px; flex: 0 1 auto; }
@media (max-width: 480px) { .vda-nt-acts.two { flex: 1 1 100%; } .vda-nt-acts.two > * { flex: 1; } }
`;

const LINE = {
  follow: () => "começou a seguir você",
  follow_request: () => "quer seguir você",
  like: (n) => `curtiu sua publicação${n.postText ? `: “${n.postText}”` : ""}`,
  comment: (n) => (n.commentText ? `comentou: “${n.commentText}”` : "comentou na sua publicação"),
};
const FOLLOW = { following: "Seguindo", requested: "Solicitado" };

function Aviso({ n, patch, onError, onNavigate }) {
  const [busy, setBusy] = useState(false);
  const open = () => (n.type === "like" || n.type === "comment" ? onNavigate("perfil") : onNavigate("usuario", n.actor.username));
  const run = async (fn, after) => {
    if (busy) return;
    setBusy(true);
    const r = await fn();
    setBusy(false);
    onError(r.ok ? null : r.message);
    if (r.ok) after(r);
  };
  const answer = (action) => run(() => answerRequest(n.actor.username, action), () => patch(n.id, action === "accept" ? { type: "follow" } : null));
  return (
    <li data-new={!!n.unread}>
      <button type="button" className="vda-nt-open" onClick={open}>
        <Avatar url={n.actor.avatarUrl} name={n.actor.displayName} size={40} />
        <span>
          <span className="vda-nt-txt"><b>{n.actor.displayName}</b> {LINE[n.type](n)}</span>
          <span className="vda-jg-text" style={{ display: "block", fontSize: 12 }}>@{n.actor.username} · {timeAgo(n.createdAt)}</span>
        </span>
      </button>
      {n.type === "follow_request" && <span className="vda-nt-acts two"><Button disabled={busy} style={{ padding: "14px 16px" }} onClick={() => answer("accept")}>Aceitar</Button><Button variant="secondaryMuted" disabled={busy} style={{ padding: "14px 16px" }} onClick={() => answer("decline")}>Recusar</Button></span>}
      {n.type === "follow" && (FOLLOW[n.relation]
        ? <span className="vda-jg-label">{FOLLOW[n.relation]}</span>
        : <span className="vda-nt-acts"><Button variant="secondaryMuted" disabled={busy} style={{ padding: "14px 16px" }} onClick={() => run(() => followUser(n.actor.username), (r) => patch(n.id, { relation: r.relation?.state || "following" }))}>Seguir de volta</Button></span>)}
      {n.postPhoto && <img src={n.postPhoto} alt="" style={{ width: 44, height: 44, borderRadius: 8, objectFit: "cover", flexShrink: 0 }} />}
    </li>
  );
}

/** Notificações no site: jogos em que te marcaram, e o que há de novo (seguidores, pedidos, curtidas e comentários). Abrir a tela zera o sino. */
export function NotificacoesSite({ onNavigate, onLogout }) {
  const { status, items, patch, retry } = useAtividade();
  const [error, setError] = useState(null);
  const group = (title, list, color) => list.length > 0 && (
    <section aria-label={title} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <h2 className="vda-jg-label" style={{ fontSize: 11, fontWeight: 700, color }}>{title}</h2>
      <ul className="vda-nt">{list.map((n) => <Aviso key={n.id} n={n} patch={patch} onError={setError} onNavigate={onNavigate} />)}</ul>
    </section>
  );
  return (
    <Tela title="Notificações" active="notificacoes" wide onClose={() => onNavigate("feed")} onNavigate={onNavigate} onLogout={onLogout}>
      <style>{CSS}</style>
      <MarcacoesPendentes />
      <ErrorNote>{error}</ErrorNote>
      {status === "loading" && <Loading compact />}
      {status === "error" && <EmptyBox title="Não foi possível carregar as notificações" text="Verifique a internet e tente de novo."><Button onClick={retry}>Tentar de novo</Button></EmptyBox>}
      {status === "ready" && items.length === 0 && <EmptyBox title="Nada de novo por aqui" text="Quando alguém seguir você, curtir ou comentar uma publicação sua, aparece aqui."><Button variant="secondary" onClick={() => onNavigate("amigos")}>Encontrar torcedores</Button></EmptyBox>}
      {group("Novas", items.filter((n) => n.unread), GREEN)}
      {group("Anteriores", items.filter((n) => !n.unread))}
    </Tela>
  );
}
