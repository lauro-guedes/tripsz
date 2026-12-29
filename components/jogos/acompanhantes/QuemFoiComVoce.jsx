"use client";
import { Check } from "lucide-react";
import { MAX_COMPANIONS, initials } from "../../../lib/companions";
import { isNativeApp } from "../../../lib/nativeApp";
import { Card, Message, text } from "../../convite/ConviteUi";
import { LinkBtn, PrimaryBtn, SecondaryBtn } from "../../ui/Acoes";
import { Etapas, Janela } from "../../ui/Janela";
import { BODY, BORDER, GREEN, GREEN_DARK, GREEN_SOFT, MUTED, SLATE, TEXT } from "../../../lib/tokens";
import { useIsMobile } from "../../ui/useIsMobile";
import { BuscaAmigos } from "./BuscaAmigos";
import { ConvidarModal } from "./ConvidarModal";
import { CampoArroba } from "./CampoArroba";
import { Avatar, GameMini, PageShell, mono } from "./ui";
import { useAcompanhantes, useAuthedUser } from "./useAcompanhantes";

/** A escolha no site: busca pelo @, amigos em linhas com a marca de escolhido e o convite para quem não tem conta. */
function Escolha({ s }) {
  const q = s.query.trim();
  const found = q.length >= 3 && s.result.state === "found" ? [s.result.friend] : [];
  const people = [...found, ...s.selected.filter((p) => !found.some((f) => f.username === p.username)), ...(q.length >= 3 ? [] : s.friends.filter((f) => !s.isSelected(f.username)))];
  const status = q.length < 3 ? null : { loading: "Buscando...", error: s.result.message, none: `Ninguém com o usuário @${q}. Você pode convidar essa pessoa abaixo.` }[s.result.state];
  return (
    <>
      <div>
        <CampoArroba value={s.query} onChange={s.setQuery} ariaLabel="Buscar amigo pelo usuário" />
        <p style={text(12, MUTED, { marginTop: 6 })}>Digite o usuário exato, com pelo menos 3 letras. Ex.: ana.santos</p>
      </div>
      <div role="status">{status && <p style={text(13)}>{status}</p>}</div>
      {people.length > 0 && <p style={mono(11)}>{s.selected.length ? `${s.selected.length} ${s.selected.length === 1 ? "amigo marcado" : "amigos marcados"}` : "Amigos"}</p>}
      {people.map((p) => {
        const on = s.isSelected(p.username);
        return (
          <button key={p.username} type="button" aria-pressed={on} onClick={() => s.toggle(p)} style={{ display: "flex", gap: 12, alignItems: "center", width: "100%", minHeight: 60, padding: "8px 14px", boxSizing: "border-box", background: "#fff", border: `1px solid ${on ? GREEN : BORDER}`, borderRadius: 12, cursor: "pointer", textAlign: "left" }}>
            <Avatar label={initials(p.firstName)} />
            <span style={{ flex: 1, minWidth: 0 }}><span style={{ display: "block", ...text(15, TEXT, { fontWeight: 600 }) }}>{p.firstName}</span><span style={{ display: "block", ...text(12) }}>@{p.username}</span></span>
            <span aria-hidden="true" style={{ width: 24, height: 24, borderRadius: 12, flexShrink: 0, boxSizing: "border-box", background: on ? GREEN : "#fff", border: on ? "none" : `2px solid ${SLATE}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{on && <Check size={16} color="#fff" />}</span>
          </button>
        );
      })}
      {s.invited.map((inv) => <p key={inv.id} style={text(13, TEXT)}>Convite criado para {inv.inviteeName}.</p>)}
      <div style={{ background: GREEN_SOFT, borderRadius: 12, padding: 16, display: "flex", flexDirection: "column", gap: 4 }}>
        <p style={text(14, TEXT, { fontWeight: 700 })}>Seu registro, em boa companhia</p>
        <p style={text(13, BODY)}>Amigos marcados recebem um aviso para adicionar esse jogo ao Passaporte. Quem ainda não tem conta pode entrar por convite.</p>
      </div>
      <LinkBtn onClick={() => s.setInviting(true)}>+ Convidar alguém que não tem conta</LinkBtn>
    </>
  );
}

/** Última etapa do registro: "Quem foi com você?". O jogo já está salvo; aqui se marcam os amigos e se convida quem não tem conta. */
export function QuemFoiComVoce({ onNavigate, onLogout }) {
  const isMobile = useIsMobile();
  const user = useAuthedUser();
  const s = useAcompanhantes({ onNavigate });
  if (!s.draft) return null;
  const game = s.draft.game;

  const invite = s.inviting && <ConvidarModal game={game} onClose={() => s.setInviting(false)} onCreated={(inv) => s.setInvited((l) => [...l, inv])} onPickFriend={(p) => { if (s.isSelected(p.username)) return null; if (s.selected.length >= MAX_COMPANIONS) return `Você pode marcar até ${MAX_COMPANIONS} amigos em um jogo.`; s.toggle(p); return null; }} selectedUsernames={s.selected.map((p) => p.username)} />;
  if (!isNativeApp()) {
    const n = s.selected.length;
    return (
      <>
        <Janela title="Quem foi com você?" onClose={() => onNavigate("jogos", "ja-fui")} footer={<><PrimaryBtn onClick={s.save} disabled={s.saving}>{s.saving ? "Salvando..." : n ? `Salvar com ${n} ${n === 1 ? "amigo" : "amigos"}` : "Continuar"}</PrimaryBtn>{n > 0 && <SecondaryBtn onClick={s.skip} disabled={s.saving}>Pular</SecondaryBtn>}</>}>
          {s.draft.flow === "registro" && <Etapas at={2} label="Quem foi com você" />}
          <p style={text(14, MUTED, { lineHeight: 1.5 })}>Marque quem estava na arquibancada. Quem já está no Vou de Arquibancada recebe um aviso para guardar esse jogo.</p>
          <GameMini game={game} />
          <Message msg={s.error ? { type: "error", text: s.error } : null} />
          <Escolha s={s} />
        </Janela>
        {invite}
      </>
    );
  }

  const actions = (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, width: isMobile ? "100%" : 360, alignSelf: "flex-end" }}>
      <Message msg={s.error ? { type: "error", text: s.error } : null} />
      <PrimaryBtn onClick={s.save} disabled={s.saving}>{s.saving ? "Salvando..." : "Salvar jogo"}</PrimaryBtn>
      <p role="button" onClick={s.skip} style={text(13, GREEN_DARK, { fontWeight: 600, textAlign: "center", cursor: "pointer", lineHeight: "normal" })}>Pular</p>
    </div>
  );

  return (
    <PageShell user={user} isMobile={isMobile} onNavigate={onNavigate} onLogout={onLogout}>
      <p role="button" onClick={() => onNavigate("registrar-jogo")} style={text(12, MUTED, { fontWeight: 600, cursor: "pointer", lineHeight: "normal" })}>← Registrar jogo</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <p style={mono(10)}>Última etapa · Acompanhantes</p>
        <h1 style={text(isMobile ? 26 : 32, TEXT, { fontWeight: 700, lineHeight: 1.3 })}>Quem foi com você?</h1>
        <p style={text(14)}>Marque quem estava na arquibancada. Quem já está no Vou de Arquibancada recebe um aviso para guardar esse jogo.</p>
      </div>
      <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", gap: 24, alignItems: "flex-start" }}>
        <div style={{ width: isMobile ? "100%" : 300, flexShrink: 0, display: "flex", flexDirection: "column", gap: 16 }}>
          <GameMini game={game} />
          <Card>
            <p style={text(15, TEXT, { fontWeight: 700 })}>Seu registro, em boa companhia</p>
            <p style={text(13)}>Amigos marcados recebem um aviso para adicionar esse jogo ao Passaporte. Quem ainda não está no Vou de Arquibancada pode entrar por convite.</p>
          </Card>
        </div>
        <div style={{ flex: 1, minWidth: 0, width: isMobile ? "100%" : undefined }}>
          <BuscaAmigos s={s} />
        </div>
      </div>
      <div style={isMobile ? { position: "sticky", bottom: "var(--vda-tabs, 0px)", background: "#f8fafc", borderTop: `1px solid ${BORDER}`, margin: "0 -16px -32px", padding: "12px 16px", zIndex: 5 } : { display: "flex", justifyContent: "flex-end" }}>{actions}</div>
      {invite}
    </PageShell>
  );
}
