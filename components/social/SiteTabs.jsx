"use client";
import { BORDER, FONT_DISPLAY, GREEN, MUTED, TEXT } from "../../lib/tokens";

const CSS = `
.vda-stabs { display: flex; gap: 28px; border-bottom: 1px solid ${BORDER}; overflow-x: auto; scrollbar-width: none; }
.vda-stabs button { flex-shrink: 0; min-height: 44px; padding: 0; margin-bottom: -1px; border: none; border-bottom: 3px solid transparent; background: none; cursor: pointer; white-space: nowrap; font-family: ${FONT_DISPLAY}; font-size: 15px; font-weight: 500; color: ${MUTED}; }
.vda-stabs button[aria-selected="true"] { font-weight: 700; color: ${TEXT}; border-bottom-color: ${GREEN}; }
.vda-stabs button:focus-visible { outline-offset: -3px; }
@media (max-width: 768px) {
  .vda-stabs { gap: 0; }
  .vda-stabs button { flex: 1 0 auto; min-height: 48px; padding: 0 12px; font-size: 14px; }
  .vda-stabs button[aria-selected="true"] { color: ${GREEN}; }
}
`;

/** Abas sublinhadas do site. As setas do teclado trocam de aba. */
export function SiteTabs({ tabs, value, onChange, label }) {
  const move = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const i = (tabs.findIndex(([id]) => id === value) + step + tabs.length) % tabs.length;
    onChange(tabs[i][0]);
    e.currentTarget.children[i].focus();
  };
  return (
    <>
      <style>{CSS}</style>
      <div role="tablist" aria-label={label} className="vda-stabs" onKeyDown={move}>
        {tabs.map(([id, name]) => <button key={id} type="button" role="tab" aria-selected={id === value} tabIndex={id === value ? 0 : -1} onClick={() => onChange(id)}>{name}</button>)}
      </div>
    </>
  );
}
