"use client";
import Link from "next/link";
import { useState } from "react";
import { useIsMobile } from "@/components/ui/useIsMobile";
import { AUDIT_FILTERS, MODULES, accessOf, ROLES } from "@/lib/adminModules";
import { AT_STADIUM_M, CHECKIN_REPEAT_HOURS, CHECKINS_PER_DAY, MAX_PHOTOS, POSTS_PER_DAY } from "@/lib/socialPostRules";
import { Avatar, Bar, Btn, C, call, Card, Chips, Confirm, dateTime, download, Field, Kpi, Kpis, lastSeen, linkStyle, n, NO_DATA, Note, Page, Pager, Pairs, Pending, Pill, Row, SearchBox, Table, Toggle, txt, useAdmin, useMe } from "../ui";
import { StatePill } from "./Receita";

const SERVICE = { ok: ["green", "Operando"], warn: ["amber", "Atenção"], off: ["grey", "Não configurado"] }, TASK = { ok: ["green", "OK"], fail: ["red", "Falha"], none: ["grey", "Sem registro"] };
export function Sistema() {
  const state = useAdmin("/api/admin/system"), isMobile = useIsMobile();
  return (
    <Page over="Sistema" title="Integrações e saúde" mobileTitle="Sistema" state={state} actions={<Btn onClick={state.reload} busy={state.loading}>Atualizar</Btn>}>
      {(d) => (
        <>
          {!isMobile && <Kpis><Kpi label="Disponibilidade (30d)" value={NO_DATA} hint="sem medidor externo" /><Kpi label="Erros do servidor" value={NO_DATA} hint="ver no painel da Vercel" /><Kpi label="Resposta do banco" value={`${n(d.dbMs)} ms`} hint="medida agora" /><Kpi label="Tarefas com falha" value={n(d.failing)} hint="agora" tone={d.failing ? "bad" : "good"} /></Kpis>}
          <div className="adm-3">{d.services.map((s) => <Card key={s.name} gap={8}><div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}><h2 style={txt(15, 700)}>{s.name}</h2><StatePill map={SERVICE} state={s.state} /></div><p style={txt(13, 600)}>{s.line}</p><p style={txt(12, 400, C.muted)}>{s.sub}</p></Card>)}</div>
          <Row cols="1.4fr 1fr">
            <Card title="Erros recentes" side="7 dias"><Table caption="Erros recentes" rowKey={(r, i) => i} rows={d.errors} empty="Nenhum erro registrado." cols={[{ label: "Hora", w: 1.1, cell: (e) => dateTime(e.at) }, { label: "Origem", w: 1.1, cell: (e) => e.origin }, { label: "Mensagem", w: 2.6, cell: (e) => e.message }, { label: "Vezes", w: 0.6, cell: (e) => n(e.times) }]} /></Card>
            <Card title="Tarefas agendadas"><Table caption="Tarefas agendadas" rowKey={(r) => r.name} rows={d.tasks} cols={[{ label: "Tarefa", w: 1.4, cell: (t) => t.name }, { label: "Frequência", w: 1.4, cell: (t) => t.every }, { label: "Última", w: 1.1, cell: (t) => dateTime(t.at) }, { label: "Status", w: 1.1, cell: (t) => <StatePill map={TASK} state={t.state} /> }]} /></Card>
          </Row>
        </>
      )}
    </Page>
  );
}

