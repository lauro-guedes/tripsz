"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { getVisited, publishPost } from "../../lib/socialClient";
import { useMyId } from "./useMyId";

export const dmy = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(iso || "") ? String(iso).slice(0, 10).split("-").reverse().join("/") : "");

/** Nova publicação: estádios já visitados, jogo, fotos, texto, quem pode ver e publicar. */
export function useNovaPublicacao(onNavigate) {
  const userId = useMyId();
  const [visited, setVisited] = useState(null);
  const [loadError, setLoadError] = useState(null); // falha ao carregar NÃO é "sem estádios": mostra o erro
  const [stadium, setStadium] = useState(null);
  const [gameId, setGameId] = useState(null);
  const [body, setBody] = useState("");
  const [photos, setPhotos] = useState([]);
  const [uploading, setUploading] = useState(false); // foto ainda subindo: espera antes de publicar
  const [visibility, setVisibility] = useState("public");
  const [choosing, setChoosing] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const publishingRef = useRef(false); // trava imediata contra toque duplo
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoadError(null);
    setVisited(null);
    const r = await getVisited();
    if (!r.ok) return setLoadError(r.message);
    setVisited(r.stadiums);
    if (r.stadiums.length) setStadium(r.stadiums[0].name);
  }, []);
  useEffect(() => { load(); }, [load]);

  const current = (visited || []).find((s) => s.name === stadium) || null;
  const canPublish = !!current && (body.trim().length > 0 || photos.length > 0) && !publishing && !uploading;
  const publish = async () => {
    if (!canPublish || publishingRef.current) return;
    publishingRef.current = true;
    setPublishing(true);
    setError(null);
    try {
      const r = await publishPost({ kind: "post", body, photos, stadium: current.name, gameId, visibility });
      if (r.ok) onNavigate("feed");
      else setError({ type: "error", text: r.message });
    } finally {
      publishingRef.current = false;
      setPublishing(false);
    }
  };

  return { userId, visited, loadError, stadium, setStadium, gameId, setGameId, body, setBody, photos, setPhotos, uploading, setUploading, visibility, setVisibility, choosing, setChoosing, publishing, error, load, current, canPublish, publish };
}
