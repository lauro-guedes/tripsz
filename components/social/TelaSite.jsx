"use client";
import { X } from "lucide-react";
import { BORDER, GREEN, MUTED, TEXT } from "../../lib/tokens";
import { JogosPage } from "../jogos/siteKit";
import { StadiumPhoto } from "../site/StadiumPhoto";
import { SocialShell } from "./ui";

const CSS = `
.vda-jg.vda-ck { max-width: 640px; gap: 20px; }
.vda-ck-row { width: 100%; box-sizing: border-box; min-height: 72px; display: flex; gap: 12px; align-items: center; padding: 12px; background: #fff; border: 1px solid ${BORDER}; border-radius: 12px; text-align: left; font-family: inherit; }
button.vda-ck-row { cursor: pointer; }
button.vda-ck-row:disabled { cursor: default; background: transparent; }
.vda-ck-row b, .vda-ck-row small { display: block; }
.vda-ck-row b { font-size: 16px; font-weight: 600; line-height: 1.3; color: ${TEXT}; overflow-wrap: anywhere; }
.vda-ck-row small { margin-top: 2px; font-size: 13px; line-height: 1.4; color: ${MUTED}; }
.vda-ck-game { width: 100%; padding: 0; border: none; background: none; font: inherit; text-align: inherit; cursor: pointer; border-radius: 12px; }
.vda-ck-game[aria-pressed="true"] { box-shadow: 0 0 0 2px ${GREEN}; }
.vda-ck textarea.vda-jg-field { height: auto; padding: 12px 14px; line-height: 1.5; resize: vertical; }
.vda-ck .vda-jg-head > button { display: inline-flex !important; width: 44px; justify-content: center; color: ${TEXT}; }
.vda-ck [role="button"][aria-pressed] { min-height: 44px; box-sizing: border-box; display: flex; align-items: center; }
.vda-ck [aria-label="Adicionar foto"] { border: 1.5px dashed ${MUTED} !important; background: #fff !important; }
.vda-jg.vda-ck-wide { max-width: 760px; }
.vda-jg.vda-ck-full { max-width: 1120px; }
@media (max-width: 1200px) { .vda-jg.vda-ck-full { margin: 0 40px; } }
.vda-ck .vda-jg-head { align-items: center; }
.vda-ck .vda-jg-head h1 { flex: 1; min-width: 0; }
.vda-ck [aria-label^="Remover foto"] { width: 32px !important; height: 32px !important; top: -8px !important; right: -8px !important; }
@media (max-width: 700px) {
  .vda-jg.vda-ck { margin: 0; padding: 0 16px 32px; }
  .vda-jg.vda-ck > * { margin-left: 0; margin-right: 0; }
  .vda-jg.vda-ck > .vda-jg-head { margin: 0 -16px; }
}
`;

/** Foto quadrada do estádio, para linhas de lista. */
export const Thumb = ({ s }) => (
  <span style={{ width: 48, height: 48, borderRadius: 8, overflow: "hidden", flexShrink: 0 }}>
    <span style={{ display: "block", width: 86, height: 48, marginLeft: -19 }}><StadiumPhoto stadium={{ name: s.name, city: s.city, photo: null, lookup: true }} alt="" iconSize={20} /></span>
  </span>
);

/** Tela interna do site: título com X, uma coluna de 640 px (`wide`: 760; `wide="full"`: 1120). `action`: botão ao lado do título. */
export function Tela({ title, onClose, onNavigate, onLogout, active = "central", wide = false, action = null, children }) {
  return (
    <SocialShell active={active} wide onNavigate={onNavigate} onLogout={onLogout}>
      <style>{CSS}</style>
      <JogosPage className={`vda-ck${wide === "full" ? " vda-ck-full" : wide ? " vda-ck-wide" : ""}`}>
        <div className="vda-jg-head vda-jg-sub">
          <h1>{title}</h1>
          {action && <span className="vda-ck-action">{action}</span>}
          <button type="button" aria-label="Fechar" className="vda-jg-back" onClick={onClose} style={{ marginTop: 0 }}><X size={24} aria-hidden="true" /></button>
        </div>
        {children}
      </JogosPage>
    </SocialShell>
  );
}
