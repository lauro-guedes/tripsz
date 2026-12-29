"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BroadcastsView } from "@/components/admin/BroadcastsView";
import { ago, Bar, Btn, C, call, Card, Chips, Confirm, date, dateTime, Empty, Field, Kpi, Kpis, linkStyle, n, NO_DATA, Note, Page, Pager, Pairs, pct, Pending, Pill, Progress, Row, SearchBox, signed, Stack, Table, Toggle, txt, useAdmin, useCan } from "../ui";
import { StatePill } from "./Receita";
import { quotaHint, quotaText } from "./Visao";

const STADIUM = { published: ["green", "Publicado"], pending: ["amber", "Pendente"], twin: ["blue", "Duplicado"] };
export function Estadios() {
  const [f, setF] = useState({ filter: "all", q: "", page: 1 });
  const state = useAdmin(`/api/admin/stadiums?filter=${f.filter}&q=${encodeURIComponent(f.q)}&page=${f.page}`), router = useRouter();
  const set = (row) => setF((s) => ({ ...s, page: 1, ...row }));
  return (
    <Page over="Conteúdo" title="Estádios" state={state} actions={<Btn kind="solid" onClick={() => router.push("/admin/estadios/novo")}>Novo estádio</Btn>}>
      {(d) => (
        <>
          {d.pending && <Pending />}
          <Kpis><Kpi label="No catálogo" value={n(d.kpis.total)} hint={`${n(d.kpis.calendar)} com jogo no calendário`} /><Kpi label="Com foto" value={n(d.kpis.photo)} hint={pct(d.kpis.photoShare)} /><Kpi label="Pendentes de revisão" value={n(d.kpis.waiting)} hint="vindos dos registros" /><Kpi label="Duplicados suspeitos" value={n(d.kpis.twins)} hint="a revisar" tone={d.kpis.twins ? "bad" : "plain"} /></Kpis>
          <Bar><SearchBox placeholder="Buscar estádio, cidade ou país" value={f.q} onChange={(q) => set({ q })} /><Chips items={[["all", "Todos"], ["published", "Publicados"], ["pending", "Pendentes"], ["nophoto", "Sem foto"], ["twins", "Duplicados"]]} value={f.filter} onChange={(filter) => set({ filter })} /></Bar>
          <Card title="Estádios"><Table caption="Estádios" rows={d.rows} empty="Nenhum estádio encontrado." cols={[{ label: "Estádio", w: 1.9, cell: (s) => s.name }, { label: "Cidade · país", w: 1.8, cell: (s) => [s.city, s.country].filter(Boolean).join(" · ") || NO_DATA }, { label: "Capacidade", cell: (s) => n(s.capacity) }, { label: "Foto", w: 0.7, cell: (s) => <Pill tone={s.photo ? "green" : "grey"}>{s.photo ? "Sim" : "Não"}</Pill> }, { label: "Check-ins", w: 0.9, cell: (s) => n(s.checkins) }, { label: "Nota média", w: 0.9, cell: (s) => (s.score === null ? NO_DATA : n(s.score, 1)) }, { label: "Status", w: 1.1, cell: (s) => <StatePill map={STADIUM} state={s.status} /> }, { label: "", w: 0.7, cell: (s) => <Link href={`/admin/estadios/${encodeURIComponent(s.main || s.id)}`} aria-label={`Abrir ${s.name}`} style={linkStyle}>{s.main ? "Mesclar" : s.status === "pending" ? "Revisar" : "Editar"}</Link> }]} /></Card>
          <Pager {...d} onPage={(page) => setF((s) => ({ ...s, page }))} />
        </>
      )}
    </Page>
  );
}