const ABOUT = { admin: "Acesso total e gestão da equipe.", moderador: "Fila de denúncias, publicações e bloqueios.", financeiro: "Receita, pagamentos e conciliação.", suporte: "Tickets e dados básicos do usuário.", conteudo: "Estádios, jogos, roteiros e comunicação." }, MEMBER = { active: ["green", "Ativo"], invited: ["amber", "Convite"], disabled: ["grey", "Inativo"] };
const TEAM_ASK = { disable: ["Desativar acesso", "A pessoa deixa de entrar no painel agora. A conta dela no app continua.", "Desativar"], enable: ["Reativar acesso", "A pessoa volta a entrar com o papel que tinha.", "Reativar", "solid"], role: ["Mudar papel", "Vale já no próximo clique da pessoa.", "Salvar papel", "solid"], reset2fa: ["Zerar segundo fator", "Use quando a pessoa perdeu o celular. No próximo acesso ela cadastra um novo.", "Zerar"] };
export function Equipe() {
  const state = useAdmin("/api/admin/team");
  const [f, setF] = useState({ email: "", role: "moderador" });
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState(null);
  const [edit, setEdit] = useState(null); // { p, action, role }
  const post = async (body, ok) => { const r = await call("/api/admin/team", body); setNote(["green", r.message || ok]); state.reload(); };
  const safe = async (body, ok) => { setBusy(true); setNote(null); try { await post(body, ok); if (body.action === "invite") setF({ ...f, email: "" }); } catch (e) { setNote(["red", e.message]); } finally { setBusy(false); } };
  const roles = Object.entries(ROLES);
  return (
    <Page over="Sistema" title="Equipe e permissões" state={state} actions={<Btn kind="solid" onClick={() => document.getElementById("convite")?.scrollIntoView({ block: "center" })}>Convidar pessoa</Btn>}>
      {(d) => (
        <>
          {d.pending && <Pending />}{note && <Note tone={note[0]}>{note[1]}</Note>}
          <Row cols="2.2fr 1fr">
            <Card title="Pessoas com acesso"><Table caption="Pessoas com acesso" rows={d.rows} cols={[{ label: "Nome", w: 1.4, cell: (p) => p.name }, { label: "E-mail", w: 1.4, cell: (p) => p.email }, { label: "Papel", w: 1, cell: (p) => p.roleLabel }, { label: "2FA", w: 1, cell: (p) => <Pill tone={p.twoFactor ? "green" : "amber"}>{p.twoFactor ? "Ativo" : "Pendente"}</Pill> }, { label: "Último acesso", w: 1.2, cell: (p) => lastSeen(p.seen) }, { label: "Status", w: 0.9, cell: (p) => <StatePill map={MEMBER} state={p.status} /> }, { label: "", w: 0.9, cell: (p) => (p.self ? <span style={txt(12, 400, C.muted)}>você</span> : p.status === "invited" ? <button type="button" disabled={busy} style={linkStyle} onClick={() => safe({ action: "resend", id: p.id }, "Convite reenviado.")}>Reenviar</button> : p.status === "disabled" ? <button type="button" style={linkStyle} onClick={() => setEdit({ p, action: "enable" })}>Reativar</button> : <button type="button" aria-label={`Editar ${p.name}`} style={linkStyle} onClick={() => setEdit({ p, action: p.fixed ? "reset2fa" : "role", role: p.role })}>Editar</button>) }]} /><p style={txt(12, 400, C.muted)}>Quem está na lista de administradores da Vercel é sempre Admin e só sai por lá.</p></Card>
            <Card title="Papéis">{roles.map(([k, label]) => <div key={k}><p style={txt(13, 700)}>{label}</p><p style={txt(12, 400, C.muted)}>{ABOUT[k]}</p></div>)}</Card>
          </Row>
          <Card title="O que cada papel pode"><Table caption="Permissões por papel" rowKey={(m) => m.key} rows={MODULES} cols={[{ label: "Área", w: 1.4, cell: (m) => m.label }, ...roles.map(([r, label]) => ({ label, cell: (m) => ({ write: <Pill tone="green">Total</Pill>, read: <Pill tone="blue">Ler</Pill> })[accessOf(r, m.key)] || NO_DATA }))]} /></Card>
          <div id="convite"><Card title="Convidar pessoa"><div style={{ display: "grid", gridTemplateColumns: "2fr 1fr auto", gap: 14, alignItems: "end" }}><Field label="E-mail" type="email" autoComplete="off" value={f.email} onChange={(email) => setF({ ...f, email })} placeholder="nome@exemplo.com" /><Field label="Papel" options={roles} value={f.role} onChange={(role) => setF({ ...f, role })} /><Btn kind="solid" busy={busy} disabled={d.pending || !f.email.trim()} style={{ minHeight: 44 }} onClick={() => safe({ action: "invite", ...f })}>Enviar convite</Btn></div><p style={txt(12, 400, C.muted)}>A pessoa recebe um link para criar a senha e ativar o segundo fator.</p></Card></div>
          {edit && (() => { const [title, text, action, kind] = TEAM_ASK[edit.action]; return (
            <Confirm key={edit.action} title={`${title} · ${edit.p.name}`} text={text} action={action} kind={kind} run={(reason) => post({ action: edit.action, id: edit.p.id, role: edit.role, reason }, "Alteração salva.")} onClose={() => setEdit(null)}>
              {edit.p.status === "active" && !edit.p.fixed && <Chips label="O que mudar" items={[["role", "Papel"], ["disable", "Desativar"], ["reset2fa", "Segundo fator"]]} value={edit.action} onChange={(a) => setEdit({ ...edit, action: a })} />}
              {edit.action === "role" && <Field label="Papel" options={roles} value={edit.role} onChange={(role) => setEdit({ ...edit, role })} />}
            </Confirm>
          ); })()}
        </>
      )}
    </Page>
  );
}

