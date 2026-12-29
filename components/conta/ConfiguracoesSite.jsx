"use client";
import { ChevronRight, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { COUNTRY_LIST } from "../../lib/countryList";
import { BIO_MAX, DISPLAY_NAME_MAX, PROFILE_KINDS } from "../../lib/social";
import { ACCEPT, uploadSocialImage } from "../../lib/socialMedia";
import { teamLabel } from "../../lib/textUtils";
import { BODY, BORDER, FEEDBACK_ERROR_TEXT, FONT_DISPLAY, GREEN, GREEN_SOFT, MUTED, TEXT } from "../../lib/tokens";
import TeamBadge from "../TeamBadge";
import { Chip, EmptyBox, ErrorNote, JogosPage } from "../jogos/siteKit";
import { ClubePicker } from "../social/ClubePicker";
import { Avatar, SocialShell } from "../social/ui";
import { Button } from "../ui/Button";
import { Loading } from "../ui/Loading";
import { UnsavedChangesModal } from "../ui/UnsavedChangesModal";
import { UsernameEditField } from "./UsernameEditField";
import { useConfiguracoes } from "./useConfiguracoes";

const CSS = `
.vda-cfg { display: grid; grid-template-columns: 240px minmax(0, 1fr); gap: 32px; align-items: start; }
.vda-cfg-menu { box-sizing: border-box; padding: 12px; background: #fff; border: 1px solid ${BORDER}; border-radius: 16px; display: flex; flex-direction: column; gap: 4px; }
.vda-cfg-menu button { min-height: 44px; padding: 0 14px; border: none; border-radius: 8px; background: none; cursor: pointer; font: 500 15px ${FONT_DISPLAY}; color: ${BODY}; text-align: left; white-space: nowrap; }
.vda-cfg-menu button[aria-current] { background: ${GREEN_SOFT}; color: ${GREEN}; font-weight: 700; }
.vda-cfg-menu .out { color: ${FEEDBACK_ERROR_TEXT}; }
.vda-cfg-main { display: flex; flex-direction: column; gap: 20px; min-width: 0; }
.vda-cfg-form { display: flex; flex-direction: column; gap: 18px; }
.vda-cfg-field { display: flex; flex-direction: column; gap: 8px; }
.vda-cfg-label { font: 600 14px/1.4 ${FONT_DISPLAY}; color: ${TEXT}; }
.vda-cfg textarea.vda-jg-field { height: auto; padding: 12px 14px; line-height: 1.5; resize: vertical; }
.vda-cfg-club { width: 100%; min-height: 48px; box-sizing: border-box; padding: 8px 14px; display: flex; gap: 12px; align-items: center; background: #fff; border: 1px solid ${BORDER}; border-radius: 8px; cursor: pointer; font: 400 16px ${FONT_DISPLAY}; color: ${TEXT}; text-align: left; }
.vda-cfg-switch { width: 100%; padding: 0; min-height: 48px; border: none; background: none; cursor: pointer; display: flex; gap: 16px; align-items: center; text-align: left; font-family: ${FONT_DISPLAY}; }
.vda-cfg-knob { width: 48px; height: 28px; border-radius: 14px; flex-shrink: 0; position: relative; background: ${MUTED}; }
.vda-cfg-knob::after { content: ""; position: absolute; top: 3px; left: 3px; width: 22px; height: 22px; border-radius: 11px; background: #fff; transition: transform .15s; }
.vda-cfg-switch[aria-checked="true"] .vda-cfg-knob { background: ${GREEN}; }
.vda-cfg-switch[aria-checked="true"] .vda-cfg-knob::after { transform: translateX(20px); }
.vda-cfg-list { list-style: none; margin: 0; padding: 0; border: 1px solid ${BORDER}; border-radius: 8px; overflow: hidden; }
.vda-cfg-list button { width: 100%; min-height: 44px; padding: 8px 14px; border: none; border-bottom: 1px solid ${BORDER}; background: #fff; cursor: pointer; font: 400 15px ${FONT_DISPLAY}; color: ${TEXT}; text-align: left; }
.vda-cfg-list li:last-child button { border-bottom: none; }
.vda-cfg-save { display: flex; align-items: center; justify-content: flex-end; gap: 12px; flex-wrap: wrap; }
.vda-cfg-save > p { flex: 1 1 220px; }
@media (max-width: 1000px) { .vda-cfg { grid-template-columns: 200px minmax(0, 1fr); gap: 24px; } }
@media (max-width: 768px) {
  .vda-jg > .vda-cfg { grid-template-columns: minmax(0, 1fr); gap: 16px; margin: 0; }
  .vda-cfg-menu { flex-direction: row; overflow-x: auto; margin: -16px 0 0; padding: 8px 16px; border-radius: 0; border-width: 0 0 1px; scrollbar-width: none; }
  .vda-cfg-menu::-webkit-scrollbar { display: none; }
  .vda-cfg-main { padding: 0 16px; gap: 16px; }
  .vda-cfg-save > button { flex: 1 1 0; padding: 14px 8px !important; }
  .vda-cfg-save > p { flex-basis: 100%; }
}
`;

const MENU = [["perfil", "Perfil"], ["privacidade", "Privacidade"], ["conta", "Dados da conta"], ["viagem", "Times e viagem"], ["seguranca", "Segurança"]];
const PREFS = [["derbies", "Derbies e clássicos"], ["estadios", "Estádios históricos"], ["grandes", "Ligas grandes"], ["alternativo", "Ligas menores"]];
const labelStyle = { fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 14, lineHeight: 1.4, color: TEXT, textTransform: "none" };
const inputStyle = { width: "100%", height: 48, boxSizing: "border-box", border: `1px solid ${BORDER}`, borderRadius: 8, padding: "0 14px", fontFamily: FONT_DISPLAY, fontSize: 16, color: TEXT, background: "#fff" };

const Card = ({ title, children }) => <section className="vda-jg-card vda-cfg-form" aria-label={title}><h2>{title}</h2>{children}</section>;
const Field = ({ label, hint, children }) => <label className="vda-cfg-field"><span className="vda-cfg-label">{label}</span>{children}{hint && <span className="vda-jg-text" style={{ fontSize: 13 }}>{hint}</span>}</label>;

function Foto({ url, name, userId, onChange }) {
  const file = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const pick = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = ""; // permite escolher o mesmo arquivo de novo
    if (!f || busy) return;
    setBusy(true);
    setError(null);
    const r = await uploadSocialImage(userId, "avatar", f);
    setBusy(false);
    if (r.ok) onChange(r.url);
    else setError(r.message);
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
        <Avatar url={url} name={name} size={72} />
        <Button variant="secondary" disabled={busy} onClick={() => file.current.click()}>{busy ? "Enviando..." : "Trocar foto"}</Button>
        {url && <button type="button" className="vda-jg-link" onClick={() => onChange(null)}>Usar iniciais</button>}
      </div>
      <input ref={file} type="file" accept={ACCEPT} onChange={pick} aria-label="Escolher foto de perfil" tabIndex={-1} style={{ display: "none" }} />
      <ErrorNote>{error}</ErrorNote>
    </div>
  );
}