const BLANK = { name: "", nickname: "", city: "", country: "", capacity: "", clubs: "", opened: "", lat: "", lon: "", source: "Manual", status: "published" };
export const EstadioEditar = ({ id }) => (id === "novo" ? <NovoEstadio /> : <Editar id={id} />);
function Form({ form, set, fixed }) {
  const f = (key, label, extra) => <Field label={label} value={form[key]} onChange={(v) => set({ ...form, [key]: v })} {...extra} />;
  const two = { display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 14 };
  return (
    <Card title="Dados do estádio">
      {f("name", "Nome oficial", { maxLength: 160 })}{f("nickname", "Apelido", { maxLength: 160 })}
      <div style={two}>{f("city", "Cidade")}{f("country", "País")}{f("capacity", "Capacidade", { inputMode: "numeric" })}{f("opened", "Inauguração", { inputMode: "numeric", placeholder: "ano" })}</div>
      {f("clubs", "Clubes mandantes")}
      <div style={two}>{f("lat", "Latitude")}{f("lon", "Longitude")}{f("source", "Fonte do dado")}{f("status", "Status", { options: [["published", "Publicado"], ["pending", "Pendente"]] })}</div>
      <p style={txt(12, 400, C.muted)}>{fixed ? "A ficha fica guardada no painel. O app continua mostrando os dados do calendário até a gente ligar as duas coisas." : "Novo estádio entra só no catálogo do painel por enquanto."}</p>
    </Card>
  );
}
function NovoEstadio() {
  const router = useRouter();
  const [form, setForm] = useState(BLANK);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const save = async () => { setBusy(true); setError(null); try { const r = await call("/api/admin/stadiums", form); router.replace(`/admin/estadios/${encodeURIComponent(r.id)}`); } catch (e) { setError(e.message); setBusy(false); } };
  return <Page over="Estádios / Novo" title="Novo estádio" actions={<><Btn onClick={() => router.push("/admin/estadios")}>Voltar</Btn><Btn kind="solid" busy={busy} onClick={save}>Salvar estádio</Btn></>}>{error && <Note tone="red">{error}</Note>}<div style={{ maxWidth: 680 }}><Form form={form} set={setForm} /></div></Page>;
}
function Editar({ id }) {
  const url = `/api/admin/stadiums/${encodeURIComponent(id)}`, state = useAdmin(url), router = useRouter(), d = state.data;
  const [edited, setEdited] = useState(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState(null);
  const [ask, setAsk] = useState(null);
  const form = edited || d?.form;
  const save = async () => { setBusy(true); setNote(null); try { await call(url, { action: "save", ...form }); setEdited(null); setNote(["green", "Alterações salvas."]); state.reload(); } catch (e) { setNote(["red", e.message]); } finally { setBusy(false); } };
  const run = async (reason) => {
    const r = await call(url, { action: ask.action, other: ask.twin.id, reason });
    setNote(["green", ask.action === "merge" ? `Mesclado. ${n(r.moved.games)} jogos, ${n(r.moved.posts)} publicações e ${n(r.moved.ratings)} avaliações movidos${r.moved.ratings_dropped ? `; ${n(r.moved.ratings_dropped)} avaliações repetidas da mesma pessoa saíram` : ""}.` : "Marcado como não duplicado."]);
    state.reload();
  };
  return (
    <Page over="Estádios / Editar" title={d?.name || "Estádio"} state={state} actions={<><Btn onClick={() => router.push("/admin/estadios")}>Voltar</Btn><Btn kind="solid" busy={busy} disabled={!edited} onClick={save}>Salvar alterações</Btn></>}>
      {() => (
        <>
          {d.pending && <Pending />}{note && <Note tone={note[0]}>{note[1]}</Note>}
          <Row cols="1.2fr 1fr">
            <Form form={form} set={setEdited} fixed />
            <Stack>
              <Card title="Fotos" side={d.photo ? "1 foto" : "sem foto"}>{d.photo ? <><img src={d.photo.url} alt={`Foto de ${d.name}`} style={{ width: "100%", aspectRatio: "16/9", objectFit: "cover", borderRadius: 12, background: C.track }} />{d.photo.page && <a href={d.photo.page} target="_blank" rel="noopener noreferrer" style={linkStyle}>Ver origem e licença</a>}</> : <Empty>O app ainda não achou uma foto livre deste estádio.</Empty>}<p style={txt(12, 400, C.muted)}>A foto vem da Wikimedia, com a licença junto. Ainda não dá para enviar foto por aqui.</p></Card>
              <Card title="Números"><Pairs rows={[["Check-ins", n(d.numbers.checkins)], ["Avaliações", n(d.numbers.ratings)], ["Nota média", d.numbers.score === null ? "a partir de 5 avaliações" : n(d.numbers.score, 1)], ["Roteiros que incluem", n(d.numbers.trips)], ["Próximos jogos", n(d.next)]]} />{d.slug && <Link href={`/estadios/${d.slug}`} target="_blank" style={linkStyle}>Ver página no site</Link>}</Card>
              {d.twins.map((t) => (
                <Card key={t.id} title={t.kind === "names" ? "Nomes diferentes" : "Possível duplicado"} line={C.amberLine}>
                  <p style={{ ...txt(13, 600), overflowWrap: "anywhere" }}>{t.name} · {n(t.checkins)} check-ins{t.kind === "names" ? "" : ` · ${n(t.ratings)} avaliações`}</p>
                  <p style={txt(12, 400, C.muted)}>{t.checkins || t.ratings ? `Mesclar passa os check-ins e avaliações para “${d.keepName}”. Não dá para desfazer; pede confirmação e motivo.` : "Não há registro de torcedor para mover. Se for outro lugar, marque como não duplicado."}</p>
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}><Btn kind="danger" disabled={!t.checkins} onClick={() => setAsk({ action: "merge", twin: t })}>Mesclar neste</Btn>{t.kind === "stadium" && <Btn onClick={() => setAsk({ action: "distinct", twin: t })}>Não é duplicado</Btn>}</div>
                </Card>
              ))}
            </Stack>
          </Row>
          {ask && <Confirm {...(ask.action === "merge" ? { title: "Mesclar estádios", text: `Tudo o que está em ${ask.twin.name} passa para “${d.keepName}”. A contagem de estádios e o XP de quem visitou os dois podem diminuir. Não dá para desfazer.`, action: "Mesclar para sempre", phrase: "MESCLAR" } : { title: "Não é duplicado", text: `${ask.twin.name} e “${d.name}” são lugares diferentes. O painel para de sugerir.`, action: "Confirmar", kind: "solid" })} run={run} onClose={() => setAsk(null)} />}
        </>
      )}
    </Page>
  );
}

