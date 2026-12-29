"use client";
import { BODY, FONT_DISPLAY } from "../../lib/tokens";
import { ErrorNote } from "../jogos/siteKit";
import { Button } from "./Button";
import { Janela } from "./Janela";

/** Aviso ao sair das Configurações com alterações que ainda não foram salvas (site). */
export function UnsavedChangesModal({ saving, error, onSave, onDiscard, onStay }) {
  return (
    <Janela confirm title="Você tem alterações não salvas" onClose={onStay}>
      <p style={{ fontFamily: FONT_DISPLAY, fontSize: 14, lineHeight: 1.5, color: BODY, margin: 0 }}>Se sair agora, o que você mudou será perdido. Quer salvar antes de sair?</p>
      <ErrorNote>{error}</ErrorNote>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <Button fullWidth disabled={saving} onClick={onSave}>{saving ? "Salvando..." : "Salvar e sair"}</Button>
        <Button variant="secondaryMuted" fullWidth disabled={saving} onClick={onStay}>Continuar editando</Button>
        <button type="button" className="vda-jg-link red" disabled={saving} onClick={onDiscard} style={{ margin: 0, textAlign: "center" }}>Sair sem salvar</button>
      </div>
    </Janela>
  );
}
