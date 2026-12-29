"use client";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { timeAgo } from "../../lib/social";
import { answerRequest, followUser, unfollowUser } from "../../lib/socialClient";
import { BORDER, GREEN, MUTED, TEXT } from "../../lib/tokens";
import { EmptyBox, ErrorNote } from "../jogos/siteKit";
import { Button } from "../ui/Button";
import { Loading } from "../ui/Loading";
import { SiteTabs } from "./SiteTabs";
import { Tela } from "./TelaSite";
import { Avatar } from "./ui";
import { EMPTY, plural, useAmigos, useDescobrir } from "./useAmigos";

const CSS = `
.vda-am { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.vda-am li { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; background: #fff; border: 1px solid ${BORDER}; border-radius: 12px; padding: 10px 12px; }
.vda-am-open { flex: 1 1 160px; min-width: 0; min-height: 48px; display: flex; gap: 12px; align-items: center; padding: 0; border: none; background: none; font: inherit; color: ${TEXT}; text-align: left; cursor: pointer; }
.vda-am-open > span { min-width: 0; }
.vda-am-open span span { display: block; overflow-wrap: anywhere; }
.vda-am-acts { display: flex; gap: 8px; }
@media (max-width: 480px) { .vda-am-acts.two { flex: 1 1 100%; } .vda-am-acts.two > * { flex: 1; } }
`;
const btn = { padding: "14px 16px" };

/** Uma pessoa da lista: abre o perfil; `children` são os botões. */
function Pessoa({ p, lines, two, onOpen, children }) {
  return (
    <li>
      <button type="button" className="vda-am-open" aria-label={`Abrir perfil de @${p.username}`} onClick={() => onOpen(p.username)}>
        <Avatar url={p.avatarUrl} name={p.displayName} size={44} />
        <span>
          <span style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.3 }}>{p.displayName}</span>
          <span style={{ fontSize: 12, lineHeight: 1.45, color: MUTED }}>@{p.username}{p.isPrivate ? " · perfil privado" : ""}</span>
          {lines.filter(Boolean).map((l) => <span key={l} style={{ fontSize: 12, lineHeight: 1.45, fontWeight: 600, color: GREEN }}>{l}</span>)}
        </span>
      </button>
      <span className={`vda-am-acts${two ? " two" : ""}`}>{children}</span>
    </li>
  );
}

function Seguir({ p, busy, onClick }) {
  const [label, says] = p.iFollow ? ["Seguindo", "Deixar de seguir"] : p.requested ? ["Solicitado", "Cancelar pedido para"] : ["Seguir", "Seguir"];
  return <Button variant={p.iFollow || p.requested ? "secondaryMuted" : "primary"} disabled={busy} style={btn} onClick={onClick}>{label}<span className="vda-sr">: {says} @{p.username}</span></Button>;
}

/** Amigos, seguidores ou quem eu sigo. */
function Lista({ which, version, onChange, onOpen }) {
  const { rows, hasMore, status, error, busy, act, load, setTab } = useAmigos(which);
  useEffect(() => { setTab(which); }, [which, setTab]);
  useEffect(() => { if (version) load(which); }, [version]); // eslint-disable-line react-hooks/exhaustive-deps
  if (status === "loading") return <Loading compact />;
  return (
    <>
      <ErrorNote>{error?.text}</ErrorNote>
      {status === "ready" && rows.length === 0 && <EmptyBox title={EMPTY[which][0]} text={EMPTY[which][1]} />}
      {rows.length > 0 && (
        <ul className="vda-am">
          {rows.map((r) => (
            <Pessoa key={r.username} p={r} onOpen={onOpen} lines={[r.stats && `${plural(r.stats.stadiums, "estádio", "estádios")} · ${plural(r.stats.countries, "país", "países")}`, r.lastGame?.stadium && `Último jogo: ${r.lastGame.stadium}${r.lastGame.date ? `, ${timeAgo(r.lastGame.date)}` : ""}`]}>
              <Seguir p={r} busy={busy === r.username} onClick={async () => { await act(r.username, () => (r.iFollow ? unfollowUser : followUser)(r.username)); onChange(); }} />
            </Pessoa>
          ))}
        </ul>
      )}
      {hasMore && <Button variant="outline" onClick={() => load(which, rows.length)}>Ver mais</Button>}
    </>
  );
}

