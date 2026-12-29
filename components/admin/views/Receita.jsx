"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { computeBadgeCategories } from "@/components/conta/MinhasConquistas";
import { useIsMobile } from "@/components/ui/useIsMobile";
import { countryKey } from "@/lib/countries";
import { ANNUAL_SAVING_PERCENT, PLAN_AMOUNTS, PLAN_PRICES } from "@/lib/plans";
import { XP } from "@/lib/xpRules";
import { FONT_TITLE } from "@/lib/tokens";
import { brl, C, Card, Chips, date, dateTime, Empty, ExportBtn, Field, Kpi, Kpis, LineChart, linkStyle, n, NO_DATA, Note, Page, Pager, Pairs, pct, Pill, Progress, Row, signed, Table, txt, useAdmin, useCan } from "../ui";
import { points, ppHint } from "./Visao";

const SCENES = [{ name: "Conservador", rate: 3, color: "#64748b", tone: "grey" }, { name: "Base", rate: 5, color: "#1d4ed8", tone: "blue" }, { name: "Otimista", rate: 7, color: "#d97706", tone: "amber" }];
const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const nextMonths = (count) => { const now = new Date(); return Array.from({ length: count }, (_, i) => MONTHS[(now.getMonth() + 1 + i) % 12]); };
const parse = (v) => { const x = Number(String(v).replace("%", "").replace(",", ".").trim()); return String(v).trim() !== "" && Number.isFinite(x) && x >= 0 ? x : null; };

