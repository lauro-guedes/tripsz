"use client";
import { useEffect, useRef, useState } from "react";
import { canShareImage } from "../../lib/achievementShare";
import { drawStory, saveStory, shareStory, storyText } from "../../lib/storyCards";
import { supabaseBrowser } from "../../lib/supabase";

/** O @ de quem está logado; nulo se não der para ler. */
async function myUsername() {
  try {
    const supabase = supabaseBrowser();
    const { data } = await supabase.auth.getSession();
    const id = data?.session?.user?.id;
    if (!id) return null;
    const { data: row } = await supabase.from("profiles").select("username").eq("user_id", id).maybeSingle();
    return row?.username || null;
  } catch {
    return null;
  }
}

/**
 * O cartão 9:16 pronto para compartilhar. A imagem é gerada antes do toque, porque o menu do aparelho só abre na hora do toque.
 * { url, ready, canShare, note, share, save, whatsapp }
 */
export function useStory(card) {
  const [image, setImage] = useState(null);
  const [note, setNote] = useState("");
  const [canShare, setCanShare] = useState(false);
  const busy = useRef(false);
  const key = card ? JSON.stringify(card) : "";

  useEffect(() => { setCanShare(canShareImage()); }, []);
  useEffect(() => {
    if (!key) return undefined;
    let alive = true;
    let url = null;
    setImage(null);
    setNote("");
    myUsername().then((u) => drawStory(JSON.parse(key), u)).then((blob) => {
      if (!alive) return;
      url = URL.createObjectURL(blob);
      setImage({ blob, url });
    }).catch(() => { if (alive) setNote("Não foi possível gerar a imagem agora. Tente de novo mais tarde."); });
    return () => { alive = false; if (url) URL.revokeObjectURL(url); };
  }, [key]);

  const save = () => {
    if (!image) return;
    saveStory(image.blob, card);
    setNote("Imagem salva. Agora é só postar nos Stories.");
  };
  const share = async () => {
    if (!image || busy.current) return;
    busy.current = true;
    const r = await shareStory(image.blob, card);
    busy.current = false;
    if (r === "failed") save();
  };
  const whatsapp = () => window.open(`https://wa.me/?text=${encodeURIComponent(storyText(card))}`, "_blank", "noopener,noreferrer");
  return { url: image?.url || null, ready: !!image, canShare, note, share, save, whatsapp };
}
