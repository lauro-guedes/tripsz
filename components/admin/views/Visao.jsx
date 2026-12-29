"use client";
import Link from "next/link";
import { useState } from "react";
import { useIsMobile } from "@/components/ui/useIsMobile";
import { ago, Avatar, BarChart, brl, C, Card, Chips, Empty, ExportBtn, Kpi, Kpis, LineChart, mono, n, NO_DATA, Page, Pairs, pct, Pill, Progress, Row, signed, Table, txt, useAdmin } from "../ui";

const delta = (v, tail, digits = 0) => (v === null || v === undefined ? `sem base ${tail}` : `${signed(v, digits)}% ${tail}`);
const tone = (v, upIsGood = true) => (!v ? "plain" : v > 0 === upIsGood ? "good" : "bad");
export const points = (now, before) => (now === null || before === null || now === undefined || before === undefined ? null : Math.round((now - before) * 10) / 10);
export const ppHint = (v, upIsGood = true) => ({ hint: v === null ? "sem base anterior" : v === 0 ? "estável" : `${signed(v, Number.isInteger(v) ? 0 : 1)} pp`, tone: tone(v, upIsGood) });
export const quotaText = (q) => (q.state === "ok" ? pct(q.percent) : NO_DATA);
export const quotaHint = (q) => (q.state === "ok" ? `de ${n(q.limit)} chamadas` : q.state === "off" ? "sem chave neste ambiente" : "a API não respondeu");

function Alert({ a, wide }) {
  const red = a.tone === "red";
  const body = <><span><Pill tone={a.tone}>{a.tag}</Pill></span><p style={txt(15, 700)}>{a.title}</p><p style={txt(12, 400, C.muted)}>{a.text}</p></>;
  const box = { background: "#fff", border: `1px solid ${red ? C.red : C.amberLine}`, borderRadius: 16, padding: 16, display: "flex", flexDirection: "column", gap: 6, textDecoration: "none", minWidth: 0 };
  if (wide) return <div style={box}>{body}{a.href && <Link href={a.href} style={{ ...txt(13, 700, "#fff"), background: C.green, borderRadius: 10, minHeight: 44, display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none", marginTop: 4 }}>{a.href.includes("moderacao") ? "Abrir fila" : "Abrir"}</Link>}</div>;
  return a.href ? <Link href={a.href} style={box}>{body}</Link> : <div style={box}>{body}</div>;
}

export function Painel() {
  const state = useAdmin("/api/admin/overview");
  const isMobile = useIsMobile();
  const today = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "America/Sao_Paulo" }).replace("-feira", "");
  return (
    <Page over={today} title="Painel" state={state} actions={<ExportBtn module="painel">Exportar resumo</ExportBtn>}>
      {(d) => {
        const recent = <Card title="Atividade recente">{d.recent.length ? <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 12 }}>{d.recent.map((r, i) => <li key={i} style={{ display: "flex", gap: 10, alignItems: "center" }}><Avatar name={r.name} size={32} font={11} /><div style={{ minWidth: 0 }}><p style={{ ...txt(13, 600), overflowWrap: "anywhere" }}>{r.text}</p><p style={txt(11, 400, C.muted)}>{ago(r.at)}</p></div></li>)}</ul> : <Empty />}</Card>;
        const users = <Kpi label="Usuários" value={n(d.users.total)} hint={`${signed(d.users.week)} na semana`} tone={d.users.week ? "good" : "plain"} />;
        const checkins = <Kpi label="Check-ins hoje" value={n(d.checkins.today)} hint={delta(d.checkins.change, "vs. ontem")} tone={tone(d.checkins.change)} />;
        const subs = <Kpi label="Assinantes" value={n(d.subscribers.value)} hint={`${pct(d.subscribers.share, 1)} dos usuários`} />;
        const mrr = d.money && <Kpi label="MRR" value={brl(d.money.mrr)} hint={delta(d.money.change, "no mês", 1)} tone={tone(d.money.change)} />;
        if (isMobile) return <>{d.alerts.map((a, i) => <Alert key={i} a={a} wide />)}<Kpis>{users}{checkins}{mrr || <Kpi label="Ativos hoje" value={n(d.dau.value)} hint={`${pct(d.dau.share)} dos usuários`} />}{subs}</Kpis><Card><Progress label="Cota da API-Football" side={quotaText(d.quota)} value={d.quota.percent} color={d.quota.percent >= 85 ? C.red : C.green} /></Card>{recent}</>;
        const churn = d.money && points(d.money.churn, d.money.churnBefore);
        return (
          <>
            {d.alerts.length > 0 && <div className="adm-3" aria-label="Alertas" role="region">{d.alerts.map((a, i) => <Alert key={i} a={a} />)}</div>}
            <Kpis>
              {users}<Kpi label="Ativos hoje (DAU)" value={n(d.dau.value)} hint={`${pct(d.dau.share)} dos usuários`} />{checkins}{subs}
              {mrr}{d.money && <Kpi label="Churn mensal" value={pct(d.money.churn, 1)} {...ppHint(churn, false)} />}
              <Kpi label="Posts hoje" value={n(d.posts.today)} hint={`${n(d.posts.reported)} com denúncia`} tone={d.posts.reported ? "bad" : "plain"} /><Kpi label="Cota da API" value={quotaText(d.quota)} hint={quotaHint(d.quota)} />
            </Kpis>
            <Row cols="1.6fr 1fr"><Card title="Check-ins nos últimos 30 dias" side={`Média ${n(d.checkins.average)} por dia`}><LineChart title="Check-ins por dia" labels={d.checkins.days.map((x) => x.label)} series={[{ name: "Check-ins", color: C.green, values: d.checkins.days.map((x) => x.value) }]} /></Card>{recent}</Row>
            <Row>
              <Card title="Estádios mais visitados na semana"><Table caption="Estádios mais visitados" empty="Nenhum registro nesta semana." rowKey={(r) => r.name} rows={d.stadiums} cols={[{ label: "Estádio", w: 2, cell: (r) => r.name }, { label: "Cidade", w: 1.6, cell: (r) => r.city || NO_DATA }, { label: "Check-ins", cell: (r) => n(r.count) }]} /></Card>
              <Card title="Novos usuários por dia" side="Últimos 14 dias"><BarChart title="Novos usuários por dia" data={d.newUsers} /></Card>
            </Row>
          </>
        );
      }}
    </Page>
  );
}