function Perfil({ c }) {
  const [clubOpen, setClubOpen] = useState(false);
  const f = c.profile;
  return (
    <Card title="Perfil">
      <Foto url={f.avatarUrl} name={f.displayName} userId={c.userId} onChange={(avatarUrl) => c.editProfile({ avatarUrl })} />
      <Field label="Nome"><input className="vda-jg-field" value={f.displayName} maxLength={DISPLAY_NAME_MAX} onChange={(e) => c.editProfile({ displayName: e.target.value })} /></Field>
      <UsernameEditField value={f.username} original={c.profile0.username} onChange={(username) => c.editProfile({ username })} onValidity={c.setUsernameBad} fieldStyle={inputStyle} labelStyle={labelStyle} />
      <div className="vda-cfg-field">
        <span className="vda-cfg-label">Clube do coração</span>
        <button type="button" className="vda-cfg-club" aria-label={c.heartClub ? `Clube do coração: ${c.heartClub.name}. Trocar` : "Escolher clube do coração"} onClick={() => setClubOpen(true)}>
          {c.heartClub && <TeamBadge name={c.heartClub.name} url={c.heartClub.logo} size={28} />}
          <span style={{ flex: 1, color: c.heartClub ? TEXT : MUTED }}>{c.heartClub ? teamLabel(c.heartClub.name) : "Escolher clube"}</span>
          <ChevronRight size={20} color={MUTED} aria-hidden="true" />
        </button>
      </div>
      <Field label="Cidade"><input className="vda-jg-field" value={f.city} placeholder="Ex.: São Paulo" onChange={(e) => c.editProfile({ city: e.target.value })} /></Field>
      <Field label="Bio" hint={`${f.bio.length} de ${BIO_MAX} caracteres`}><textarea className="vda-jg-field" rows={3} value={f.bio} placeholder="Conte um pouco sobre você" onChange={(e) => c.editProfile({ bio: e.target.value })} /></Field>
      <div className="vda-cfg-field" role="group" aria-label="Que tipo de torcedor você é">
        <span className="vda-cfg-label">Que tipo de torcedor você é</span>
        <div className="vda-jg-chips">{PROFILE_KINDS.map((k) => <Chip key={k} on={f.kinds.includes(k)} onClick={() => c.editProfile({ kinds: f.kinds.includes(k) ? f.kinds.filter((x) => x !== k) : [...f.kinds, k] })}>{k}</Chip>)}</div>
      </div>
      {clubOpen && <ClubePicker current={c.heartClub} onClose={() => setClubOpen(false)} onSaved={() => { setClubOpen(false); c.reloadClub(); }} />}
    </Card>
  );
}

