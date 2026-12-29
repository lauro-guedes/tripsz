"use client";
import { X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { RATING_ITEMS, hasScore } from "../../lib/ratingItems";
import { getStadiumRating, saveStadiumRating } from "../../lib/socialClient";
import { BG, BODY, BORDER, FONT_DISPLAY, FONT_MONO, MUTED, TEXT } from "../../lib/tokens";
import { Message, text } from "../convite/ConviteUi";
import { useBodyLock } from "../jogos/acompanhantes/ui";
import { StadiumPhoto } from "../site/StadiumPhoto";
import { Button } from "../ui/Button";
import { Etapas } from "../ui/Janela";
import { Rating } from "../ui/Rating";
import { useIsMobile } from "../ui/useIsMobile";

// Em telas estreitas a estrela fica com 36 px de largura (44 de altura) para o nome do item caber ao lado.
const CSS = "@media (max-width: 420px) { .vda-avaliar-nota .vda-rating label { width: 36px; } }";

/**
 * "Avaliar o estádio": etapa opcional depois do check-in ou de adicionar um jogo. Tela cheia no celular, janela no computador.
 * `step`: mostra "Etapa 3 de 3" (registro de jogo no site).
 * `source`: { gameId } ou { postId }; `stadium`: { name, city }; `onClose(salvou)` ao salvar, pular ou fechar.
 */
export function AvaliarEstadio({ source, stadium, step = false, onClose }) {
  const isMobile = useIsMobile();
  const box = useRef(null);
  const busy = useRef(false);
  const [scores, setScores] = useState({});
  const [country, setCountry] = useState(null); // em português, vem do servidor
  const [had, setHad] = useState(false); // já tinha avaliado este estádio
  const [phase, setPhase] = useState("loading"); // loading | failed | ready | saving
  const [error, setError] = useState(null);
  useBodyLock();

  const { gameId, postId } = source;
  const ref = gameId ? { gameId } : { postId };
  const load = useCallback(async () => {
    setPhase("loading");
    setError(null);
    const r = await getStadiumRating(gameId ? { gameId } : { postId });
    if (!r.ok) { setError({ type: "error", text: r.message }); return setPhase("failed"); } // sem ler a nota antiga, salvar poderia apagá-la
    setScores(r.scores || {});
    setHad(!!r.scores);
    setCountry(r.country || null);
    setPhase("ready");
  }, [gameId, postId]);
  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const before = document.activeElement;
    box.current?.focus();
    return () => before?.focus?.();
  }, []);

  const onKeyDown = (e) => {
    if (e.key === "Escape") { e.stopPropagation(); if (!busy.current) onClose(false); return; }
    if (e.key !== "Tab") return;
    const all = [...box.current.querySelectorAll("button:not(:disabled), input:not(:disabled)")];
    const first = all[0];
    const last = all[all.length - 1];
    const at = document.activeElement;
    const group = (a, b) => a === b || (!!a.name && a.name === b.name); // as cinco estrelas de um item são uma parada só do Tab
    if (e.shiftKey ? at === box.current || group(at, first) : group(at, last)) { e.preventDefault(); (e.shiftKey ? last : first)?.focus(); }
  };

  const save = async () => {
    if (busy.current) return;
    busy.current = true;
    setPhase("saving");
    setError(null);
    const r = await saveStadiumRating(ref, scores);
    busy.current = false;
    if (r.ok) return onClose(true);
    setError({ type: "error", text: r.message });
    setPhase("ready");
  };

  const locked = phase !== "ready";
  const place = [stadium.city, country].filter(Boolean).join(" · ");
  const verb = isMobile ? "Toque" : "Clique";
  const saveBtn = phase === "failed"
    ? <Button onClick={load} fullWidth={isMobile}>Tentar de novo</Button>
    : <Button onClick={save} disabled={locked || (!hasScore(scores) && !had)} fullWidth={isMobile}>{phase === "saving" ? "Salvando..." : "Salvar avaliação"}</Button>;
  const skipBtn = <Button variant="secondaryMuted" onClick={() => onClose(false)} disabled={phase === "saving"} fullWidth={isMobile}>Pular</Button>;

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1100, background: isMobile ? BG : "rgba(11,61,46,0.55)", overflowY: "auto", overscrollBehavior: "contain", display: "flex", justifyContent: "center", padding: isMobile ? 0 : 24 }}>
      <div ref={box} role="dialog" aria-modal="true" aria-labelledby="avaliar-titulo" tabIndex={-1} onKeyDown={onKeyDown} style={{ outline: "none", width: "100%", maxWidth: isMobile ? "100%" : 640, margin: isMobile ? 0 : "auto", boxSizing: "border-box", background: isMobile ? BG : "#fff", borderRadius: isMobile ? 0 : 20, fontFamily: FONT_DISPLAY }}>
        <style>{CSS}</style>
        <div style={{ display: "flex", alignItems: "center", gap: 4, flexDirection: isMobile ? "row" : "row-reverse", justifyContent: isMobile ? "flex-start" : "space-between", background: "#fff", borderBottom: isMobile ? `1px solid ${BORDER}` : "none", padding: isMobile ? "calc(env(safe-area-inset-top, 0px) + 6px) 16px 6px 6px" : "24px 20px 0 32px", borderRadius: "inherit" }}>
          <button type="button" aria-label="Fechar sem avaliar" onClick={() => onClose(false)} disabled={phase === "saving"} style={{ width: 44, height: 44, background: "none", border: "none", padding: 0, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", borderRadius: 8 }}><X size={24} color={isMobile ? TEXT : MUTED} aria-hidden="true" /></button>
          <p style={text(isMobile ? 16 : 22, TEXT, { fontWeight: isMobile ? 600 : 800 })}>{isMobile ? "Avaliar estádio" : "Avaliar o estádio"}</p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: isMobile ? "16px 16px calc(env(safe-area-inset-bottom, 0px) + 24px)" : "12px 32px 32px" }}>
          {step && <Etapas at={3} label="Avaliar o estádio" />}
          <div style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 12, padding: 12, display: "flex", gap: 12, alignItems: "center" }}>
            <div style={{ width: 56, height: 56, borderRadius: 8, overflow: "hidden", flexShrink: 0 }}>
              <div style={{ width: 100, height: 56, marginLeft: -22 }}><StadiumPhoto stadium={{ name: stadium.name, city: stadium.city, photo: null, lookup: true }} alt="" iconSize={24} /></div>
            </div>
            <div style={{ minWidth: 0 }}>
              <p style={text(16, TEXT, { fontWeight: 600, overflowWrap: "anywhere" })}>{stadium.name}</p>
              {place && <p style={text(12, MUTED)}>{place}</p>}
            </div>
          </div>
          <h2 id="avaliar-titulo" style={text(isMobile ? 24 : 20, TEXT, { fontWeight: 800, lineHeight: "28px", overflowWrap: "anywhere" })}>Como foi no estádio?</h2>
          <p style={text(14, BODY, { lineHeight: "21px" })}>{had ? "Você já avaliou este estádio. Mude o que quiser ou pule." : "Dê de 0 a 5 estrelas. Você pode pular ou avaliar só alguns itens."}</p>
          <div style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 12, padding: isMobile ? "8px 6px 8px 16px" : "8px 10px 8px 20px" }}>
            {RATING_ITEMS.map(([key, name]) => (
              <div key={key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 4, minHeight: 52 }}>
                <div style={{ minWidth: 0, display: isMobile ? "block" : "flex", gap: 10, alignItems: "center" }}>
                  <p style={text(15, TEXT, { fontWeight: 600, lineHeight: 1.25 })}>{name}</p>
                  {!scores[key] && <p style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, lineHeight: 1.4, color: MUTED, textTransform: "uppercase", margin: 0 }}>Sem nota</p>}
                </div>
                <div className="vda-avaliar-nota" style={{ flexShrink: 0 }}><Rating label={name} value={scores[key] || 0} disabled={locked} onChange={(n) => setScores((s) => ({ ...s, [key]: n || null }))} /></div>
              </div>
            ))}
          </div>
          <p style={text(12, MUTED, { lineHeight: "18px" })}>{verb} numa estrela para dar a nota. {verb} na mesma de novo para limpar.</p>
          <div role="status">{phase === "loading" && <p style={text(13, MUTED)}>Carregando...</p>}</div>
          <Message msg={error} />
          <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row-reverse", justifyContent: "flex-start", gap: 12 }}>{saveBtn}{skipBtn}</div>
        </div>
      </div>
    </div>
  );
}
