"use client";
import { useEffect, useRef, useState } from "react";
import { PublicShell } from "../site/PublicShell";
import { Button } from "../ui/Button";
import { Loading } from "../ui/Loading";
import { useIsMobile } from "../ui/useIsMobile";
import { ConviteCelular } from "./ConviteCelular";
import { GameCard, InviteHero } from "./ConviteParts";
import { ConfirmEmailPanel, ExpiredPanel, InfoPanel, LoginPanel, SignupPanel } from "./ConvitePanels";
import { goTo, useConvite } from "./useConvite";

/** Página pública do convite (/convite/<código>): mostra o jogo e deixa criar a conta, entrar ou resgatar. */
export function ConvitePage({ code }) {
  const isMobile = useIsMobile();
  const { status, data, photo, session, mode, setMode, form, setForm, busy, msg, setMsg, confirmEmail, setConfirmEmail, load, finish, signup, login, google, forgot, requestNew } = useConvite(code);

  const formRef = useRef(null);
  const [formOpen, setFormOpen] = useState(false); // no celular o formulário só aparece depois do toque
  useEffect(() => {
    if (isMobile && status === "loading") document.getElementById("app-shell-loader")?.remove(); // quem costuma retirar é o menu, que aqui não aparece
  }, [isMobile, status]);
  // Leva até o formulário certo (criar conta ou entrar), já com o foco no primeiro campo.
  const openForm = (next) => {
    setMode(next);
    setMsg(null);
    setConfirmEmail(null);
    setFormOpen(true);
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      formRef.current?.querySelector("input")?.focus({ preventScroll: true });
    }, 50);
  };

  if (status !== "ready") {
    return (
      <PublicShell nav={!isMobile || status !== "loading"}>
        <div className="vda-wrap" style={{ paddingTop: 48, paddingBottom: 72 }}>
        {status === "loading" ? <Loading text="Abrindo o convite..." /> : <InfoPanel title="Não foi possível carregar o convite" text="Verifique sua conexão e tente de novo." primary={{ label: "Tentar de novo", onClick: load }} />}
        </div>
      </PublicShell>
    );
  }

  const { state, game, inviter, viewer } = data;
  const loggedIn = !!session;

  if (state === "notfound") {
    return (
      <PublicShell>
        <InviteHero title="Este link de convite não existe" subtitle="Confira se o endereço está completo ou peça um novo convite a quem enviou." />
        <div className="vda-wrap" style={{ paddingTop: 40, paddingBottom: 72 }}><div style={{ maxWidth: 520 }}>
          <InfoPanel title="Link não encontrado" text="Ele pode ter sido digitado errado ou cortado ao ser copiado." primary={{ label: "Conhecer o Vou de Arquibancada", onClick: () => goTo("/") }} />
        </div></div>
      </PublicShell>
    );
  }

  const name = inviter.firstName; // link existente: o servidor sempre manda quem convidou
  let panel;
  if (viewer && viewer.isInviter) {
    panel = <InfoPanel title="Este é o seu convite" text="Envie o link para quem foi com você. Você não pode resgatar o próprio convite." primary={{ label: "Voltar aos meus jogos", onClick: () => goTo("/conta/jogos") }} />;
  } else if (state === "valid") {
    if (confirmEmail) panel = <ConfirmEmailPanel email={confirmEmail} onLogin={() => { setConfirmEmail(null); setMode("login"); }} />;
    else if (loggedIn) {
      const had = viewer && viewer.alreadyHasGame;
      panel = <InfoPanel title="Guardar esse jogo" text={had ? "Você já tinha esse jogo no seu Passaporte. Vamos conferir e manter tudo no lugar." : "Um toque e esse jogo entra no Passaporte da sua conta."} msg={msg} primary={{ label: busy ? "Guardando..." : "Guardar no meu Passaporte", onClick: () => finish(), disabled: busy }} />;
    } else if (mode === "login") panel = <LoginPanel used={false} form={form} setForm={setForm} busy={busy} msg={msg} onGoogle={google} onSubmit={() => login(false)} onForgot={forgot} onSwitchToSignup={() => { setMode("signup"); setMsg(null); }} />;
    else panel = <SignupPanel form={form} setForm={setForm} busy={busy} msg={msg} onGoogle={google} onSubmit={signup} onSwitchToLogin={() => { setMode("login"); setMsg(null); }} />;
  } else if (state === "expired") {
    panel = <ExpiredPanel inviterName={name} msg={msg} onRequest={requestNew} onSkip={() => goTo("/criar-conta")} />;
  } else if (viewer && viewer.claimedByMe) {
    panel = <InfoPanel title="Você já resgatou este convite" text="O jogo já está no seu Passaporte." primary={{ label: "Ver no meu Passaporte", onClick: () => goTo("/conta/jogos") }} />;
  } else if (loggedIn) {
    panel = <InfoPanel title="Este convite já foi resgatado" text={`Ele foi usado por outra conta. Se esse jogo também é seu, peça um novo convite a ${name}.`} primary={{ label: "Ir para meus jogos", onClick: () => goTo("/conta/jogos") }} />;
  } else {
    panel = <LoginPanel used form={form} setForm={setForm} busy={busy} msg={msg} onGoogle={google} onSubmit={() => login(true)} onForgot={forgot} />;
  }

  const canJoin = state === "valid" && !loggedIn;
  const subtitle = state === "valid" ? "Vocês viveram esse jogo juntos. Crie sua conta pelo convite e ele vira o primeiro carimbo do seu Passaporte." : "Uma lembrança compartilhada da arquibancada. Confira abaixo a situação do convite.";
  if (isMobile) {
    return (
      <PublicShell nav={false}>
        <ConviteCelular inviter={inviter} game={game} state={state} photo={photo} onSignup={canJoin ? () => openForm("signup") : undefined} onLogin={() => openForm("login")} />
        {(!canJoin || formOpen || confirmEmail) && (
          <div ref={formRef} className="vda-wrap" style={{ display: "flex", flexDirection: "column", gap: 16, paddingTop: 24, paddingBottom: 48 }}>{panel}</div>
        )}
      </PublicShell>
    );
  }
  return (
    <PublicShell onLogin={canJoin ? () => openForm("login") : undefined}>
      <InviteHero
        inviter={inviter}
        title={`${name} te convidou para colecionar estádios`}
        subtitle={subtitle}
        seal={state === "valid"}
        actions={canJoin && (
          <>
            <Button onClick={() => openForm("signup")}>Criar conta e aceitar</Button>
            <Button variant="outline" onClick={() => openForm("login")}>Já tenho conta</Button>
          </>
        )}
      />
      <div className="vda-wrap" style={{ paddingTop: 48, paddingBottom: 72 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 32, alignItems: "flex-start" }}>
          <div style={{ flex: "1 1 320px", minWidth: 0, maxWidth: 520 }}><GameCard game={game} inviterName={name} state={state} photo={photo} /></div>
          <div ref={formRef} style={{ flex: "1 1 320px", minWidth: 0, display: "flex", flexDirection: "column", gap: 16, scrollMarginTop: 24 }}>{panel}</div>
        </div>
      </div>
    </PublicShell>
  );
}