function Privacidade({ c }) {
  const open = !c.profile.isPrivate;
  return (
    <>
      <Card title="Privacidade">
        <button type="button" role="switch" aria-checked={open} className="vda-cfg-switch" onClick={() => c.editProfile({ isPrivate: open })}>
          <span style={{ flex: 1 }}><span className="vda-cfg-label" style={{ display: "block" }}>Perfil público</span><span className="vda-jg-text" style={{ fontSize: 13 }}>{open ? "Qualquer pessoa pode ver seu perfil e seus carimbos." : "Só quem te segue vê seus jogos e estádios, e você aprova cada seguidor."}</span></span>
          <span className="vda-cfg-knob" aria-hidden="true" />
        </button>
      </Card>
      <Card title="Perfis bloqueados">
        {c.blocked.length === 0 && <p className="vda-jg-text">Você não bloqueou ninguém.</p>}
        {c.blocked.map((b) => (
          <div key={b.username} style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <Avatar url={b.avatarUrl} name={b.displayName} size={44} />
            <div style={{ flex: 1, minWidth: 0, overflowWrap: "anywhere" }}><p className="vda-cfg-label">{b.displayName}</p><p className="vda-jg-text" style={{ fontSize: 13 }}>@{b.username}</p></div>
            <button type="button" className="vda-jg-link" aria-label={`Desbloquear @${b.username}`} onClick={() => c.unblock(b.username)}>Desbloquear</button>
          </div>
        ))}
      </Card>
    </>
  );
}

function Conta({ c }) {
  const f = c.account;
  return (
    <Card title="Dados da conta">
      <Field label="Nome completo"><input className="vda-jg-field" autoComplete="name" value={f.name} maxLength={80} onChange={(e) => c.editAccount({ name: e.target.value })} /></Field>
      <Field label="E-mail" hint="Ao trocar, enviamos um link de confirmação para o novo endereço."><input className="vda-jg-field" type="email" autoComplete="email" value={f.email} onChange={(e) => c.editAccount({ email: e.target.value })} /></Field>
      <Field label="WhatsApp"><input className="vda-jg-field" type="tel" autoComplete="tel" value={f.whatsapp} maxLength={30} onChange={(e) => c.editAccount({ whatsapp: e.target.value })} /></Field>
      <Field label="País">
        <select className="vda-jg-field" value={f.country} onChange={(e) => c.editAccount({ country: e.target.value })}>
          <option value="">Selecione</option>
          {f.country && !COUNTRY_LIST.includes(f.country) && <option value={f.country}>{f.country}</option>}
          {COUNTRY_LIST.map((x) => <option key={x} value={x}>{x}</option>)}
        </select>
      </Field>
    </Card>
  );
}

function Viagem({ c }) {
  const f = c.account;
  const [q, setQ] = useState("");
  const [found, setFound] = useState([]);
  useEffect(() => {
    if (q.trim().length < 3) { setFound([]); return undefined; }
    let alive = true;
    const t = setTimeout(async () => {
      try {
        const d = await (await fetch(`/api/teams/suggest?q=${encodeURIComponent(q.trim())}`)).json();
        if (alive) setFound((d.suggestions || []).map((s) => (typeof s === "string" ? s : s.name || s.label)).filter(Boolean).slice(0, 6));
      } catch { if (alive) setFound([]); }
    }, 500);
    return () => { alive = false; clearTimeout(t); };
  }, [q]);
  const add = (n) => { if (!f.teams.includes(n)) c.editAccount({ teams: [...f.teams, n] }); setQ(""); };
  return (
    <>
      <Card title="Times favoritos">
        <p className="vda-jg-text">Usamos seus times para destacar jogos nos roteiros e para algumas conquistas.</p>
        {f.teams.length > 0 && (
          <div className="vda-jg-chips">
            {f.teams.map((t) => <button key={t} type="button" className="vda-jg-chip" aria-label={`Remover ${teamLabel(t)}`} style={{ display: "inline-flex", gap: 8, alignItems: "center", whiteSpace: "normal", textAlign: "left" }} onClick={() => c.editAccount({ teams: f.teams.filter((x) => x !== t) })}>{teamLabel(t)}<X size={16} color={MUTED} aria-hidden="true" /></button>)}
          </div>
        )}
        <Field label="Adicionar time"><input className="vda-jg-field" type="search" value={q} placeholder="Digite pelo menos 3 letras" onChange={(e) => setQ(e.target.value)} /></Field>
        {found.length > 0 && <ul className="vda-cfg-list" aria-label="Times encontrados">{found.map((n) => <li key={n}><button type="button" onClick={() => add(n)}>{teamLabel(n)}</button></li>)}</ul>}
      </Card>
      <Card title="Preferências de viagem">
        <div className="vda-jg-chips">{PREFS.map(([id, name]) => <Chip key={id} on={f.prefs.includes(id)} onClick={() => c.editAccount({ prefs: f.prefs.includes(id) ? f.prefs.filter((x) => x !== id) : [...f.prefs, id] })}>{name}</Chip>)}</div>
      </Card>
    </>
  );
}