export function Receita() {
  const state = useAdmin("/api/admin/revenue");
  const isMobile = useIsMobile();
  const [joins, setJoins] = useState("");
  const [churn, setChurn] = useState("");
  return (
    <Page over="Financeiro" title="Receita e projeção" mobileTitle="Receita" state={state} actions={<ExportBtn module="receita" />}>
      {(d) => {
        const past = d.months.map((m) => m.mrr), gap = Array(past.length - 1).fill(null), grow = (rate) => Array.from({ length: 13 }, (_, i) => d.mrr * (1 + rate / 100) ** i);
        const series = [{ name: "Realizado", color: C.green, values: [...past, ...Array(12).fill(null)] }, ...(isMobile ? [SCENES[1]] : SCENES).map((s) => ({ name: `${s.name} (${s.rate}%/mês)`, color: s.color, dash: true, values: [...gap, ...grow(s.rate)] }))];
        // Premissas da pessoa: só nesta tela, nada é gravado.
        const a = parse(joins), b = parse(churn), own = !isMobile && a !== null && b !== null && b <= 100;
        const mine = own && Array.from({ length: 12 }).reduce((acc) => [...acc, acc[acc.length - 1] * (1 - b / 100) + a], [d.subscribers]).map((s) => s * (d.arppu || PLAN_AMOUNTS.monthly));
        if (mine) series.push({ name: "Suas premissas", color: "#7c3aed", dash: true, values: [...gap, d.mrr, ...mine.slice(1)] });
        const chart = <Card title={isMobile ? "MRR e projeção base" : "MRR realizado e projeção de 12 meses"} side={isMobile ? "12 meses" : "R$ por mês"}><LineChart title="MRR por mês" ticks={isMobile ? 4 : 7} format={(v) => brl(Math.round(v * 100) / 100, 2)} labels={[...d.months.map((m) => m.label), ...nextMonths(12)]} series={series} />{!d.subscribers && <p style={txt(12, 400, C.muted)}>Ainda não há assinante ativo, então a projeção parte de zero. {isMobile ? "" : "Preencha as premissas para simular."}</p>}</Card>;
        const kpi = { mrr: <Kpi label="MRR" value={brl(d.mrr)} hint={d.mrrChange === null ? "sem base no mês anterior" : `${signed(d.mrrChange, 1)}% no mês`} tone={d.mrrChange > 0 ? "good" : d.mrrChange < 0 ? "bad" : "plain"} />, arr: <Kpi label="ARR" value={brl(d.arr)} hint="MRR × 12" />, churn: <Kpi label={isMobile ? "Churn" : "Churn mensal"} value={pct(d.churn, 1)} {...ppHint(points(d.churn, d.churnBefore), false)} />, ltv: <Kpi label="LTV" value={brl(d.ltv)} hint={d.ltv === null ? "precisa de churn" : "ARPPU ÷ churn"} /> };
        if (isMobile) return <><Kpis>{kpi.mrr}{kpi.arr}{kpi.churn}{kpi.ltv}</Kpis>{chart}<Card title="Mix de planos"><Progress label="Mensal" side={`${n(d.mix.monthly.value)} · ${pct(d.mix.monthly.share)}`} value={d.mix.monthly.share} /><Progress label="Anual" side={`${n(d.mix.annual.value)} · ${pct(d.mix.annual.share)}`} value={d.mix.annual.share} color="#1d4ed8" /></Card></>;
        return (
          <>
            <Kpis>
              {kpi.mrr}{kpi.arr}<Kpi label="Assinantes" value={n(d.subscribers)} hint={`${signed(d.net)} no mês`} tone={d.net > 0 ? "good" : d.net < 0 ? "bad" : "plain"} />{kpi.churn}
              <Kpi label="ARPPU" value={brl(d.arppu)} hint="por assinante/mês" />{kpi.ltv}<Kpi label="Conversão para pago" value={pct(d.conversion, 1)} hint="dos ativos no mês" />
              <Kpi label="Falha de pagamento" value={pct(d.failure, 1)} hint={d.payState === "ok" ? "das tentativas em 30 dias" : "Mercado Pago não respondeu"} tone={d.failure > 0 ? "bad" : "plain"} />
            </Kpis>
            <Row cols="2fr 1fr">
              {chart}
              <Card title="Em 12 meses">
                {SCENES.map((s) => <div key={s.name} style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "flex-start" }}><div><p style={txt(13, 700)}>{s.name}</p><p style={txt(12, 400, C.muted)}>{s.rate}%/mês sobre o MRR de hoje</p></div><Pill tone={s.tone}>MRR {brl(Math.round(grow(s.rate)[12]))}</Pill></div>)}
                {mine && <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><div><p style={txt(13, 700)}>Suas premissas</p><p style={txt(12, 400, C.muted)}>{n(a)} novos/mês · churn {pct(b, 1)}</p></div><Pill>MRR {brl(Math.round(mine[12]))}</Pill></div>}
                <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 16, display: "flex", flexDirection: "column", gap: 12 }}>
                  <h3 style={txt(13, 700)}>Premissas (só alteram a projeção)</h3>
                  <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 12, alignItems: "end" }}><Field label="Novos/mês" inputMode="numeric" value={joins} onChange={setJoins} placeholder={String(d.newPerMonth)} /><Field label="Churn (%)" inputMode="decimal" value={churn} onChange={setChurn} placeholder={d.churn === null ? "3,2" : String(d.churn).replace(".", ",")} /></div>
                  <p style={txt(12, 400, C.muted)}>Preencha os dois para ver a sua linha no gráfico. Nada é salvo nem muda cobrança.</p>
                </div>
              </Card>
            </Row>
            <Row>
              <Card title="Movimento mensal"><Table caption="Movimento mensal" rowKey={(r) => r.month} rows={[...d.months].reverse().slice(0, 5)} cols={[{ label: "Mês", cell: (r) => r.label }, { label: "Novos", cell: (r) => n(r.created) }, { label: "Cancelados", w: 1.2, cell: (r) => n(r.cancelled) }, { label: "MRR", w: 1.2, cell: (r) => brl(r.mrr) }, { label: "Variação", w: 1.2, cell: (r) => (r.change === null ? NO_DATA : <Pill tone={r.change >= 0 ? "green" : "red"}>{signed(r.change, 1)}%</Pill>) }]} /><p style={txt(12, 400, C.muted)}>Refeito pelas datas de cada assinatura; o banco não guarda o histórico de mudanças.</p></Card>
              <Card title="Mix de planos e origem">
                <Progress label={`Mensal · ${PLAN_PRICES.monthly}`} side={`${n(d.mix.monthly.value)} · ${pct(d.mix.monthly.share)}`} value={d.mix.monthly.share} /><Progress label={`Anual · ${PLAN_PRICES.annual}`} side={`${n(d.mix.annual.value)} · ${pct(d.mix.annual.share)}`} value={d.mix.annual.share} color="#1d4ed8" />
                {d.mix.origins.map((o) => <Progress key={o.name} label={o.name === "Mercado Pago" ? "Mercado Pago (web)" : o.name} side={pct(o.share)} value={o.share} color="#94a3b8" />)}
              </Card>
            </Row>
          </>
        );
      }}
    </Page>
  );
}

