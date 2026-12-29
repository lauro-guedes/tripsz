"use client";
import { Camera, Download } from "lucide-react";
import { BODY, BRAND_DARK, FONT_DISPLAY, GREEN, GREEN_SOFT, MUTED } from "../../lib/tokens";
import { WhatsAppIcon } from "../conta/ShareProfileModal";
import { Button } from "../ui/Button";
import { Janela } from "../ui/Janela";
import { useStory } from "./useStory";

function Acao({ label, icon, onClick, disabled }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} style={{ width: 88, padding: 0, border: "none", background: "none", cursor: disabled ? "default" : "pointer", opacity: disabled ? 0.5 : 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, fontFamily: FONT_DISPLAY, fontSize: 13, lineHeight: 1.4, color: BODY }}>
      <span style={{ width: 56, height: 56, borderRadius: 28, background: GREEN_SOFT, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</span>
      {label}
    </button>
  );
}

/** Folha com a prévia do cartão 9:16 e o que fazer com ele. Só aparece "Stories" onde o aparelho sabe enviar imagens. */
export function CartaoSheet({ title, card, onClose }) {
  const s = useStory(card);
  return (
    <Janela sheet width={480} title={title} onClose={onClose} footer={<Button variant="secondaryMuted" fullWidth onClick={onClose}>Fechar</Button>}>
      <div aria-busy={!s.ready && !s.note} style={{ alignSelf: "center", height: "min(360px, 44dvh)", aspectRatio: "9 / 16", flexShrink: 0, borderRadius: 12, overflow: "hidden", background: BRAND_DARK }}>
        {s.url && <img src={s.url} alt={`Prévia do cartão: ${card.title}. ${card.sub || ""}`} style={{ display: "block", width: "100%", height: "100%" }} />}
      </div>
      <p role="status" style={{ minHeight: 20, margin: 0, textAlign: "center", fontFamily: FONT_DISPLAY, fontSize: 13, lineHeight: 1.5, color: MUTED }}>{s.note || (s.ready ? "" : "Gerando a imagem...")}</p>
      <div style={{ display: "flex", justifyContent: "center", gap: 12 }}>
        {s.canShare && <Acao label="Stories" icon={<Camera size={24} color={GREEN} aria-hidden="true" />} onClick={s.share} disabled={!s.ready} />}
        <Acao label="WhatsApp" icon={<WhatsAppIcon size={24} color={GREEN} />} onClick={s.whatsapp} />
        <Acao label="Salvar" icon={<Download size={24} color={GREEN} aria-hidden="true" />} onClick={s.save} disabled={!s.ready} />
      </div>
    </Janela>
  );
}
