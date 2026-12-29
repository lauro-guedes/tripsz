"use client";
import { BODY, FONT_DISPLAY } from "../../lib/tokens";
import { ErrorNote } from "../jogos/siteKit";
import { Button } from "../ui/Button";
import { Janela } from "../ui/Janela";

/** Pergunta antes de uma ação sem volta (site): Cancelar e o botão vermelho. */
export function Confirmar({ title, text, action, busy, error, onConfirm, onClose }) {
  return (
    <Janela confirm title={title} onClose={onClose}>
      <p style={{ fontFamily: FONT_DISPLAY, fontSize: 14, lineHeight: 1.5, color: BODY, margin: 0 }}>{text}</p>
      <ErrorNote>{error}</ErrorNote>
      <div style={{ display: "flex", gap: 12 }}>
        <Button variant="secondaryMuted" style={{ flex: 1, padding: "14px 8px" }} onClick={onClose}>Cancelar</Button>
        <Button variant="danger" style={{ flex: 1, padding: "14px 8px" }} disabled={busy} onClick={onConfirm}>{action}</Button>
      </div>
    </Janela>
  );
}