// Em palavras, o que cada selo pede (a conta de verdade está em computeBadgeCategories).
const RULES = { est: "Estádios diferentes", pais: "Países diferentes", jogos: "Jogos registrados", continentes: "Jogos em continentes diferentes" };
const RULE = { primeiro: "Registrar o primeiro jogo", continentes5: "Ainda não pode ser desbloqueado", futebolfeminino: "Um jogo de futebol feminino", classico: "Um clássico", maratonista: "Jogos em 2 países em poucos dias", torcedorfiel: "Um jogo do time favorito", selecaonacional: "Um jogo de seleção", multitorcida: "Favoritos em 3 ligas", rivalhistorico: "Um clássico do time favorito", coracaodividido: "Favoritos em 2 ligas", fundador: "Conta criada antes do lançamento", detetive: "Registrar um jogo à mão", perfilcompartilhado: "Ativar o perfil público", assinante: "Ter assinatura ativa", verificado: "10 jogos vindos do calendário", veteranoconta: "Conta com mais de 1 ano", invernoeuropeu: "Jogo no inverno da Europa", reveillon: "Jogo na virada do ano", veraosulamericano: "Jogo no verão da América do Sul", anodecopa: "Jogo em ano de Copa" };
const ruleOf = (b) => { if (RULE[b.id]) return RULE[b.id]; const m = b.id.match(/^(est|pais|jogos|continentes)(\d+)$/); return m ? `${m[2]} ${RULES[m[1]].toLowerCase()}` : "Um jogo da competição"; };

/** Quantas pessoas têm cada selo, com a mesma conta que o app faz. */
function useBadges(fans) {
  return useMemo(() => {
    if (!fans) return [];
    const list = new Map();
    for (const f of fans) {
      const games = f.games.map(([d, stadium, city, country, competition, home, away, source]) => ({ date: String(d || "").slice(0, 10), stadium, city, country, competition, home, away, source }));
      const ctx = { allGames: games, stadiumsSet: new Set(games.map((g) => g.stadium).filter(Boolean)), countriesSet: new Set(games.map((g) => countryKey(g.country)).filter(Boolean)), favoriteTeamsSet: new Set(f.teams), hasPublicProfile: f.page, isSubscriber: f.paying, manualCount: games.filter((g) => g.source === "manual").length, apiCount: games.filter((g) => g.source === "api").length, userCreatedAt: new Date(f.since) };
      for (const cat of computeBadgeCategories(ctx)) for (const b of cat.badges) { const e = list.get(b.id) || { id: b.id, name: b.label, category: cat.title, rule: ruleOf(b), count: 0 }; if (b.unlocked) e.count++; list.set(b.id, e); }
    }
    return [...list.values()].sort((a, b) => b.count - a.count);
  }, [fans]);
}
export function Conquistas() {
  const state = useAdmin("/api/admin/achievements");
  const badges = useBadges(state.data?.fans);
  return (
    <Page over="Gamificação" title="Conquistas e níveis" state={state}>
      {(d) => (
        <>
          <Kpis>
            <Kpi label="Selos desbloqueados" value={n(badges.reduce((a, b) => a + b.count, 0))} hint="somando todos os torcedores" /><Kpi label="Conquistas ativas" value={n(badges.length)} hint="no app" />
            <Kpi label="XP distribuído (30d)" value={n(d.xp.value)} hint={d.xp.change === null ? "sem base anterior" : `${signed(d.xp.change)}%`} tone={d.xp.change > 0 ? "good" : "plain"} /><Kpi label="Nível mais comum" value={d.common.name} hint={`${pct(d.common.share)} dos usuários`} small={d.common.name.length > 12} />
          </Kpis>
          <Row cols="1fr 1fr">
            <Card title="Níveis"><Table caption="Níveis" rowKey={(r) => r.level} rows={d.tiers} cols={[{ label: "Nível", w: 2, cell: (r) => `${r.level} · ${r.name}` }, { label: "XP mínimo", w: 1.1, cell: (r) => n(r.min) }, { label: "Usuários", cell: (r) => n(r.users) }, { label: "%", w: 0.6, cell: (r) => pct(r.share) }]} /></Card>
            <Card title="Regras de XP" side="valem para todos"><Pairs rows={[["Jogo (check-in)", `+${XP.game} XP`], ["Estádio novo", `+${XP.stadium} XP`], ["País novo", `+${XP.country} XP`], ["Conquista desbloqueada", `+${XP.achievement} XP`]]} /><p style={txt(12, 400, C.muted)}>Somente leitura. As regras e os selos ficam no código do app. O bônus de conquista vale para três: 5 estádios, 3 países e Champions League.</p></Card>
          </Row>
          <Card title="Conquistas"><Table caption="Conquistas" rows={badges} empty="Nenhum torcedor ainda." cols={[{ label: "Nome", w: 1.4, cell: (r) => r.name }, { label: "Categoria", w: 1.3, cell: (r) => r.category }, { label: "Regra", w: 2, cell: (r) => r.rule }, { label: "Desbloqueios", cell: (r) => n(r.count) }, { label: "Status", w: 0.8, cell: () => <Pill tone="green">Ativa</Pill> }]} /></Card>
        </>
      )}
    </Page>
  );
}

