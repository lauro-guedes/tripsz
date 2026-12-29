"use client";
import { useEffect, useState } from "react";
import { initials } from "../../../lib/companions";
import { acceptRequest, fetchCompanionRequests, ignoreRequest } from "../../../lib/companionsClient";
import { BORDER, GREEN, TEXT } from "../../../lib/tokens";
import { isNativeApp } from "../../../lib/nativeApp";
import { Message, PrimaryBtn, text } from "../../convite/ConviteUi";
import { Button } from "../../ui/Button";
import { GameCardH } from "../GameCardH";
import { Avatar, matchLabel, matchPlace, matchTitle, mono } from "./ui";

/**
 * Avisos "Fulano te marcou em [jogo]" no topo de Meus Jogos. O jogo só entra no Passaporte se a pessoa aceitar
 * ("Adicionar ao meu Passaporte"); "Ignorar" não avisa quem marcou.
 */
export function MarcacoesPendentes({ onAccepted, onCount, emptyText }) {
  const [items, setItems] = useState([]);
  const [busy, setBusy] = useState(null);
  const [flash, setFlash] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    fetchCompanionRequests().then((r) => {
      if (alive && r.ok) setItems(r.requests || []);
      if (alive) setLoaded(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const respond = async (item, action) => {
    if (busy) return;
    setBusy(item.id);
    setFlash(null);
    const r = action === "accept" ? await acceptRequest(item.id) : await ignoreRequest(item.id);
    setBusy(null);
    if (!r.ok) return setFlash({ type: "error", text: r.message });
    setItems((l) => l.filter((x) => x.id !== item.id));
    try {
      window.dispatchEvent(new Event("tripsz:notifs")); // o sino do menu confere de novo
    } catch {
      /* sem window */
    }
    if (action === "ignore") return setFlash({ type: "info", text: "Aviso ignorado. Quem te marcou não é avisado." });
    setFlash({ type: "info", text: r.duplicate ? "Você já tinha esse jogo no seu Passaporte." : "Jogo adicionado ao seu Passaporte." });
    if (onAccepted) await onAccepted();
  };

  useEffect(() => {
    if (onCount) onCount(items.length);
  }, [items.length]);

  if (items.length === 0 && !flash) return emptyText && loaded ? <p style={text(14)}>{emptyText}</p> : null;
  if (!isNativeApp()) {
    return (
      <section aria-label="Jogos em que te marcaram" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <p style={mono(11, GREEN)}>Jogos em que te marcaram</p>
        {items.map((it) => {
          const g = it.game;
          const scored = g.home_score != null && g.away_score != null;
          const row = { ...g, kickoff: `${String(g.match_date).slice(0, 10)}T12:00:00-03:00`, venue_name: g.stadium, venue_city: g.city, league_name: g.competition };
          return (
            <div key={it.id} style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 16, padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <Avatar label={initials(it.tagger.firstName)} />
                <div><p style={text(14, TEXT, { fontWeight: 600 })}>{it.tagger.firstName} te marcou</p>{it.tagger.username && <p style={text(12)}>@{it.tagger.username}</p>}</div>
              </div>
              <GameCardH game={row} past center={scored ? `${g.home_score} × ${g.away_score}` : "×"} status={scored ? "Encerrado" : null} />
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                <Button variant="secondaryMuted" style={{ flex: "1 1 100px" }} disabled={busy === it.id} onClick={() => respond(it, "ignore")}>Ignorar</Button>
                <Button style={{ flex: "2 1 236px", padding: "14px 12px" }} disabled={busy === it.id} onClick={() => respond(it, "accept")}>{busy === it.id ? "Aguarde..." : "Adicionar ao Passaporte"}</Button>
              </div>
            </div>
          );
        })}
        <Message msg={flash} />
      </section>
    );
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <p style={mono(10)}>Jogos em que te marcaram</p>
      {items.map((it) => (
        <div key={it.id} style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 12, padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <Avatar label={initials(it.tagger.firstName)} />
            <p style={text(13, TEXT, { fontWeight: 600 })}>
              {it.tagger.firstName}
              {it.tagger.username ? ` (@${it.tagger.username})` : ""} te marcou em um jogo
            </p>
          </div>
          <div>
            {matchLabel(it.game) && <p style={mono(10)}>{matchLabel(it.game)}</p>}
            <p style={text(16, TEXT, { fontWeight: 700, marginTop: 4 })}>{matchTitle(it.game)}</p>
            {matchPlace(it.game) && <p style={text(13, undefined, { marginTop: 2 })}>{matchPlace(it.game)}</p>}
          </div>
          <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
            <div style={{ flex: "1 1 220px", maxWidth: 300 }}>
              <PrimaryBtn onClick={() => respond(it, "accept")} disabled={busy === it.id}>{busy === it.id ? "Adicionando..." : "Adicionar ao meu Passaporte"}</PrimaryBtn>
            </div>
            <p role="button" onClick={() => respond(it, "ignore")} style={text(13, undefined, { fontWeight: 700, cursor: "pointer", lineHeight: "normal" })}>Ignorar</p>
          </div>
        </div>
      ))}
      <Message msg={flash} />
    </div>
  );
}
