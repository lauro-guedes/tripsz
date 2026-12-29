"use client";
import { ChevronLeft } from "lucide-react";
import { BORDER, FONT_DISPLAY, GREEN_DARK } from "../../lib/tokens";

const CSS = `
.vda-back a { display: flex; align-items: center; gap: 8px; box-sizing: border-box; width: fit-content; min-height: 44px; padding: 12px 0; color: ${GREEN_DARK}; font: 700 14px/20px ${FONT_DISPLAY}; text-decoration: none; }
.vda-back a:focus-visible { position: relative; z-index: 21; outline: 2px solid ${GREEN_DARK}; outline-offset: 2px; }
.vda-back-in { max-width: 1440px; box-sizing: border-box; margin: 0 auto; padding: 0 100px; }
@media (max-width: 1100px) { .vda-back-in { padding: 0 40px; } }
@media (max-width: 768px) { .vda-back-in { padding: 0 16px; } }
`;

/** Barra "‹ Estádios". É um link normal; quando a pessoa veio da lista, volta para ela com o filtro e a posição de antes. */
export function VoltarEstadios() {
  const voltar = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // nova aba ou janela: segue como link
    let lista = null;
    try {
      const url = new URL(document.referrer);
      if (url.origin === window.location.origin && url.pathname === "/estadios") lista = url.href;
    } catch {
      // sem página anterior: segue para /estadios
    }
    if (!lista) return;
    e.preventDefault();
    if (window.history.length > 1) window.history.back();
    else window.location.assign(lista); // aberto em outra aba: não há histórico, mas o filtro vai junto
  };
  return (
    <nav className="vda-back" aria-label="Voltar" style={{ background: "#fff", borderBottom: `1px solid ${BORDER}` }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="vda-back-in">
        <a href="/estadios" onClick={voltar}><ChevronLeft size={20} strokeWidth={2} aria-hidden="true" style={{ marginLeft: -6 }} />Estádios</a>
      </div>
    </nav>
  );
}
