"use client";
import { Camera, Check, Instagram, Link2, Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { countryKey } from "../../lib/countries";
import { storyPassaporte } from "../../lib/storyCards";
import { FONT_DISPLAY, GREEN, MUTED } from "../../lib/tokens";
import { WhatsAppIcon } from "../conta/ShareProfileModal";
import { Opcao } from "../social/Opcao";
import { useMyPassport } from "../social/useMyPassport";
import { Janela } from "../ui/Janela";
import { CartaoSheet } from "./CartaoSheet";

const ic = { size: 24, color: GREEN, "aria-hidden": true, style: { flexShrink: 0 } };

/** Folha "Compartilhar perfil" do site: o link do perfil e, no meu (`mine`), o cartão do Passaporte para os Stories. */
export function CompartilharPerfil({ url, text, mine = false, onClose }) {
  const { games, tier } = useMyPassport(mine);
  const [copied, setCopied] = useState(false);
  const [note, setNote] = useState("");
  const [canShare, setCanShare] = useState(false);
  const [card, setCard] = useState(null);
  const timer = useRef(null);
  useEffect(() => { setCanShare(typeof navigator.share === "function"); return () => clearTimeout(timer.current); }, []);

  const stadiums = new Set((games || []).map((g) => g.stadium).filter(Boolean)).size;
  const countries = new Set((games || []).map((g) => countryKey(g.country)).filter(Boolean)).size;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setNote("Link copiado.");
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2500);
      return true;
    } catch {
      setNote("Não foi possível copiar o link.");
      return false;
    }
  };
  const more = async () => { try { await navigator.share({ title: "Vou de Arquibancada", text, url }); } catch { /* a pessoa fechou o menu */ } };
  // O Instagram não recebe link de outro site: no celular, o menu do aparelho tem o Instagram; no computador, copia e abre as mensagens.
  const instagram = async () => {
    if (canShare) return more();
    window.open("https://www.instagram.com/direct/inbox/", "_blank", "noopener,noreferrer");
    if (await copy()) setNote("Link copiado. Cole na conversa, na bio ou no story.");
  };

  return (
    <>
      <Janela sheet width={480} title="Compartilhar perfil" onClose={onClose}>
        <p style={{ margin: 0, fontFamily: FONT_DISPLAY, fontSize: 14, lineHeight: 1.5, color: MUTED, overflowWrap: "anywhere" }}>{url.replace(/^https?:\/\//, "")}</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {mine && stadiums > 0 && <Opcao title="Stories" sub="Cartão do seu Passaporte em 9:16" icon={<Camera {...ic} />} onClick={() => setCard(storyPassaporte({ stadiums, countries, level: tier.level, name: tier.name }))} />}
          <Opcao title="WhatsApp" sub="Enviar o link numa conversa ou grupo" icon={<WhatsAppIcon size={24} color={GREEN} />} onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, "_blank", "noopener,noreferrer")} />
          <Opcao title="Instagram" sub={canShare ? "Escolha o Instagram no menu do aparelho" : "Copia o link e abre as mensagens"} icon={<Instagram {...ic} />} onClick={instagram} />
          {canShare && <Opcao title="Mais opções" sub="Mensagens, e-mail e outros apps" icon={<Share2 {...ic} />} onClick={more} />}
          <Opcao title={copied ? "Link copiado" : "Copiar link"} sub="Para colar em qualquer lugar" icon={copied ? <Check {...ic} /> : <Link2 {...ic} />} onClick={copy} />
        </div>
        <p role="status" style={{ minHeight: 20, margin: 0, fontFamily: FONT_DISPLAY, fontSize: 13, lineHeight: 1.5, color: GREEN }}>{note}</p>
      </Janela>
      {card && <CartaoSheet title="Compartilhar Passaporte" card={card} onClose={() => setCard(null)} />}
    </>
  );
}