export function Auditoria() {
  const [f, setF] = useState({ filter: "todas", q: "", from: "", to: "", page: 1 });
  const [error, setError] = useState(null);
  const state = useAdmin(`/api/admin/audit?${new URLSearchParams(f)}`), isMobile = useIsMobile();
  const set = (row) => setF((s) => ({ ...s, page: 1, ...row }));
  const out = async () => { setError(null); try { await download("/api/admin/audit/export", f, "auditoria.csv"); state.reload(); } catch (e) { setError(e.message); } };
  return (
    <Page over="Sistema" title="Auditoria" state={state} actions={<Btn kind="soft" onClick={out}>Exportar CSV</Btn>}>
      {(d) => (
        <>
          {d.pending && <Pending />}{error && <Note tone="red">{error}</Note>}
          <Bar><SearchBox placeholder="Buscar por pessoa, ação ou alvo" value={f.q} onChange={(q) => set({ q })} /><Chips items={AUDIT_FILTERS.map(([k, t]) => [k, t])} value={f.filter} onChange={(filter) => set({ filter })} />{!isMobile && <div style={{ display: "flex", gap: 10 }}><Field label="De" type="date" value={f.from} onChange={(from) => set({ from })} /><Field label="Até" type="date" value={f.to} onChange={(to) => set({ to })} /></div>}</Bar>
          <Card title="Registro"><Table caption="Auditoria" rows={d.rows} empty="Nenhuma ação encontrada." cols={[{ label: "Data e hora", w: 1.1, cell: (r) => dateTime(r.at) }, { label: "Pessoa", w: 1.1, cell: (r) => <span title={r.role}>{r.person}</span> }, { label: "Ação", w: 1.8, cell: (r) => r.action, mobile: "title" }, { label: "Alvo", w: 1.8, cell: (r) => r.target }, { label: "Motivo", w: 1.8, cell: (r) => r.reason }, { label: "IP", w: 1, cell: (r) => r.ip }]} /></Card>
          <Pager {...d} onPage={(page) => setF((s) => ({ ...s, page }))} />
          <p style={txt(12, 400, C.muted)}>Somente leitura. Ninguém altera nem apaga um registro, nem pelo painel nem pelo servidor do site.</p>
        </>
      )}
    </Page>
  );
}

export function Configuracoes() {
  return (
    <Page over="Sistema" title="Configurações">
      <Note>Somente leitura por enquanto. Estes valores estão no código do app; para mudar daqui, o app precisa passar a ler a configuração do banco.</Note>
      <Row>
        <Card title="Recursos do app"><Toggle label="Novos cadastros" hint="Qualquer pessoa pode criar conta" on /><Toggle label="Publicar fotos" hint="No app" on /><Toggle label="Modo manutenção" hint="O app não tem este modo" on={false} note="não configurado" /></Card>
        <Card title="Limites"><Pairs rows={[["Fotos por publicação", n(MAX_PHOTOS)], ["Publicações por dia por usuário", n(POSTS_PER_DAY)], ["Check-ins por dia", n(CHECKINS_PER_DAY)], ["Distância máxima para check-in", `${n(AT_STADIUM_M)} m`], ["Repetir o mesmo estádio", `depois de ${n(CHECKIN_REPEAT_HOURS)} h`]]} /></Card>
      </Row>
      <Row>
        <Card title="Textos legais">{[["Termos de uso", "/termos"], ["Política de privacidade", "/privacidade"]].map(([t, href]) => <div key={href} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><p style={txt(13, 600)}>{t}</p><Link href={href} target="_blank" style={linkStyle}>Abrir</Link></div>)}<p style={txt(12, 400, C.muted)}>Não há controle de versão nem novo aceite no app.</p></Card>
        <Card title="Aviso para todo o app"><Toggle label="Mostrar banner" hint="O app ainda não tem lugar para este aviso" on={false} note="não configurado" /></Card>
      </Row>
    </Page>
  );
}

export function Conta() {
  const me = useMe();
  return <Page over="Conta" title="Minha conta"><div style={{ maxWidth: 480 }}><Card><div style={{ display: "flex", gap: 12, alignItems: "center" }}><Avatar name={me.name} size={48} font={16} /><div><p style={txt(16, 700)}>{me.name}</p><p style={txt(13, 400, C.muted)}>{me.roleLabel}</p></div></div><Pairs rows={[["Segundo fator", "ativo"], ["Áreas com acesso", n(MODULES.filter((m) => accessOf(me.role, m.key)).length)]]} /><p style={txt(12, 400, C.muted)}>Senha e dados pessoais mudam na sua conta do app.</p></Card></div></Page>;
}