export const SUB_STATE = { active: ["green", "Ativa"], ending: ["amber", "Cancela em breve"], failed: ["red", "Falha"], paused: ["red", "Falha"], pending: ["grey", "Não concluída"], ended: ["grey", "Encerrada"], cancelled: ["grey", "Cancelada"] };
export const StatePill = ({ map, state }) => <Pill tone={(map[state] || ["grey"])[0]}>{(map[state] || [0, state])[1]}</Pill>;
export function Planos() {
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const state = useAdmin(`/api/admin/plans?filter=${filter}&page=${page}`);
  const opens = useCan("usuarios", "read");
  const plan = (name, price, text, tone) => <Card gap={6}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}><h2 style={{ fontFamily: FONT_TITLE, fontWeight: 700, fontSize: 28, lineHeight: 1.1, margin: 0, textTransform: "uppercase" }}>{name}</h2><Pill tone={tone}>Somente leitura</Pill></div><p style={txt(20, 700, C.green)}>{price}</p><p style={txt(13, 400, C.muted)}>{text}</p></Card>;
  return (
    <Page over="Receita" title="Planos e assinaturas" state={state} actions={<ExportBtn module="planos" />}>
      {(d) => (
        <>
          <Kpis><Kpi label="Assinantes ativos" value={n(d.kpis.active)} hint={`${signed(d.kpis.net)} no mês`} tone={d.kpis.net > 0 ? "good" : "plain"} /><Kpi label="Mensal" value={n(d.kpis.monthly)} hint={pct(d.kpis.monthlyShare)} /><Kpi label="Anual" value={n(d.kpis.annual)} hint={pct(d.kpis.annualShare)} /><Kpi label="Cancelam em breve" value={n(d.kpis.ending)} hint={pct(d.kpis.endingShare)} tone={d.kpis.ending ? "bad" : "plain"} /></Kpis>
          <div className="adm-3" style={{ alignItems: "start" }}>{plan("Mensal", `${PLAN_PRICES.monthly} / mês`, "Cobrança todo mês. Cancela quando quiser.", "grey")}{plan("Anual", `${PLAN_PRICES.annual} / ano`, `${ANNUAL_SAVING_PERCENT}% mais barato que o mensal.`, "blue")}<Card gap={6}><h2 style={txt(14, 700)}>Onde mudar</h2><p style={txt(13, 400, C.muted)}>Preço e benefícios dos planos são definidos nos painéis do Mercado Pago, RevenueCat, App Store e Google Play. Aqui só se consulta.</p></Card></div>
          <Chips items={[["all", "Todas"], ["active", "Ativas"], ["ending", "Cancelam em breve"], ["failed", "Com falha"], ["refunded", "Reembolsadas"]]} value={filter} onChange={(v) => { setFilter(v); setPage(1); }} />
          <Card title="Assinaturas"><Table caption="Assinaturas" rows={d.rows} empty="Nenhuma assinatura aqui." cols={[{ label: "Usuário", w: 1.7, cell: (r) => r.name }, { label: "Plano", cell: (r) => r.plan }, { label: "Origem", w: 1.3, cell: (r) => r.origin }, { label: "Início", w: 1.2, cell: (r) => date(r.start) }, { label: "Válida até", w: 1.2, cell: (r) => (r.next ? date(r.next) : r.state === "active" ? "renova sozinha" : NO_DATA) }, { label: "Status", w: 1.5, cell: (r) => <StatePill map={SUB_STATE} state={r.state} /> }, { label: "", w: 0.6, cell: (r) => opens && <Link href={`/admin/usuarios/${r.user}`} style={linkStyle}>Abrir</Link> }]} /></Card>
          <Pager {...d} onPage={setPage} />
        </>
      )}
    </Page>
  );
}

