"use client";
import { useEffect, useRef, useState } from "react";
import { PALETTE_GREEN } from "../../lib/tokens";
import { StadiumCover } from "./StadiumCover";

// Fotos que o servidor ainda não tinha: duas buscas por vez, para não esbarrar no limite da Wikipedia.
// Cada foto achada fica guardada no banco, e as próximas visitas já a recebem pronta.
const queue = [];
let running = 0;
function runQueue() {
  while (running < 2 && queue.length) {
    const job = queue.shift();
    running += 1;
    job().finally(() => { running -= 1; runQueue(); });
  }
}

/** Foto do estádio (ou a capa neutra). `stadium`: { name, city, photo, lookup }; `lookup` pede a busca da foto que falta. */
export function StadiumPhoto({ stadium, alt, className, iconSize }) {
  const { name, city, photo, lookup } = stadium;
  const [url, setUrl] = useState(photo);
  const [broken, setBroken] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    if (!lookup || typeof IntersectionObserver === "undefined") return undefined;
    let alive = true;
    const job = () => (alive
      ? fetch(`/api/venues/photo?name=${encodeURIComponent(name)}&city=${encodeURIComponent(city || "")}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => { if (alive && j?.url) setUrl(j.url); })
        .catch(() => {})
      : Promise.resolve());
    // Só busca quando o cartão chega perto da tela; cartões escondidos não disparam nada.
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      queue.push(job);
      runQueue();
    }, { rootMargin: "200px" });
    seen.observe(box.current);
    return () => { alive = false; seen.disconnect(); };
  }, [name, city, lookup]);
  return (
    <span ref={box} className={className} style={{ position: "relative", display: "block", aspectRatio: className ? undefined : "16 / 9", overflow: "hidden", background: PALETTE_GREEN[900] }}>
      {url && !broken ? <img src={url} alt={alt} loading="lazy" onError={() => setBroken(true)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} /> : <StadiumCover size={iconSize} />}
    </span>
  );
}
