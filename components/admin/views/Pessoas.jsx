"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useIsMobile } from "@/components/ui/useIsMobile";
import { ago, Avatar, Bar, Btn, C, call, Card, Chips, Confirm, date, dateTime, download, Empty, ExportBtn, Field, Kpi, Kpis, lastSeen, linkStyle, mono, n, NO_DATA, Note, Page, Pager, Pairs, pct, Pending, Pill, Progress, Row, SearchBox, signed, Stack, Table, txt, useAdmin, useCan } from "../ui";
import { StatePill, SUB_STATE } from "./Receita";

const USER = { active: ["green", "Ativo"], blocked: ["red", "Bloqueado"], ending: ["amber", "Cancela"], unconfirmed: ["grey", "Sem confirmar"] };
const planName = (p) => (p === "annual" ? "Anual" : p ? "Mensal" : NO_DATA);
const at = (u) => (u.username ? `@${u.username}` : NO_DATA);

export function Usuarios() {
  const [f, setF] = useState({ filter: "all", q: "", page: 1 });
  const state = useAdmin(`/api/admin/users?filter=${f.filter}&q=${encodeURIComponent(f.q)}&page=${f.page}`);
  const isMobile = useIsMobile(), mail = useCan("suporte", "read") || useCan("receita", "read");
  const set = (row) => setF((s) => ({ ...s, page: 1, ...row }));
  const items = [["all", "Todos"], ["plan", "Com plano"], ["free", "Grátis"], ["blocked", "Bloqueados"], ["new", "Novos (7d)"]];
  return (
    <Page over="Pessoas" title="Usuários" state={state} actions={<ExportBtn module="usuarios" filters={{ filter: f.filter, q: f.q }} />}>
      {(d) => (
        <>
          {!isMobile && <Kpis><Kpi label="Usuários" value={n(d.kpis.total)} hint={`${signed(d.kpis.week)} na semana`} tone={d.kpis.week ? "good" : "plain"} /><Kpi label="Com plano" value={n(d.kpis.plan)} hint={pct(d.kpis.planShare, 1)} /><Kpi label="Inativos 30 dias" value={n(d.kpis.idle)} hint={pct(d.kpis.idleShare)} /><Kpi label="Bloqueados" value={n(d.kpis.blocked)} hint="contas" /></Kpis>}
          <Bar><SearchBox placeholder={mail ? "Buscar por nome, usuário ou e-mail" : "Buscar por nome ou usuário"} value={f.q} onChange={(q) => set({ q })} /><Chips items={isMobile ? items.filter(([k]) => ["all", "plan", "blocked"].includes(k)) : items} value={f.filter} onChange={(filter) => set({ filter })} /></Bar>
          {isMobile ? (d.rows.length ? d.rows.map((u) => (
            <Link key={u.id} href={`/admin/usuarios/${u.id}`} style={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: 14, padding: 14, display: "flex", gap: 12, alignItems: "center", textDecoration: "none" }}>
              <Avatar name={u.name} size={40} /><span style={{ flex: 1, minWidth: 0 }}><span style={{ ...txt(14, 700), display: "block", overflowWrap: "anywhere" }}>{u.name}</span><span style={txt(12, 400, C.muted)}>{u.level}</span></span><StatePill map={USER} state={u.status} />
            </Link>
          )) : <Empty>Ninguém encontrado.</Empty>) : (
            <Card title="Resultado" side="ordenado por último acesso"><Table caption="Usuários" rows={d.rows} empty="Ninguém encontrado." cols={[{ label: "Nome", w: 1.6, cell: (u) => u.name }, { label: "Usuário", w: 1.5, cell: at }, { label: "Nível", w: 1.5, cell: (u) => u.level }, { label: "Estádios", w: 0.9, cell: (u) => n(u.stadiums) }, { label: "Plano", w: 0.8, cell: (u) => planName(u.plan) }, { label: "Último acesso", w: 1.2, cell: (u) => lastSeen(u.seen) }, { label: "Status", w: 1.2, cell: (u) => <StatePill map={USER} state={u.status} /> }, { label: "", w: 0.6, cell: (u) => <Link href={`/admin/usuarios/${u.id}`} aria-label={`Abrir ${u.name}`} style={linkStyle}>Abrir</Link> }]} /></Card>
          )}
          <Pager {...d} onPage={(page) => setF((s) => ({ ...s, page }))} />
        </>
      )}
    </Page>
  );
}