/** Encontrar torcedores no site: busca, pedidos para seguir, sugestões e as minhas listas. */
export function AmigosSite({ firstTab = "sugestoes", onNavigate, onLogout }) {
  const d = useDescobrir();
  const pend = useAmigos("solicitacoes");
  const [tab, setTab] = useState(firstTab);
  const [version, setVersion] = useState(0); // aceitar um pedido muda a lista aberta
  const { counts } = pend;
  const open = (username) => onNavigate("usuario", username);
  const answer = async (r, action) => { await pend.act(r.username, () => answerRequest(r.username, action)); setVersion((v) => v + 1); };

  const found = (
    <>
      <ErrorNote>{d.error?.text}</ErrorNote>
      {d.people === null && <Loading compact text={d.searching ? "Buscando..." : undefined} />}
      {d.people?.length === 0 && !d.error && <EmptyBox title={d.searching ? "Ninguém encontrado" : "Nenhuma sugestão por enquanto"} text={d.searching ? "Confira o nome ou o @ e tente de novo." : "Busque pelo nome ou pelo @ de quem você conhece."} />}
      {d.people?.length > 0 && <ul className="vda-am">{d.people.map((p) => <Pessoa key={p.username} p={p} lines={[p.reason]} onOpen={open}><Seguir p={p} busy={d.busy === p.username} onClick={async () => { await d.toggle(p); pend.load("solicitacoes"); }} /></Pessoa>)}</ul>}
    </>
  );
  return (
    <Tela title="Encontrar torcedores" active="perfil" wide onClose={() => onNavigate("perfil")} onNavigate={onNavigate} onLogout={onLogout}>
      <style>{CSS}</style>
      <div style={{ position: "relative" }}>
        <Search size={20} color={MUTED} aria-hidden="true" style={{ position: "absolute", left: 14, top: 14 }} />
        <input type="search" className="vda-jg-field" style={{ paddingLeft: 44 }} aria-label="Buscar por @usuário ou nome" placeholder="Buscar por @usuário ou nome" value={d.query} onChange={(e) => d.setQuery(e.target.value.slice(0, 40))} autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="search" />
      </div>
      {d.searching ? found : (
        <>
          {pend.rows.length > 0 && (
            <section aria-label="Solicitações pendentes" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <h2 className="vda-jg-label" style={{ fontSize: 11, fontWeight: 700, color: GREEN }}>Solicitações pendentes ({counts.solicitacoes})</h2>
              <ErrorNote>{pend.error?.text}</ErrorNote>
              <ul className="vda-am">
                {pend.rows.map((r) => (
                  <Pessoa key={r.username} p={r} two onOpen={open} lines={[r.common > 0 && `${plural(r.common, "amigo", "amigos")} em comum`]}>
                    <Button disabled={pend.busy === r.username} style={btn} onClick={() => answer(r, "accept")}>Aceitar</Button>
                    <Button variant="secondaryMuted" disabled={pend.busy === r.username} style={btn} onClick={() => answer(r, "decline")}>Recusar</Button>
                  </Pessoa>
                ))}
              </ul>
              {pend.hasMore && <Button variant="outline" onClick={() => pend.load("solicitacoes", pend.rows.length)}>Ver mais pedidos</Button>}
            </section>
          )}
          <SiteTabs label="Listas de torcedores" value={tab} onChange={setTab} tabs={[["sugestoes", "Sugestões"], ["amigos", `Amigos (${counts.amigos})`], ["seguidores", `Seguidores (${counts.seguidores})`], ["seguindo", `Seguindo (${counts.seguindo})`]]} />
          {tab === "sugestoes" ? found : <Lista which={tab} version={version} onOpen={open} onChange={() => pend.load("solicitacoes")} />}
        </>
      )}
    </Tela>
  );
}