const PAY_STATE = { paid: ["green", "Pago"], refused: ["red", "Recusado"], pending: ["amber", "Pendente"], refunded: ["blue", "Reembolsado"], cancelled: ["grey", "Cancelado"] };
export function Pagamentos() {
  const state = useAdmin("/api/admin/payments");
  const [page, setPage] = useState(1);
  return (
    <Page over="Receita" title="Pagamentos e falhas" state={state} actions={state.data?.state === "ok" && <ExportBtn module="pagamentos">Exportar conciliação</ExportBtn>}>
      {(d) => {
        const k = d.kpis || {};
        return (
          <>
            {d.state !== "ok" && <Note tone="amber">{d.state === "off" ? "O Mercado Pago não está configurado neste ambiente." : "O Mercado Pago não respondeu agora. Tente de novo em alguns minutos."}</Note>}
            <Kpis><Kpi label="Recebido no mês" value={brl(k.received)} hint="pelo site; inclui anuais" /><Kpi label="Cobranças" value={n(k.charges)} hint="no mês" /><Kpi label="Recusadas" value={n(k.refused)} hint={k.charges ? `${pct(k.refusedShare, 1)} das tentativas` : "nenhuma tentativa"} tone={k.refused ? "bad" : "plain"} /><Kpi label="Recuperadas" value={n(k.saved)} hint={k.refused ? `${pct(k.savedShare)} das recusadas` : "nenhuma recusa"} tone={k.saved ? "good" : "plain"} /></Kpis>
            <Row cols="2fr 1fr">
              <Card title="Cobranças recentes" side="últimos 62 dias"><Table caption="Cobranças recentes" rows={d.rows.slice((page - 1) * 15, page * 15)} empty="Nenhuma cobrança no período." cols={[{ label: "Data", w: 1.1, cell: (r) => dateTime(r.at) }, { label: "Usuário", w: 1.4, cell: (r) => r.name }, { label: "Valor", cell: (r) => brl(r.amount, 2) }, { label: "Meio", w: 0.9, cell: (r) => r.method }, { label: "Origem", w: 1.2, cell: () => "Mercado Pago" }, { label: "Status", w: 1.1, cell: (r) => <StatePill map={PAY_STATE} state={r.status} /> }]} />{d.rows.length > 15 && <Pager page={page} pageSize={15} total={d.rows.length} onPage={setPage} />}</Card>
              <Card title="Motivos de recusa">{d.reasons.length ? d.reasons.map((r) => <Progress key={r.label} label={r.label} side={pct(r.share)} value={r.share} color={C.red} />) : <Empty>Nenhuma recusa no período.</Empty>}</Card>
            </Row>
            <Card title="Conciliação" side="conferida agora, ao abrir esta tela">
              <div className="adm-kpis">{d.checks.map((c) => <div key={c.name} style={{ border: `1px solid ${C.border}`, borderRadius: 12, padding: 16, display: "flex", flexDirection: "column", gap: 4 }}><div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}><p style={txt(14, 700)}>{c.name}</p><Pill tone={{ ok: "green", review: "amber", off: "grey" }[c.state]}>{{ ok: "OK", review: "Revisar", off: "Sem dados" }[c.state]}</Pill></div><p style={txt(12, 400, C.muted)}>{c.text}</p></div>)}</div>
              <p style={txt(12, 400, C.muted)}>Reembolso e cobrança são feitos no painel de cada provedor.</p>
            </Card>
          </>
        );
      }}
    </Page>
  );
}
