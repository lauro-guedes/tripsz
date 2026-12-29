"use client";
import { X } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { BG, BORDER, FONT_DISPLAY, FONT_MONO, GREEN, MUTED, TEXT } from "../../lib/tokens";
import { SheetHandle, useBodyLock } from "../jogos/acompanhantes/ui";
import { useSheetDrag } from "../jogos/acompanhantes/useSheetDrag";
import { useIsMobile } from "./useIsMobile";
import { useKeyboardInset } from "./useKeyboardInset";

const FOCUSABLE = "button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex='0']";

/** "Etapa 2 de 3": três barras e o nome da etapa. */
export function Etapas({ at, label }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div aria-hidden="true" style={{ display: "flex", gap: 6 }}>{[1, 2, 3].map((n) => <span key={n} style={{ flex: 1, height: 6, borderRadius: 3, background: n <= at ? GREEN : BORDER }} />)}</div>
      <p style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, lineHeight: 1.4, color: GREEN, textTransform: "uppercase", margin: 0 }}>Etapa {at} de 3 · {label}</p>
    </div>
  );
}

/**
 * Janela do site: no computador fica no meio da tela; no celular ocupa a tela toda ou, com `sheet`, sobe de baixo com alça.
 * `confirm`: pergunta curta, sempre no meio da tela e sem o X (os botões respondem).
 * Prende o foco, fecha com Esc e devolve o foco a quem abriu. `footer`: os botões, sempre à vista.
 */
export function Janela({ title, right, onClose, sheet = false, confirm = false, width = confirm ? 420 : 640, footer, children }) {
  const isMobile = useIsMobile();
  const keyboard = useKeyboardInset(); // a folha sobe junto com o teclado do celular
  const id = useId();
  const box = useRef(null);
  const { dragY, dragging, dragProps } = useSheetDrag(onClose);
  useBodyLock();
  useEffect(() => {
    const before = document.activeElement;
    if (!box.current.contains(before)) box.current.focus();
    return () => before?.focus?.({ preventScroll: true });
  }, []);

  // A janela trocou de assunto (ex.: menu -> confirmação) e o botão focado sumiu: o foco volta para ela.
  useEffect(() => {
    if (!box.current.contains(document.activeElement)) box.current.focus();
  }, [title]);

  const onKeyDown = (e) => {
    if (e.key === "Escape" && !e.defaultPrevented) { e.stopPropagation(); return onClose(); }
    if (e.key !== "Tab" || !box.current) return;
    const all = [...box.current.querySelectorAll(FOCUSABLE)].filter((x) => x.offsetParent !== null && x.tabIndex >= 0);
    const at = document.activeElement;
    if (e.shiftKey ? at === box.current || at === all[0] : at === all[all.length - 1]) { e.preventDefault(); (e.shiftKey ? all[all.length - 1] : all[0])?.focus(); }
  };

  // O botão focado pode sumir ao ser usado (ex.: "Adicionar"): o teclado continua valendo na janela de cima.
  const keys = useRef(null);
  keys.current = onKeyDown;
  useEffect(() => {
    const onDoc = (e) => {
      const all = document.querySelectorAll("[role=dialog]");
      if (document.activeElement !== document.body || all[all.length - 1] !== box.current) return;
      if (e.key === "Tab") box.current.focus();
      keys.current(e);
    };
    document.addEventListener("keydown", onDoc);
    return () => document.removeEventListener("keydown", onDoc);
  }, []);

  const full = isMobile && !sheet && !confirm;
  const low = isMobile && sheet;
  const side = confirm ? 24 : isMobile ? 16 : 32;
  return (
    <div onMouseDown={sheet || confirm ? (e) => e.target === e.currentTarget && onClose() : undefined} style={{ position: "fixed", inset: 0, zIndex: 1100, background: full ? BG : "rgba(11,61,46,0.55)", overscrollBehavior: "contain", display: "flex", alignItems: low ? "flex-end" : full ? "stretch" : "center", justifyContent: "center", padding: isMobile && !confirm ? 0 : 24, paddingBottom: isMobile ? keyboard : 24, boxSizing: "border-box" }}>
      <div ref={box} role="dialog" aria-modal="true" aria-labelledby={id} tabIndex={-1} onKeyDown={onKeyDown} style={{ outline: "none", width: "100%", maxWidth: isMobile && !confirm ? "100%" : width, maxHeight: low ? (keyboard ? "calc(100% - 12px)" : "92dvh") : full ? undefined : "calc(100dvh - 48px)", boxSizing: "border-box", background: full ? BG : "#fff", borderRadius: low ? "20px 20px 0 0" : full ? 0 : 20, overflow: "hidden", display: "flex", flexDirection: "column", fontFamily: FONT_DISPLAY, transform: dragY ? `translateY(${dragY}px)` : undefined, transition: dragging ? "none" : "transform 0.2s ease" }}>
        {low && <SheetHandle onClose={onClose} dragProps={dragProps} />}
        <div style={{ display: "flex", alignItems: "center", gap: full ? 4 : 12, flexShrink: 0, flexDirection: full ? "row-reverse" : "row", justifyContent: full ? "flex-end" : undefined, background: "#fff", borderBottom: full ? `1px solid ${BORDER}` : "none", padding: full ? "calc(env(safe-area-inset-top, 0px) + 6px) 16px 6px 6px" : low ? "0 6px 0 16px" : confirm ? "24px 24px 8px" : "22px 20px 8px 32px" }}>
          <h2 id={id} style={{ fontWeight: full ? 600 : 800, fontSize: full ? 16 : low ? 20 : 22, lineHeight: 1.3, color: TEXT, margin: 0, flex: full ? undefined : 1, minWidth: 0, overflowWrap: "anywhere" }}>{title}</h2>
          {right}
          {!confirm && <button type="button" aria-label="Fechar" onClick={onClose} style={{ width: 44, height: 44, flexShrink: 0, background: "none", border: "none", padding: 0, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", borderRadius: 8 }}><X size={24} color={full ? TEXT : MUTED} aria-hidden="true" /></button>}
        </div>
        <div style={{ flex: full ? 1 : "0 1 auto", minHeight: 0, overflowY: "auto", overscrollBehavior: "contain", padding: `${full ? 16 : 8}px ${side}px 24px`, display: "flex", flexDirection: "column", gap: 16 }}>{children}</div>
        {footer && <div style={{ flexShrink: 0, background: "#fff", borderTop: `1px solid ${BORDER}`, padding: isMobile ? "12px 16px calc(env(safe-area-inset-bottom, 0px) + 12px)" : `16px ${side}px 20px`, display: "flex", flexDirection: isMobile ? "column" : "row-reverse", gap: isMobile ? 8 : 12 }}>{footer}</div>}
      </div>
    </div>
  );
}