const TABS = [["resumo", "Resumo"], ["checkins", "Check-ins"], ["posts", "Publicações"], ["plano", "Assinatura"], ["denuncias", "Denúncias"], ["acessos", "Acessos"]];
const ASK = {
  block: { title: "Bloquear usuário", text: "A pessoa não consegue mais entrar. Quem já está com o app aberto perde o acesso em até uma hora. As publicações continuam no ar.", action: "Bloquear" },
  unblock: { title: "Reativar usuário", text: "A pessoa volta a entrar normalmente.", action: "Reativar", kind: "solid" },
  reset: { title: "Redefinir senha", text: "A pessoa recebe um e-mail com o link para criar uma senha nova. A senha atual continua valendo até lá.", action: "Enviar e-mail", kind: "solid" },
  export: { title: "Exportar dados", text: "Baixa um arquivo com tudo o que a pessoa guardou no app. Envie só para ela.", action: "Baixar arquivo", kind: "solid" },
  erase_ask: { title: "Pedir exclusão da conta", text: "Nada é apagado agora. Outro Admin precisa aprovar este pedido.", action: "Pedir exclusão" },
  erase_cancel: { title: "Cancelar pedido de exclusão", text: "A conta continua como está.", action: "Cancelar pedido", kind: "solid" },
  erase_approve: { title: "Excluir conta e dados", text: "Apaga a conta, o perfil, os jogos, as publicações e as fotos. Não dá para desfazer.", action: "Excluir para sempre", phrase: "EXCLUIR" },
};