const heat = (v) => (v === null ? { background: "#f4f6f8", color: C.muted } : { background: `rgba(22,128,38,${0.12 + Math.min(v, 100) * 0.0055})`, color: C.text });
export function Crescimento() {
  const [period, setPeriod] = useState("30");
  const state = useAdmin(`/api/admin/growth?period=${period}`);
  const isMobile = useIsMobile();
  const name = { 7: "7 dias", 30: "30 dias", 90: "90 dias", 365: "12 meses" };
  const chips = <Chips label="Período" items={Object.entries(name)} value={period} onChange={setPeriod} />;
  return (
    <Page over="Aquisição, ativação e retenção" title="Crescimento" state={state} actions={<ExportBtn module="crescimento" filters={{ period }} />}>
      {(d) => (
        <>
          {chips}
          <Kpis>
            <Kpi label={`Novos usuários (${name[d.period]})`} value={n(d.joined.value)} hint={delta(d.joined.change, "vs. período anterior")} tone={tone(d.joined.change)} />
            <Kpi label="Ativação (7 dias)" value={pct(d.activation.value)} {...ppHint(points(d.activation.value, d.activation.before))} />
            <Kpi label="Retenção D30" value={pct(d.d30.value)} hint={d.d30.value === null ? "sem dados suficientes" : `quem entrou em ${d.d30.label.toLowerCase()}.`} />
            <Kpi label="Stickiness DAU÷MAU" value={pct(d.stickiness)} hint={`${n(d.dau)} hoje de ${n(d.mau)} no mês`} />
          </Kpis>
          <Row cols="1.3fr 1fr">
            <Card title={`Novos usuários por ${d.period === 365 ? "mês" : "dia"}`} side={d.period === 365 ? "Últimos 12 meses" : `Últimos ${name[d.period]}`}><BarChart title="Novos usuários" data={d.series} /></Card>
            <Card title="Funil de ativação" side={`quem entrou em ${name[d.period]}`}>{d.funnel.map((f) => <Progress key={f.label} label={f.label} side={`${n(f.value)} · ${pct(f.share)}`} value={f.share} />)}</Card>
          </Row>
          <Row cols="1.3fr 1fr">
            <Card title="Retenção por coorte" side="% de quem volta">
              <table style={{ borderCollapse: "separate", borderSpacing: isMobile ? "2px 4px" : "4px 4px", width: "100%", maxWidth: 460 }}>
                <thead><tr>{["Coorte", "Novos", "D1", "D7", "D30"].map((h) => <th key={h} scope="col" style={{ ...mono(), textAlign: "left" }}>{h}</th>)}</tr></thead>
                <tbody>{d.cohorts.map((c) => <tr key={c.month}><th scope="row" style={{ ...txt(13, 600), textAlign: "left" }}>{c.label}</th><td style={txt(13)}>{n(c.users)}</td>{[c.d1, c.d7, c.d30].map((v, i) => <td key={i} style={{ ...txt(12, 700), ...heat(v), borderRadius: 6, textAlign: "center", height: 28, minWidth: 44 }}>{v === null ? "—" : pct(v)}</td>)}</tr>)}</tbody>
              </table>
              <p style={txt(12, 400, C.muted)}>Conta quem registrou jogo, publicou, curtiu ou comentou naquele dia. O app ainda não registra aberturas, então quem só abriu não aparece. O traço é prazo que ainda não terminou.</p>
            </Card>
            <Card title="Origem dos cadastros" side="sem dados"><p style={txt(13, 400, C.muted)}>O cadastro não guarda de onde a pessoa veio. Para medir, o app precisa registrar a origem no momento do cadastro.</p></Card>
          </Row>
          <Row cols="1.3fr 1fr">
            <Card title="Uso por recurso" side="% dos ativos, 30 dias">{d.usage.map((u) => <Progress key={u.label} label={u.label} side={u.share === null ? "sem dados" : pct(u.share)} value={u.share} />)}</Card>
            <Card title="Lojas e países"><Pairs rows={[["Instalações iOS (30d)", "sem dados"], ["Instalações Android (30d)", "sem dados"], ["Nota App Store", "sem dados"], ["Nota Google Play", "sem dados"], ...d.countries.map((c) => [c.name, `${pct(c.share)} dos usuários`]), ...(d.noCountry ? [["País não informado", pct(d.noCountry)]] : [])]} /></Card>
          </Row>
        </>
      )}
    </Page>
  );
}
