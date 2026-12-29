import { BODY, BORDER, FONT_DISPLAY, GREEN_DARK } from "../../lib/tokens";
import { REGIOES } from "./regioes";

// O ::after aumenta a área de toque para 44 px sem mudar o tamanho desenhado.
const CSS = `
.vda-st-chips { display: flex; gap: 12px; }
.vda-st-chips a { position: relative; flex-shrink: 0; box-sizing: border-box; padding: 10px 16px; border-radius: 999px; font: 600 14px/20px ${FONT_DISPLAY}; white-space: nowrap; text-decoration: none; }
.vda-st-chips a::after { content: ""; position: absolute; inset: -4px 0; }
.vda-st-chips a:focus-visible { outline: 2px solid ${GREEN_DARK}; outline-offset: 2px; }
@media (max-width: 768px) {
  .vda-st-chips { margin: 0 -16px; padding: 4px 16px; overflow-x: auto; scrollbar-width: none; gap: 8px; }
  .vda-st-chips::-webkit-scrollbar { display: none; }
  .vda-st-chips a { padding: 8px 14px; }
}
`;

/** Filtro por região em links (?pais=), resolvido no servidor: funciona sem JavaScript e o Voltar reabre a lista filtrada. */
export function Filtros({ ativo }) {
  const chips = [[null, "Todos"], ...Object.entries(REGIOES).map(([id, r]) => [id, r.label])];
  return (
    <nav className="vda-st-chips" aria-label="Filtrar por região">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      {chips.map(([id, label]) => {
        const on = id === ativo;
        return <a key={label} href={id ? `/estadios?pais=${id}` : "/estadios"} aria-current={on ? "true" : undefined} style={{ border: `1px solid ${on ? GREEN_DARK : BORDER}`, background: on ? GREEN_DARK : "#fff", color: on ? "#fff" : BODY }}>{label}</a>;
      })}
    </nav>
  );
}