export function Usuario({ id }) {
  const url = `/api/admin/users/${encodeURIComponent(id)}`, state = useAdmin(url);
  const [tab, setTab] = useState("resumo");
  const [ask, setAsk] = useState(null);
  const [done, setDone] = useState(null);
  const isMobile = useIsMobile(), router = useRouter(), judges = useCan("moderacao", "read");
  const u = state.data, acts = u?.can.act && !isMobile;
  const run = async (reason) => {
    if (ask === "export") await download(url, { action: ask, reason }, `dados-${u.username || "usuario"}.json`);
    else await call(url, { action: ask, reason });
    if (ask === "erase_approve") return router.replace("/admin/usuarios");
    setDone({ block: "Usuário bloqueado.", unblock: "Usuário reativado.", reset: "E-mail enviado.", export: "Arquivo baixado.", erase_ask: "Pedido registrado. Falta a aprovação de outro Admin.", erase_cancel: "Pedido cancelado." }[ask]);
    if (ask !== "export") state.reload();
    return undefined;
  };
  const back = <Btn onClick={() => router.push("/admin/usuarios")}>Voltar</Btn>;
  return (
    <Page over="Usuários / Detalhe" title={u?.name || "Usuário"} state={state} mobileActions={back} actions={<>{back}{acts && <Btn onClick={() => setAsk("reset")}>Redefinir senha</Btn>}{acts && !u.self && <Btn kind={u.status === "blocked" ? "solid" : "danger"} onClick={() => setAsk(u.status === "blocked" ? "unblock" : "block")}>{u.status === "blocked" ? "Reativar usuário" : "Bloquear usuário"}</Btn>}</>}>
      {() => (
        <>
          {done && <Note tone="green">{done}</Note>}
          <Row cols="0.36fr 1fr">
            <Card>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, textAlign: "center" }}><Avatar name={u.name} size={88} font={28} /><p style={{ ...txt(18, 700), overflowWrap: "anywhere" }}>{u.name}</p><p style={{ ...txt(13, 400, C.muted), overflowWrap: "anywhere" }}>{[u.username && `@${u.username}`, u.email].filter(Boolean).join(" · ")}</p><div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}><StatePill map={USER} state={u.status} />{u.plan && <Pill tone="blue">Plano {planName(u.plan)}</Pill>}</div></div>
              <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 16 }}><Pairs rows={[["Nível", u.level], ["XP", n(u.xp)], ["Estádios", n(u.stadiums)], ["Check-ins", n(u.games)], ["Países", n(u.countries)], ["Cadastro", date(u.createdAt)], ["Último acesso", lastSeen(u.seen)], ...(u.country ? [["Mora em", u.country]] : [])]} /></div>
            </Card>
            <Stack>
              <Chips label="Parte do detalhe" items={TABS.filter(([k]) => k !== "plano" || u.subscription)} value={tab} onChange={setTab} />
              {tab === "resumo" && <Resumo u={u} acts={acts} setAsk={setAsk} url={url} reload={state.reload} />}
              {tab === "checkins" && <Card title="Check-ins" side={u.checkins.length < u.games ? `os ${u.checkins.length} mais recentes` : n(u.games)}><Checkins rows={u.checkins} /></Card>}
              {tab === "posts" && <Card title="Publicações"><Table caption="Publicações" rows={u.posts} empty="Nenhuma publicação." cols={[{ label: "Data", cell: (p) => dateTime(p.at) }, { label: "Texto", w: 2.4, cell: (p) => p.body || NO_DATA }, { label: "Estádio", w: 1.4, cell: (p) => p.stadium || NO_DATA }, { label: "Fotos", w: 0.6, cell: (p) => p.photos }, { label: "Status", cell: (p) => <Pill tone={p.removed ? "red" : "green"}>{p.removed ? "Removida" : "No ar"}</Pill> }]} /></Card>}
              {tab === "plano" && u.subscription && <Card title="Assinatura" side="somente leitura"><Table caption="Assinaturas" rows={u.subscription.rows} empty="Nunca assinou." cols={[{ label: "Plano", w: 1.2, cell: (s) => s.plan }, { label: "Origem", w: 1.2, cell: (s) => s.origin }, { label: "Início", cell: (s) => date(s.start) }, { label: "Válida até", cell: (s) => date(s.until) }, { label: "Status", cell: (s) => <StatePill map={SUB_STATE} state={s.state} /> }]} /></Card>}
              {tab === "denuncias" && <Card title="Denúncias recebidas"><Table caption="Denúncias" rows={u.reports.rows} empty="Nenhuma denúncia contra esta pessoa." cols={[{ label: "Nº", cell: (r) => `#${r.number}` }, { label: "Tipo", cell: (r) => TYPE[r.type] }, { label: "Motivo", w: 1.6, cell: (r) => r.reason }, { label: "Data", cell: (r) => date(r.at) }, { label: "Status", cell: (r) => <Pill tone={r.open ? "amber" : "grey"}>{r.open ? "Aberta" : "Resolvida"}</Pill> }, { label: "", w: 0.8, cell: (r) => judges && <Link href={`/admin/moderacao/${r.id}`} style={linkStyle}>Abrir</Link> }]} /></Card>}
              {tab === "acessos" && <Row><Card title="Acessos"><Pairs rows={[["Último login", u.access.signedInAt ? dateTime(u.access.signedInAt) : NO_DATA], ["Entra com", { email: "E-mail e senha", google: "Google", apple: "Apple" }[u.access.provider] || u.access.provider || NO_DATA], ["Dias com atividade", n(u.access.days.length)]]} /><p style={txt(12, 400, C.muted)}>{u.access.days.length ? `Dias: ${u.access.days.map(date).join(", ")}.` : "Sem registro de atividade."} O app não guarda cada abertura.</p></Card><Card title="Ações da equipe">{u.log.length ? u.log.map((l) => <div key={l.id}><p style={txt(13, 600)}>{l.action}</p><p style={txt(12, 400, C.muted)}>{l.actor_name} · {dateTime(l.created_at)}{l.reason ? ` · ${l.reason}` : ""}</p></div>) : <Empty>Nenhuma ação registrada.</Empty>}</Card></Row>}
            </Stack>
          </Row>
          {ask && <Confirm {...ASK[ask]} run={run} onClose={() => setAsk(null)} />}
        </>
      )}
    </Page>
  );
}
const Checkins = ({ rows }) => <Table caption="Check-ins" rows={rows} empty="Nenhum jogo registrado." cols={[{ label: "Data", cell: (g) => date(g.date) }, { label: "Estádio", w: 1.8, cell: (g) => g.stadium || NO_DATA }, { label: "Jogo", w: 2.4, cell: (g) => g.game || NO_DATA }, { label: "XP", w: 0.8, cell: (g) => <span style={txt(13, 700, C.green)}>+{g.xp}</span> }]} />;

