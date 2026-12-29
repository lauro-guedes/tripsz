"use client";
import { useState } from "react";
import { Janela } from "@/components/ui/Janela";
import { useIsMobile } from "@/components/ui/useIsMobile";
import Link from "next/link";
import { ago, Btn, C, call, Card, Chips, Confirm, date, Empty, Field, Kpi, Kpis, linkStyle, mono, n, NO_DATA, Note, Page, Pending, Pill, Row, signed, Table, Toggle, txt, useAdmin, useCan } from "../ui";

const Status = ({ t }) => (t.status === "resolved" ? <Pill tone="green">Resolvido</Pill> : t.urgent ? <Pill tone="red">Urgente</Pill> : t.status === "review" ? <Pill tone="blue">Em análise</Pill> : <Pill tone="amber">Aberto</Pill>);
/** Executa uma gravação mostrando espera e erro. */
function useSend(after) {
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);
  const send = async (url, body, name = body.action) => { setBusy(name); setError(null); try { const r = await call(url, body); await after?.(r, body); return true; } catch (e) { setError(e.message); return false; } finally { setBusy(null); } };
  return { busy, error, send };
}

export function Suporte({ id }) {
  const [filter, setFilter] = useState("open");
  const [open, setOpen] = useState(id || null);
  const [adding, setAdding] = useState(false);
  const isMobile = useIsMobile(), writes = useCan("suporte");
  const state = useAdmin(`/api/admin/support?filter=${filter}&ticket=${encodeURIComponent(open || "")}`);
  const button = writes && <Btn kind="solid" onClick={() => setAdding(true)}>Registrar ticket</Btn>;
  return (
    <Page over="Pessoas" title="Suporte" state={state} actions={!state.data?.pending && button} mobileActions={!state.data?.pending && button}>
      {(d) => {
        if (d.pending) return <Pending />;
        const chips = <Chips items={[["open", `Abertos · ${d.kpis.open}`], ["resolved", "Resolvidos"], ...(isMobile ? [] : [["all", "Todos"]])]} value={filter} onChange={(v) => { setFilter(v); setOpen(null); }} />;
        const talk = d.ticket && <Conversa key={d.ticket.id} t={d.ticket} writes={writes} reload={state.reload} />;
        const add = adding && <NovoTicket onClose={() => setAdding(false)} done={(r) => { setAdding(false); setFilter("open"); setOpen(String(r.id)); state.reload(); }} />;
        const about = <Note>O app ainda não tem formulário de contato nem envio de e-mail. A equipe registra aqui o que chega por fora, e a resposta fica guardada sem ser enviada.</Note>;
        if (isMobile) return <>{about}{chips}{open ? <><Btn onClick={() => setOpen(null)}>Voltar para a fila</Btn>{talk}</> : d.rows.length ? d.rows.map((t) => <Card key={t.id} gap={8}><div style={{ display: "flex", justifyContent: "space-between" }}><span style={mono()}>#{t.id}</span><Status t={t} /></div><p style={txt(15, 700)}>{t.subject}</p><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={txt(12, 400, C.muted)}>{t.user} · {ago(t.at)}</span><button type="button" onClick={() => setOpen(String(t.id))} style={{ ...linkStyle, minHeight: 44 }}>Abrir</button></div></Card>) : <Card><Empty>Nenhum ticket aqui.</Empty></Card>}{add}</>;
        const k = d.kpis;
        return (
          <>
            <Kpis><Kpi label="Abertos" value={n(k.open)} hint={`${n(k.unanswered)} sem resposta`} tone={k.unanswered ? "bad" : "plain"} /><Kpi label="Primeira resposta" value={k.first === null ? NO_DATA : `${n(k.first, 1)} h`} hint="meta: 4 h" /><Kpi label="Resolvidos (7d)" value={n(k.solved)} hint={k.change === null ? "sem base anterior" : `${signed(k.change)}%`} /><Kpi label="Satisfação" value={NO_DATA} hint="sem pesquisa no app" /></Kpis>
            {about}{chips}
            <Row cols="1.4fr 1fr">
              <Card title="Tickets"><Table caption="Tickets" rows={d.rows} empty="Nenhum ticket aqui." cols={[{ label: "Nº", w: 0.6, cell: (t) => `#${t.id}` }, { label: "Assunto", w: 2.4, cell: (t) => <button type="button" aria-pressed={t.id === d.ticket?.id} onClick={() => setOpen(String(t.id))} style={{ ...linkStyle, overflowWrap: "anywhere" }}>{t.subject}</button> }, { label: "Usuário", w: 1.2, cell: (t) => t.user }, { label: "Aberto há", w: 0.9, cell: (t) => ago(t.at).replace("há ", "") }, { label: "Status", w: 1.1, cell: (t) => <Status t={t} /> }]} /></Card>
              {talk || <Card><Empty>Escolha um ticket.</Empty></Card>}
            </Row>
            {add}
          </>
        );
      }}
    </Page>
  );
}
function Conversa({ t, writes, reload }) {
  const [reply, setReply] = useState("");
  const { busy, error, send } = useSend((_, b) => { if (b.action === "reply") setReply(""); reload(); });
  const act = (action, extra) => send("/api/admin/support", { action, id: t.id, ...extra });
  return (
    <Card title={`#${t.id} · ${t.subject}`} side={t.area === "financeiro" ? "com o financeiro" : undefined}>
      {t.messages.map((m) => <div key={m.id} style={{ background: m.from_team ? C.soft : C.bg, borderRadius: 12, padding: 14, marginLeft: m.from_team ? 24 : 0, marginRight: m.from_team ? 0 : 24 }}><p style={{ ...txt(13), whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{m.body}</p><p style={{ ...mono(10), marginTop: 6 }}>{m.author_name} · {ago(m.created_at)}</p></div>)}
      {t.userId && <Link href={`/admin/usuarios/${t.userId}`} style={linkStyle}>Abrir usuário</Link>}
      {error && <Note tone="red">{error}</Note>}
      {writes && (t.status === "resolved" ? <div><Btn busy={busy === "reopen"} onClick={() => act("reopen")}>Reabrir</Btn></div> : <>
        <Field label="Resposta" rows={3} maxLength={2000} value={reply} onChange={setReply} placeholder="Escreva a resposta ao usuário" />
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}><Btn kind="solid" busy={busy === "reply"} disabled={!reply.trim() || !!busy} onClick={() => act("reply", { reply })}>Guardar resposta</Btn><Btn busy={busy === "resolve"} disabled={!!busy} onClick={() => act("resolve")}>Resolver</Btn>{t.area !== "financeiro" && <Btn busy={busy === "finance"} disabled={!!busy} onClick={() => act("finance")}>Passar para financeiro</Btn>}</div>
      </>)}
    </Card>
  );
}
function NovoTicket({ onClose, done }) {
  const [f, setF] = useState({ subject: "", message: "", username: "", urgent: false });
  const { busy, error, send } = useSend(done), set = (k) => (v) => setF((s) => ({ ...s, [k]: v }));
  return (
    <Janela title="Registrar ticket" onClose={onClose} footer={<><Btn kind="solid" busy={!!busy} onClick={() => send("/api/admin/support", { action: "new", ...f })}>Registrar</Btn><Btn onClick={onClose}>Cancelar</Btn></>}>
      <Field label="Assunto" maxLength={140} value={f.subject} onChange={set("subject")} /><Field label="Usuário (opcional)" placeholder="@usuario" value={f.username} onChange={set("username")} /><Field label="Mensagem da pessoa" rows={4} maxLength={2000} value={f.message} onChange={set("message")} /><Toggle label="Urgente" on={f.urgent} onChange={set("urgent")} />
      {error && <Note tone="red">{error}</Note>}
    </Janela>
  );
}

const CHANNEL = [["push", "Push"], ["email", "E-mail"], ["app", "Aviso no app"]], PUBLIC = [["all", "Todos os usuários"], ["subscribers", "Com plano"], ["free", "Sem plano"], ["inactive", "Inativos há 30 dias"]];
const EMPTY = { name: "", channel: "push", title: "", body: "", audience: "all" };
export function Comunicacao() {
  const state = useAdmin("/api/admin/campaigns");
  const [f, setF] = useState(EMPTY);
  const [drop, setDrop] = useState(null);
  const { busy, error, send } = useSend(() => { setF(EMPTY); state.reload(); }), set = (k) => (v) => setF((s) => ({ ...s, [k]: v }));
  return (
    <Page over="Crescimento" title="Comunicação" state={state}>
      {(d) => (
        <>
          <Note tone="amber">Nada é enviado: ainda não há provedor de push nem de e-mail. Dá para escrever e guardar rascunhos.</Note>{d.pending && <Pending />}
          <Kpis>{["Push enviados (30d)", "Abertura de push", "E-mails enviados", "Cliques em e-mail"].map((l) => <Kpi key={l} label={l} value={NO_DATA} hint="não configurado" />)}</Kpis>
          <Row cols="1.9fr 1fr">
            <div style={{ display: "flex", flexDirection: "column", gap: 16, minWidth: 0 }}>
              <Card title="Campanhas"><Table caption="Campanhas" rows={d.rows} empty="Nenhum rascunho ainda." cols={[{ label: "Nome", w: 1.8, cell: (c) => c.name }, { label: "Canal", w: 1, cell: (c) => Object.fromEntries(CHANNEL)[c.channel] }, { label: "Público", w: 1.3, cell: (c) => Object.fromEntries(PUBLIC)[c.audience] }, { label: "Criada", w: 0.9, cell: (c) => date(c.created_at) }, { label: "Status", w: 1, cell: () => <Pill>Rascunho</Pill> }, { label: "", w: 0.7, cell: (c) => <button type="button" aria-label={`Apagar ${c.name}`} onClick={() => setDrop(c)} style={{ ...linkStyle, color: C.red }}>Apagar</button> }]} /></Card>
              <Card title="Mensagens automáticas">{[["Boas-vindas", "Logo após o cadastro"], ["Lembrete de jogo", "2 horas antes de um jogo salvo"], ["Reengajamento", "Quem ficou 14 dias sem abrir"], ["Pagamento recusado", "Avisa e pede para atualizar o cartão"]].map(([label, hint]) => <Toggle key={label} label={label} hint={hint} on={false} note="não configurado" />)}</Card>
            </div>
            <Card title="Nova mensagem">
              <Chips label="Canal" items={CHANNEL} value={f.channel} onChange={set("channel")} /><Field label="Título" maxLength={80} value={f.title} onChange={set("title")} placeholder="Bora pro estádio?" /><Field label="Mensagem" rows={4} maxLength={500} value={f.body} onChange={set("body")} placeholder="Tem jogo do seu time no fim de semana." /><Field label="Público" options={PUBLIC.map(([k, t]) => [k, `${t} (${n(d.audience[k])})`])} value={f.audience} onChange={set("audience")} />
              {error && <Note tone="red">{error}</Note>}
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}><Btn kind="solid" busy={!!busy} disabled={d.pending || !f.title.trim() || !f.body.trim()} onClick={() => send("/api/admin/campaigns", { action: "save", ...f })}>Salvar rascunho</Btn><Btn disabled>Enviar teste</Btn><Btn disabled>Agendar</Btn></div>
            </Card>
          </Row>
          {drop && <Confirm title="Apagar rascunho" text={`“${drop.name}” some da lista.`} action="Apagar" reason={false} run={async () => { await call("/api/admin/campaigns", { action: "delete", id: drop.id }); state.reload(); }} onClose={() => setDrop(null)} />}
        </>
      )}
    </Page>
  );
}