function Seguranca({ c }) {
  return (
    <Card title="Segurança">
      <p className="vda-jg-text">{c.hasPassword ? "Para trocar a senha, confirme a atual." : "Você entra com o Google. Se quiser, crie também uma senha."}</p>
      {c.hasPassword && <Field label="Senha atual"><input className="vda-jg-field" type="password" autoComplete="current-password" value={c.pw.current} onChange={(e) => c.editPw({ current: e.target.value })} /></Field>}
      <Field label="Nova senha" hint="Mínimo de 8 caracteres."><input className="vda-jg-field" type="password" autoComplete="new-password" value={c.pw.next} onChange={(e) => c.editPw({ next: e.target.value })} /></Field>
      <Field label="Confirmar nova senha"><input className="vda-jg-field" type="password" autoComplete="new-password" value={c.pw.confirm} onChange={(e) => c.editPw({ confirm: e.target.value })} /></Field>
    </Card>
  );
}

const PARTS = { perfil: Perfil, privacidade: Privacidade, conta: Conta, viagem: Viagem, seguranca: Seguranca };

/** Configurações do site (Editar perfil e Dados da conta na mesma tela). `first`: a seção que abre. */
export function ConfiguracoesSite({ first = "perfil", onNavigate, onLogout }) {
  const c = useConfiguracoes(onLogout);
  const [at, setAt] = useState(first);
  const [leaving, setLeaving] = useState(null); // a saída que espera a resposta sobre as alterações não salvas
  const leave = (go) => (c.dirty ? setLeaving(() => go) : go());
  const go = (key, arg) => leave(() => onNavigate(key, arg));
  const out = () => leave(onLogout);
  const finish = () => { const run = leaving; setLeaving(null); run(); };
  const Part = PARTS[at];
  const needsProfile = at === "perfil" || at === "privacidade";

  return (
    <SocialShell wide active={first === "conta" ? "perfil-dados" : "perfil"} onNavigate={go} onLogout={out}>
      <JogosPage>
        <style>{CSS}</style>
        <div className="vda-jg-head"><h1>Configurações</h1></div>
        <div className="vda-cfg">
          <nav className="vda-cfg-menu" aria-label="Configurações">
            {MENU.map(([id, name]) => <button key={id} type="button" aria-current={at === id ? "page" : undefined} onClick={() => setAt(id)}>{name}</button>)}
            <button type="button" onClick={() => go("assinatura")}>Assinatura</button>
            <button type="button" className="out" onClick={out}>Sair da conta</button>
          </nav>
          <div className="vda-cfg-main">
            {!c.ready ? <Loading text="Carregando seus dados..." compact /> : needsProfile && !c.profile ? <EmptyBox title="Não foi possível abrir o perfil" text={c.profileError} /> : (
              <>
                <Part c={c} />
                <div className="vda-cfg-save">
                  <p role={c.msg?.type === "error" ? "alert" : "status"} style={{ fontSize: 14, lineHeight: 1.4, fontWeight: 600, color: c.msg?.type === "error" ? FEEDBACK_ERROR_TEXT : GREEN }}>{c.msg?.text}</p>
                  <Button variant="secondary" disabled={!c.dirty || c.saving} onClick={c.discard}>Cancelar</Button>
                  <Button disabled={!c.dirty || c.saving} onClick={c.save}>{c.saving ? "Salvando..." : "Salvar alterações"}</Button>
                </div>
              </>
            )}
          </div>
        </div>
      </JogosPage>
      {leaving && <UnsavedChangesModal saving={c.saving} error={c.msg?.type === "error" ? c.msg.text : null} onStay={() => setLeaving(null)} onDiscard={finish} onSave={async () => { if (await c.save()) finish(); }} />}
    </SocialShell>
  );
}