const IMPORT = { ok: ["green", "OK"], partial: ["amber", "Parcial"], late: ["red", "Atrasada"] };
export function Jogos() {
  const state = useAdmin("/api/admin/games");
  const [ask, setAsk] = useState(false);
  const [note, setNote] = useState(null);
  const [tools, setTools] = useState(false);
  const run = async () => { const { summary: s } = await call("/api/admin/games", { action: "refresh" }); setNote(s.due ? `${n(s.updated)} de ${n(s.due)} campeonatos atualizados, ${n(s.games)} jogos.${s.failed ? ` ${n(s.failed)} falharam.` : ""}${s.left ? ` ${n(s.left)} ficaram para a próxima.` : ""}` : "Está tudo em dia: nenhum campeonato precisava atualizar."); state.reload(); };
  return (
    <Page over="Conteúdo" title="Jogos e importação" state={state} actions={<Btn kind="solid" onClick={() => setAsk(true)}>Reprocessar falhas</Btn>}>
      {(d) => (
        <>
          {note && <Note tone="green">{note}</Note>}
          <Kpis><Kpi label="Jogos no calendário" value={n(d.kpis.games)} hint={`${n(d.kpis.week)} nos próximos 7 dias`} /><Kpi label="Última sincronização" value={ago(d.kpis.last)} hint={d.kpis.late ? "há campeonato atrasado" : "sem atraso"} tone={d.kpis.late ? "bad" : "good"} small /><Kpi label="Atrasados" value={n(d.kpis.late)} hint="mais de 36 h" tone={d.kpis.late ? "bad" : "plain"} /><Kpi label="Cota da API" value={quotaText(d.quota)} hint={quotaHint(d.quota)} /></Kpis>
          <Row cols="1.75fr 1fr">
            <Card title="Execuções de importação" side="a mais recente de cada campeonato"><Table caption="Importações" rows={d.imports} empty="Nenhuma importação registrada." cols={[{ label: "Início", cell: (r) => dateTime(r.at) }, { label: "Fonte", w: 2.4, cell: (r) => `API-Football · ${r.name}` }, { label: "Jogos", w: 0.7, cell: (r) => n(r.kept) }, { label: "Cobre até", w: 1, cell: (r) => date(r.until) }, { label: "Status", cell: (r) => <StatePill map={IMPORT} state={r.state} /> }]} /></Card>
            <Stack>
              <Card title="Campeonatos ativos" side={`${d.leagues.filter((l) => l.on).length}`}><div style={{ display: "flex", flexDirection: "column", gap: 12, maxHeight: 340, overflowY: "auto" }} tabIndex={0} role="region" aria-label="Campeonatos ativos">{d.leagues.map((l) => <Toggle key={l.id} label={l.name} on={l.on} />)}</div><p style={txt(12, 400, C.muted)}>Somente leitura: a lista fica no código da importação.</p></Card>
              <Card title="Cota da API-Football"><Progress label={d.quota.state === "ok" ? `${n(d.quota.used)} de ${n(d.quota.limit)} chamadas hoje` : "Sem dados"} side={quotaText(d.quota)} value={d.quota.percent} color={d.quota.percent >= 85 ? C.red : C.green} /><p style={txt(12, 400, C.muted)}>{d.quota.plan ? `Plano atual: ${d.quota.plan}. ` : ""}Alerta ao passar de 85%.</p></Card>
            </Stack>
          </Row>
          <Card title="Jogos com problema" side={d.problems.total > d.problems.rows.length ? `os ${d.problems.rows.length} primeiros de ${n(d.problems.total)}` : undefined}><Table caption="Jogos com problema" rows={d.problems.rows} empty="Nenhum jogo com problema." cols={[{ label: "Jogo", w: 2.4, cell: (g) => `${g.game} · ${date(g.date).slice(0, 5)}` }, { label: "Campeonato", w: 1.4, cell: (g) => g.league }, { label: "Problema", w: 1.6, cell: (g) => g.problem }]} /></Card>
          <Card title="Onde assistir" side="busca de transmissões"><p style={txt(13, 400, C.muted)}>Teste da busca de canais com o Gemini. Cada teste usa uma consulta.</p>{tools ? <BroadcastsView email="" /> : <div><Btn onClick={() => setTools(true)}>Abrir ferramentas de teste</Btn></div>}</Card>
          {ask && <Confirm title="Reprocessar importação" text="Roda agora a mesma rotina diária: relê só os campeonatos que estão desatualizados. Pode levar até um minuto e gasta cota da API." action="Reprocessar" kind="solid" reason={false} run={run} onClose={() => setAsk(false)} />}
        </>
      )}
    </Page>
  );
}

