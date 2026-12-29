"use client";
import { useState } from "react";
import { BRAND_DARK, GREEN, GREEN_SOFT, PALETTE_GREEN } from "../../lib/tokens";
import { CardTag, GameCardH } from "../jogos/GameCardH";
import { Button } from "../ui/Button";
import { Wordmark } from "../ui/Wordmark";
import { FALLBACK_PHOTO } from "./ConviteParts";
import { text } from "./ConviteUi";

const SOFT = PALETTE_GREEN[200];
const TAGS = { valid: "Já passou", expired: "Convite expirado", used: "Convite já usado" };

const CSS = `
.vda-inv-dark a:focus-visible, .vda-inv-dark button:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
.vda-inv-dark button span { white-space: normal !important; }
`;

function QuemConvidou({ inviter }) {
  const [broken, setBroken] = useState(false);
  const circle = { width: 44, height: 44, borderRadius: 999, flexShrink: 0 };
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 10, alignSelf: "flex-start", maxWidth: "100%", boxSizing: "border-box", padding: "6px 16px 6px 6px", borderRadius: 999, background: "rgba(255,255,255,0.1)" }}>
      {inviter.avatarUrl && !broken
        ? <img src={inviter.avatarUrl} alt="" onError={() => setBroken(true)} style={{ ...circle, objectFit: "cover" }} />
        : <span aria-hidden="true" style={{ ...circle, ...text(15, GREEN, { fontWeight: 600, lineHeight: 1 }), background: GREEN_SOFT, display: "flex", alignItems: "center", justifyContent: "center" }}>{(inviter.firstName || "?").charAt(0).toUpperCase()}</span>}
      <p style={text(14, "#fff", { fontWeight: 600, lineHeight: 1.3, overflowWrap: "anywhere" })}>{inviter.firstName} te convidou</p>
    </div>
  );
}

/** Abertura do convite no celular: foto, quem convidou, o jogo, os botões e, por último, os Termos. */
export function ConviteCelular({ inviter, game, state, photo, onSignup, onLogin }) {
  const [broken, setBroken] = useState(false);
  const valid = state === "valid";
  const scored = game.home_score != null && game.away_score != null;
  const card = { ...game, kickoff: `${String(game.match_date).slice(0, 10)}T12:00:00-03:00`, venue_name: game.stadium, venue_city: game.city, league_name: game.competition };
  const link = { color: "inherit" };
  return (
    <section className="vda-inv-dark" style={{ position: "relative", background: BRAND_DARK }}>
      <style>{CSS}</style>
      <div aria-hidden="true" style={{ position: "absolute", top: 0, left: 0, right: 0, height: 200, overflow: "hidden" }}>
        <img src={broken || !photo ? FALLBACK_PHOTO : photo} alt="" onError={() => setBroken(true)} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(11,61,46,0.45), rgba(11,61,46,0.85) 70%, #0b3d2e)" }} />
      </div>
      <div style={{ position: "relative", padding: "32px 20px 40px", display: "flex", flexDirection: "column", gap: 14 }}>
        <a href="/" style={{ alignSelf: "flex-start", display: "block", marginBottom: 34 }}><Wordmark white height={59 / 1.3} /></a>
        <QuemConvidou inviter={inviter} />
        <h1 style={text(28, "#fff", { fontWeight: 700, lineHeight: 1.2 })}>{valid ? "Guarde esse jogo no seu Passaporte" : `O jogo que ${inviter.firstName} compartilhou com você`}</h1>
        <GameCardH game={card} past center={scored ? `${game.home_score} × ${game.away_score}` : "×"} status={scored ? "Encerrado" : null} tag={<CardTag gray>{TAGS[state] || TAGS.valid}</CardTag>} />
        {onSignup && (
          <>
            <p style={text(14, SOFT, { lineHeight: 1.4 })}>Crie sua conta grátis e o jogo já entra no seu Passaporte de Estádios. Sem registrar tudo de novo.</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 8 }}>
              <Button fullWidth onClick={onSignup}>Criar conta e guardar o jogo</Button>
              <Button fullWidth variant="secondaryMuted" onClick={onLogin}>Já tenho conta · Entrar</Button>
            </div>
            <p style={text(12, SOFT, { lineHeight: 1.5, textAlign: "center" })}>
              Ao criar a conta você aceita os <a href="/termos" style={link}>Termos de uso</a> e a <a href="/privacidade" style={link}>Política de privacidade</a>.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
