"use client";
import { useEffect, useRef, useState } from "react";
import { badgeText, badgeTone, badgeXp } from "../../lib/badgeTexts";
import { BRAND_DARK, BRAND_LIME, FONT_DISPLAY, FONT_MONO, GOLD_SEAL, PALETTE_GREEN } from "../../lib/tokens";
import { useStory } from "../compartilhar/useStory";
import { useBodyLock } from "../jogos/acompanhantes/ui";
import { Button } from "../ui/Button";
import { Seal } from "../ui/Seal";
import { conquistaCard } from "./Selos";

const COLORS = [BRAND_LIME, GOLD_SEAL, "#fff"];
const DOTS = Array.from({ length: 24 }, (_, i) => ({ left: (i * 37 + 5) % 100, top: (i * 53 + 7) % 78, size: 6 + (i % 3) * 3, color: COLORS[i % 3], delay: (i % 8) * 0.12 }));
const CSS = `
.vda-unlock { position: fixed; inset: 0; z-index: 1200; background: ${BRAND_DARK}; overflow-y: auto; overscroll-behavior: contain; font-family: ${FONT_DISPLAY}; outline: none; }
.vda-unlock p, .vda-unlock h2 { margin: 0; }
.vda-unlock-in { position: relative; min-height: 100%; box-sizing: border-box; max-width: 420px; margin: 0 auto; padding: calc(env(safe-area-inset-top, 0px) + 32px) 16px calc(env(safe-area-inset-bottom, 0px) + 16px); display: flex; flex-direction: column; gap: 24px; }
.vda-unlock-main { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; text-align: center; }
.vda-unlock-dot { position: fixed; border-radius: 50%; pointer-events: none; }
.vda-unlock-next { min-height: 44px; border: none; background: none; cursor: pointer; font: 600 14px ${FONT_DISPLAY}; color: #fff; }
.vda-unlock button:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
@media (prefers-reduced-motion: no-preference) {
  @keyframes vda-pop { 0% { transform: scale(.6); opacity: 0 } 60% { transform: scale(1.05); opacity: 1 } 100% { transform: scale(1) } }
  @keyframes vda-dot { 0% { transform: translateY(-24px); opacity: 0 } 100% { transform: none; opacity: 1 } }
  .vda-unlock-seal { animation: vda-pop .55s ease-out; }
  .vda-unlock-dot { animation: vda-dot .6s ease-out backwards; }
}
`;

/** Tela cheia "Conquista desbloqueada" do site. `left`: quantas ainda estão na fila, contando esta. */
export function DesbloqueadaSite({ item, left, onNext }) {
  const box = useRef(null);
  const [seen, setSeen] = useState(0);
  const story = useStory(conquistaCard(item, item.category));
  const total = seen + left;
  const xp = badgeXp(item.id);
  useBodyLock();
  useEffect(() => {
    const before = document.activeElement;
    return () => before?.focus?.({ preventScroll: true });
  }, []);
  useEffect(() => { box.current.focus(); box.current.scrollTop = 0; }, [item.id]);

  const next = () => { setSeen((n) => n + 1); onNext(); };
  const onKeyDown = (e) => {
    if (e.key === "Escape") return next();
    if (e.key !== "Tab") return undefined;
    const all = [...box.current.querySelectorAll("button:not(:disabled)")];
    const at = document.activeElement;
    if (e.shiftKey ? at === box.current || at === all[0] : at === all.at(-1)) { e.preventDefault(); (e.shiftKey ? all.at(-1) : all[0]).focus(); }
    return undefined;
  };

  return (
    <div ref={box} role="dialog" aria-modal="true" aria-label={`Conquista desbloqueada: ${item.label}`} tabIndex={-1} onKeyDown={onKeyDown} className="vda-unlock site-dark">
      <style>{CSS}</style>
      {DOTS.map((d, i) => <span key={i} aria-hidden="true" className="vda-unlock-dot" style={{ left: `${d.left}%`, top: `${d.top}%`, width: d.size, height: d.size, background: d.color, animationDelay: `${d.delay}s` }} />)}
      <div className="vda-unlock-in">
        <div key={item.id} className="vda-unlock-main">
          <p style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, lineHeight: 1.4, color: GOLD_SEAL, textTransform: "uppercase" }}>Conquista desbloqueada</p>
          <div className="vda-unlock-seal"><Seal tone={badgeTone(item.category)} icon={item.kind === "award" ? undefined : item.kind} label={item.label} size={220} /></div>
          <h2 style={{ marginTop: 8, fontWeight: 800, fontSize: 30, lineHeight: 1.2, color: "#fff", overflowWrap: "anywhere" }}>{item.label}</h2>
          <p style={{ fontSize: 15, lineHeight: 1.5, color: PALETTE_GREEN[200] }}>{badgeText(item.id)}</p>
          {xp > 0 && <p style={{ background: BRAND_LIME, color: BRAND_DARK, borderRadius: 999, padding: "5px 14px", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, lineHeight: 1.4 }}>+{xp} XP</p>}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <p role="status" style={{ minHeight: 20, textAlign: "center", fontSize: 13, lineHeight: 1.5, color: "#fff" }}>{story.note}</p>
          {story.canShare && <Button fullWidth disabled={!story.ready} onClick={story.share}>Compartilhar nos Stories</Button>}
          <Button variant={story.canShare ? "secondaryMuted" : "primary"} fullWidth disabled={!story.ready} onClick={story.save}>Salvar imagem</Button>
          {!story.canShare && <Button variant="secondaryMuted" fullWidth onClick={story.whatsapp}>Enviar no WhatsApp</Button>}
          <button type="button" className="vda-unlock-next" onClick={next}>{left > 1 ? `Próxima conquista · ${seen + 1} de ${total}` : "Continuar"}</button>
        </div>
      </div>
    </div>
  );
}