export function Publicacoes() {
  const [f, setF] = useState({ filter: "recent", q: "", page: 1 });
  const state = useAdmin(`/api/admin/posts?filter=${f.filter}&q=${encodeURIComponent(f.q)}&page=${f.page}`);
  const [ask, setAsk] = useState(null);
  const set = (row) => setF((s) => ({ ...s, page: 1, ...row })), judge = useCan("moderacao", "read"), router = useRouter();
  return (
    <Page over="Conteúdo" title="Publicações e fotos" state={state} actions={judge && <Btn onClick={() => router.push("/admin/moderacao")}>Abrir moderação</Btn>}>
      {(d) => (
        <>
          <Kpis><Kpi label="Posts hoje" value={n(d.kpis.today)} hint={d.kpis.change === null ? "sem base ontem" : `${signed(d.kpis.change)}% vs. ontem`} /><Kpi label="Com denúncia" value={n(d.kpis.reported)} hint={pct(d.kpis.reportedShare, 1)} tone={d.kpis.reported ? "bad" : "plain"} /><Kpi label="Removidas (7d)" value={n(d.kpis.removed)} hint={`${pct(d.kpis.removedShare, 1)} de todas`} /><Kpi label="Destaques ativos" value={NO_DATA} hint="o app não tem destaque" /></Kpis>
          <Bar><SearchBox placeholder="Buscar por usuário ou estádio" value={f.q} onChange={(q) => set({ q })} /><Chips items={[["recent", "Recentes"], ["reported", "Denunciadas"], ["removed", "Removidas"]]} value={f.filter} onChange={(filter) => set({ filter })} /></Bar>
          {d.rows.length ? <ul className="adm-kpis" style={{ listStyle: "none", margin: 0, padding: 0 }}>{d.rows.map((p) => (
            <li key={p.id} style={{ background: "#fff", border: `1px solid ${p.report ? C.red : C.border}`, borderRadius: 16, overflow: "hidden", display: "flex", flexDirection: "column" }}>
              {p.photo ? <img src={p.photo} alt={`Foto de ${p.author}`} loading="lazy" style={{ width: "100%", aspectRatio: "4/3", objectFit: "cover", background: C.track }} /> : <div style={{ aspectRatio: "4/3", background: C.track, padding: 16, overflow: "hidden" }}><p style={{ ...txt(13), overflowWrap: "anywhere" }}>{p.body || (p.kind === "checkin" ? "Check-in sem texto" : "Sem texto")}</p></div>}
              <div style={{ padding: 14, display: "flex", flexDirection: "column", gap: 6, flex: 1 }}><p style={{ ...txt(13, 700), overflowWrap: "anywhere" }}>{p.author}</p><p style={{ ...txt(12, 400, C.muted), flex: 1 }}>{[p.stadium, `${n(p.likes)} curtidas`, ago(p.at)].filter(Boolean).join(" · ")}</p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>{p.removedAt ? <Pill>Removida</Pill> : p.report ? <Pill tone="red">Denunciada</Pill> : <span />}{!p.removedAt && (p.report && d.can.judge ? <Link href={`/admin/moderacao/${p.report}`} style={linkStyle}>Analisar</Link> : d.can.remove && <button type="button" onClick={() => setAsk(p)} aria-label={`Remover publicação de ${p.author}`} style={{ ...linkStyle, color: C.red }}>Remover</button>)}</div>
              </div>
            </li>
          ))}</ul> : <Card><Empty>Nenhuma publicação aqui.</Empty></Card>}
          <Pager {...d} onPage={(page) => setF((s) => ({ ...s, page }))} />
          {ask && <Confirm title="Remover publicação" text={`A publicação de ${ask.author} sai do app para todo mundo. Não há como restaurar pelo painel.`} action="Remover" run={async (reason) => { await call("/api/admin/posts", { id: ask.id, reason }); state.reload(); }} onClose={() => setAsk(null)} />}
        </>
      )}
    </Page>
  );
}