function Resumo({ u, acts, setAsk, url, reload }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const save = async () => { setBusy(true); setError(null); try { await call(url, { action: "note", note }); setNote(""); reload(); } catch (e) { setError(e.message); } finally { setBusy(false); } };
  const sub = u.subscription, now = sub?.current;
  return (
    <>
      <Card title="Progresso de nível"><Progress label={u.level} side={u.next ? `${n(u.xp)} de ${n(u.next.min)} XP para ${u.next.name}` : `${n(u.xp)} XP · nível máximo`} value={u.next ? (u.xp / u.next.min) * 100 : 100} /></Card>
      <Card title="Últimos check-ins"><Checkins rows={u.checkins.slice(0, 4)} /></Card>
      <Row>
        {sub && <Card title="Assinatura"><Pairs rows={[["Plano", now?.plan || "Grátis"], ["Origem", now?.origin], ["Válida até", now ? (now.until ? date(now.until) : "renova sozinha") : NO_DATA], ["Falhas de cobrança (62d)", sub.failures === null ? "sem dados" : n(sub.failures)]]} /><p style={txt(12, 400, C.muted)}>Somente leitura. Cobrança e reembolso são feitos no provedor.</p></Card>}
        <Card title="Denúncias"><Pairs rows={[["Feitas por esta pessoa", n(u.reports.made)], ["Recebidas", n(u.reports.received)], ["Removidas por regra", n(u.reports.removed)]]} /></Card>
      </Row>
      {u.can.act && (
        <Row>
          <Card title="Notas internas" side="só a equipe vê">
            {u.notes.pending ? <Pending /> : <>{!u.notes.rows.length && !acts && <Empty>Nenhuma nota.</Empty>}{u.notes.rows.map((x) => <div key={x.id}><p style={{ ...txt(13), whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{x.body}</p><p style={txt(12, 400, C.muted)}>{x.author_name} · {dateTime(x.created_at)}</p></div>)}{acts && <><Field label="Nova nota" rows={3} maxLength={1000} value={note} onChange={setNote} placeholder="Escreva uma nota" />{error && <Note tone="red">{error}</Note>}<div><Btn busy={busy} disabled={!note.trim()} onClick={save}>Salvar nota</Btn></div></>}</>}
          </Card>
          {acts && (
            <Card title="Privacidade e dados (LGPD)">
              <p style={txt(13, 400, C.muted)}>Exportar gera um arquivo com os dados da pessoa. Excluir remove conta, jogos e publicações.</p>
              {u.erasurePending ? <Pending /> : u.erasure && <Note tone="amber">{u.erasure.requested_name} pediu a exclusão {ago(u.erasure.created_at)}: “{u.erasure.reason}”. {u.erasure.mine ? "Falta outro Admin aprovar." : ""}</Note>}
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Btn onClick={() => setAsk("export")}>Exportar dados</Btn>
                {u.can.erase && !u.erasurePending && !u.self && (u.erasure ? <><Btn onClick={() => setAsk("erase_cancel")}>Cancelar pedido</Btn>{!u.erasure.mine && <Btn kind="danger" onClick={() => setAsk("erase_approve")}>Aprovar exclusão</Btn>}</> : <Btn kind="danger" onClick={() => setAsk("erase_ask")}>Excluir conta</Btn>)}
              </div>
              <p style={txt(12, 400, C.muted)}>A exclusão exige a aprovação de um segundo Admin.</p>
            </Card>
          )}
        </Row>
      )}
    </>
  );
}

const TYPE = { post: "Publicação", comment: "Comentário", profile: "Perfil" };
const PRIORITY = { alta: ["red", "Alta"], media: ["amber", "Média"], baixa: ["grey", "Baixa"] };
const Outcome = ({ c }) => (c.open ? <StatePill map={PRIORITY} state={c.priority} /> : <Pill tone={c.outcome === "removed" ? "red" : "green"}>{c.outcome === "removed" ? "Removida" : "Resolvida"}</Pill>);
export function Moderacao() {
  const [filter, setFilter] = useState("open");
  const state = useAdmin(`/api/admin/moderation?filter=${filter}`), isMobile = useIsMobile();
  return (
    <Page over="Pessoas" title="Moderação" state={state} actions={<Btn onClick={() => window.open("/termos", "_blank", "noopener")}>Regras da comunidade</Btn>}>
      {(d) => {
        const k = d.kpis, chips = <Chips items={[["open", `Abertas · ${d.counts.open}`], ["review", `Em análise · ${d.counts.review}`], ...(isMobile ? [] : [["done", "Resolvidas"]]), ["all", "Todas"]]} value={filter} onChange={setFilter} />;
        if (isMobile) return <>{chips}{d.rows.length ? d.rows.map((c) => (
          <Card key={c.id} gap={8}><div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}><p style={{ ...txt(15, 700), overflowWrap: "anywhere" }}>{c.author ? `@${c.author}` : "Conta removida"}</p><Pill tone={c.open ? PRIORITY[c.priority][0] : "grey"}>{c.reason}</Pill></div><p style={txt(13, 400, C.muted)}>{TYPE[c.type]} · {c.reports} {c.reports === 1 ? "denúncia" : "denúncias"}</p><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={mono()}>{ago(c.openedAt)}</span><Link href={`/admin/moderacao/${c.id}`} style={{ ...linkStyle, minHeight: 44, display: "inline-flex", alignItems: "center" }}>{c.open ? "Analisar" : "Ver"}</Link></div></Card>
        )) : <Card><Empty>Nenhuma denúncia aqui.</Empty></Card>}</>;
        return (
          <>
            <Kpis><Kpi label="Abertas" value={n(k.open)} hint={k.late ? `${n(k.late)} há mais de 24 h` : "nenhuma atrasada"} tone={k.late ? "bad" : "good"} /><Kpi label="Tempo mediano" value={k.hours === null ? NO_DATA : `${n(k.hours, 1)} h`} hint="meta: 24 h" /><Kpi label="Resolvidas hoje" value={n(k.today)} hint={`${n(k.kept)} mantidas, ${n(k.removed)} removidas`} /><Kpi label="Taxa de denúncia" value={pct(k.rate, 1)} hint="das publicações (7d)" /></Kpis>
            {chips}
            <Row cols="2fr 1fr">
              <Card title="Fila de denúncias"><Table caption="Fila de denúncias" rows={d.rows} empty="Nenhuma denúncia aqui." cols={[{ label: "Nº", w: 1.15, cell: (c) => `#${c.number}` }, { label: "Tipo", w: 1.2, cell: (c) => TYPE[c.type] }, { label: "Motivo", w: 1.4, cell: (c) => c.reason }, { label: "Denunciado", w: 1.4, cell: (c) => (c.author ? `@${c.author}` : NO_DATA) }, { label: "Relatos", w: 0.8, cell: (c) => c.reports }, { label: "Aberta há", w: 1, cell: (c) => ago(c.openedAt).replace("há ", "") }, { label: "Prioridade", w: 1.1, cell: (c) => <Outcome c={c} /> }, { label: "", w: 0.9, cell: (c) => <Link href={`/admin/moderacao/${c.id}`} style={linkStyle}>{c.open ? "Analisar" : "Ver"}</Link> }]} /></Card>
              <Card title="Motivos mais comuns" side="30 dias">{d.reasons.length ? d.reasons.map((r) => <Progress key={r.label} label={r.label} side={pct(r.share)} value={r.share} />) : <Empty>Nenhuma denúncia no período.</Empty>}</Card>
            </Row>
          </>
        );
      }}
    </Page>
  );
}

const DECIDE = { keep: ["Manter", "solid"], remove: ["Remover", "danger"], block: ["Remover e bloquear autor", "danger"], second: ["Pedir segunda opinião", "outline"] };
const SURE = { remove: "O conteúdo sai do app para todo mundo. Não há como restaurar pelo painel.", block: "O conteúdo sai do app e a pessoa não consegue mais entrar." };
export function Denuncia({ id }) {
  const url = `/api/admin/moderation/${encodeURIComponent(id)}`, state = useAdmin(url);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(null);
  const [sure, setSure] = useState(null);
  const [error, setError] = useState(null);
  const isMobile = useIsMobile(), router = useRouter(), d = state.data;
  const send = async (decision) => { await call(url, { decision, reason }); router.push("/admin/moderacao"); };
  const decide = async (decision) => {
    if (reason.trim().length < 3) return setError("Escreva o motivo da decisão.");
    setError(null);
    if (SURE[decision]) return setSure(decision);
    setBusy(decision);
    try { await send(decision); } catch (e) { setError(e.message); } finally { setBusy(null); }
    return undefined;
  };
  const back = <Btn onClick={() => router.push("/admin/moderacao")}>Voltar</Btn>;
  return (
    <Page over="Moderação / Detalhe" title={d ? `Denúncia #${d.number}` : "Denúncia"} state={state} actions={back} mobileActions={back}>
      {() => {
        const a = d.author, c = d.content, noun = d.noun.toLowerCase(), options = Object.entries(DECIDE).filter(([k]) => !(k === "remove" && (d.type === "profile" || !c.exists)) && !(k === "block" && (!a || a.blocked || isMobile)) && !(k === "second" && (d.review || isMobile)));
        return (
          <Row cols="1.5fr 1fr">
            <Card title={`${d.noun} denunciad${d.type === "post" ? "a" : "o"}`} side={c.at ? `${d.type === "post" ? "postada" : "postado"} ${ago(c.at)}` : undefined}>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}><Avatar name={a?.name || "?"} size={40} /><div><p style={txt(14, 700)}>{a?.username ? `@${a.username}` : "Conta removida"}</p>{c.stadium && <p style={txt(12, 400, C.muted)}>{c.stadium}</p>}</div>{c.removed && <Pill tone="red">Já removido</Pill>}</div>
              {(c.photos.length ? c.photos : c.avatar ? [c.avatar] : []).map((src, i) => <img key={i} src={src} alt={d.type === "profile" ? "Foto do perfil" : `Foto ${i + 1} da publicação`} style={{ width: "100%", maxHeight: 420, objectFit: "contain", background: C.track, borderRadius: 12 }} />)}
              {c.body && <p style={{ ...txt(14), whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{c.body}</p>}
              {!c.exists && <Note>O conteúdo não existe mais.</Note>}
              <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 16, display: "flex", flexDirection: "column", gap: 10 }}><h3 style={txt(14, 700)}>Denúncias recebidas ({d.reports.length})</h3>{d.reports.map((r) => <div key={r.id} style={{ display: "flex", justifyContent: "space-between", gap: 12 }}><p style={{ ...txt(13), overflowWrap: "anywhere" }}>{r.by ? `@${r.by}` : "Conta removida"} · {r.reason}{r.details ? `: ${r.details}` : ""}</p><span style={{ ...txt(12, 400, C.muted), whiteSpace: "nowrap" }}>{ago(r.at)}</span></div>)}</div>
            </Card>
            <Stack>
              {d.review && <Note tone="amber">{d.review.by} pediu uma segunda opinião: “{d.review.reason}”.</Note>}
              {d.can.decide ? (
                <Card title="Decisão">
                  <Field label="Motivo (obrigatório)" rows={3} maxLength={500} value={reason} onChange={setReason} placeholder="Escreva o motivo da decisão" />
                  {error && <Note tone="red">{error}</Note>}
                  {options.map(([k, [label, kind]]) => <Btn key={k} kind={kind} full busy={busy === k} disabled={!!busy} onClick={() => decide(k)} style={{ minHeight: 44 }}>{k === "keep" || k === "remove" ? `${label} ${noun}` : label}</Btn>)}
                  <p style={txt(12, 400, C.muted)}>O autor não recebe aviso: o app ainda não tem notificações.</p>
                </Card>
              ) : <Card title="Decisão"><p style={txt(13, 400, C.muted)}>{d.open ? "O seu papel só consulta as denúncias." : `Resolvida em ${dateTime(d.decidedAt)}: ${d.status === "dismissed" ? "mantida" : "denúncia aceita"}.`}</p></Card>}
              {a && <Card title="Histórico do autor"><Pairs rows={[["Publicações", n(a.posts)], ["Denúncias recebidas", n(a.reports)], ["Posts removidos", n(a.removed)], ["Conta", a.blocked ? "bloqueada" : "ativa"], ["Cadastro", ago(a.createdAt)]]} />{d.can.openUser && <Link href={`/admin/usuarios/${a.id}`} style={{ ...linkStyle, minHeight: 44, display: "inline-flex", alignItems: "center" }}>Abrir usuário</Link>}</Card>}
              <Card title="Regra aplicável"><p style={txt(13, 400, C.muted)}>Sem spam, golpes, ofensa ou divulgação de links suspeitos. Primeira vez: remover. Reincidência: bloquear.</p></Card>
            </Stack>
            {sure && <Confirm title={DECIDE[sure][0]} text={SURE[sure]} action={DECIDE[sure][0]} reason={false} run={() => send(sure)} onClose={() => setSure(null)} />}
          </Row>
        );
      }}
    </Page>
  );
}
