"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { registerCheckinGame } from "../../lib/checkinGame";
import { saveDraft } from "../../lib/companionDraft";
import { getPosition } from "../../lib/devicePosition";
import { nearbyStadiums, publishPost, setPostVisibility } from "../../lib/socialClient";

/** 70 -> "70 m"; 1500 -> "1,5 km" */
export const distanceLabel = (m) => (m < 1000 ? `${m} m` : `${(m / 1000).toFixed(1).replace(".", ",")} km`);
export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/** Check-in: localização, estádios por perto, jogo de agora e publicação. O app e o site usam a mesma lógica. */
export function useCheckin() {
  const [phase, setPhase] = useState("locating"); // locating | denied | error | ready
  const [message, setMessage] = useState("");
  const [pos, setPos] = useState(null);
  const [stadiums, setStadiums] = useState([]);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState(null);
  const [changing, setChanging] = useState(false);
  const [fixtureId, setFixtureId] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [body, setBody] = useState("");
  const [photos, setPhotos] = useState([]);
  const [visibility, setVisibility] = useState("public");
  const [publishing, setPublishing] = useState(false);
  const publishingRef = useRef(false); // trava imediata contra toque duplo
  const [error, setError] = useState(null);
  const [done, setDone] = useState(null);

  const locate = useCallback(async () => {
    setPhase("locating");
    setError(null);
    setPicked(null);
    const p = await getPosition();
    if (!p) { setMessage("Não conseguimos pegar a sua localização. Ative a localização do aparelho e tente de novo."); return setPhase("denied"); }
    setPos(p);
    const r = await nearbyStadiums(p);
    if (!r.ok) { setMessage(r.message); return setPhase("error"); }
    setStadiums(r.stadiums);
    const here = r.stadiums.filter((s) => s.atStadium);
    if (here.length === 1) setPicked(here[0].key);
    setPhase("ready");
  }, []);
  useEffect(() => { locate(); }, [locate]);

  const chosen = stadiums.find((s) => s.key === picked) || null;
  const game = chosen && chosen.games.find((g) => g.fixtureId === fixtureId) || null;
  const q = query.trim().toLowerCase();
  const shown = stadiums.filter((s) => !q || `${s.name} ${s.city || ""} ${s.games.map((g) => `${g.home} ${g.away}`).join(" ")}`.toLowerCase().includes(q));
  const choose = (s) => { setPicked(s.key); setFixtureId(null); setConfirmed(false); setChanging(false); };

  const publish = async () => {
    if (!chosen || !confirmed || publishingRef.current) return;
    publishingRef.current = true;
    setPublishing(true);
    setError(null);
    try {
      const r = await publishPost({ kind: "checkin", lat: pos.lat, lon: pos.lon, accuracy: pos.accuracy, stadiumKey: chosen.key, fixtureId, body, photos, visibility });
      if (!r.ok) return setError({ type: "error", text: r.message });
      const reg = game ? await registerCheckinGame({ game, stadium: chosen }) : null; // o jogo vai pro Passaporte
      setDone({ post: r.post, reg, game, stadium: chosen });
    } finally {
      publishingRef.current = false;
      setPublishing(false);
    }
  };

  return { phase, message, stadiums, query, setQuery, picked, changing, setChanging, fixtureId, setFixtureId, confirmed, setConfirmed, body, setBody, photos, setPhotos, visibility, setVisibility, publishing, error, done, locate, chosen, game, shown, choose, publish };
}

/** Depois do check-in: texto do resultado, compartilhar no feed e "Quem foi com você?". */
export function useCheckinDone(done, onNavigate) {
  const { reg, game } = done;
  const registered = !!(reg && reg.ok);
  const [visibility, setVisibility] = useState(done.post.visibility);
  const [sharing, setSharing] = useState(false);
  const sharingRef = useRef(false);
  const [error, setError] = useState(null);

  const share = async () => {
    if (sharingRef.current) return;
    sharingRef.current = true;
    setSharing(true);
    setError(null);
    try {
      const r = await setPostVisibility(done.post.id, "public");
      if (r.ok) setVisibility("public");
      else setError({ type: "error", text: r.message });
    } finally {
      sharingRef.current = false;
      setSharing(false);
    }
  };
  const companions = () => { saveDraft({ game: reg.game, tagged: [], rated: true }); onNavigate("acompanhantes"); };
  const note = registered
    ? "Mais uma memória no seu Football Passport."
    : game && reg && reg.reason === "limit"
      ? `O jogo não entrou no Passaporte: você atingiu o limite de ${reg.limit} jogos do plano grátis.`
      : game && reg
        ? "Não deu pra colocar o jogo no Passaporte agora. Você pode adicioná-lo depois em Adicionar jogo passado."
        : "Seu check-in está registrado.";

  return { visibility, sharing, error, share, note, registered, companions };
}