export function Roteiros() {
  const [f, setF] = useState({ q: "", page: 1 });
  const state = useAdmin(`/api/admin/trips?q=${encodeURIComponent(f.q)}&page=${f.page}`);
  return (
    <Page over="Conteúdo" title="Roteiros" state={state}>
      {(d) => (
        <>
          <Kpis><Kpi label="Roteiros criados" value={n(d.kpis.total)} hint={`${signed(d.kpis.month)} em 30 dias`} /><Kpi label="Com opção escolhida" value={n(d.kpis.chosen)} hint={pct(d.kpis.chosenShare)} /><Kpi label="Torcedores" value={n(d.kpis.authors)} hint="já criaram roteiro" /><Kpi label="Públicos" value="0" hint="todo roteiro é particular" /></Kpis>
          <SearchBox placeholder="Buscar por país, cidade ou autor" value={f.q} onChange={(q) => setF({ q, page: 1 })} />
          <Card title="Roteiros"><Table caption="Roteiros" rows={d.rows} empty="Nenhum roteiro encontrado." cols={[{ label: "Destino", w: 1.5, cell: (t) => t.name }, { label: "Autor", w: 1.3, cell: (t) => t.author }, { label: "Jogos", w: 0.6, cell: (t) => n(t.games) }, { label: "Estádios", w: 0.8, cell: (t) => n(t.stadiums) }, { label: "Cidades", w: 2, cell: (t) => t.cities.slice(0, 4).join(", ") + (t.cities.length > 4 ? ` e mais ${t.cities.length - 4}` : "") || NO_DATA }, { label: "Período", w: 1.7, cell: (t) => (t.from ? `${date(t.from)} a ${date(t.to)}` : NO_DATA) }, { label: "Criado", w: 1, cell: (t) => date(t.at) }]} /></Card>
          <Pager {...d} onPage={(page) => setF((s) => ({ ...s, page }))} />
          <Note>Destacar e tirar do ar dependem de roteiros públicos, que o app ainda não tem.</Note>
        </>
      )}
    </Page>
  );
}
