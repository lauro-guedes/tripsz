"use client";
import { useEffect, useState } from "react";
import { StadiumCover } from "../../../components/site/StadiumCover";

/** Foto da capa. Se o servidor ainda não tinha, busca no navegador (a Wikipedia pode demorar): a página não espera por ela. */
export function StadiumPhoto({ name, city, alt, initial }) {
  const [info, setInfo] = useState(initial);
  const [broken, setBroken] = useState(false);
  useEffect(() => {
    if (initial) return undefined;
    let alive = true;
    fetch(`/api/venues/photo?name=${encodeURIComponent(name)}&city=${encodeURIComponent(city || "")}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (alive && j?.url) setInfo(j); })
      .catch(() => {});
    return () => { alive = false; };
  }, [name, city, initial]);
  if (!info?.url || broken) return <StadiumCover size={96} />;
  const credit = { color: "#fff", fontSize: 11 };
  return (
    <>
      <img src={info.url} alt={alt} onError={() => setBroken(true)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(11,61,46,0.1) 0%, rgba(11,61,46,0.8) 55%, rgba(11,61,46,0.95) 100%)" }} />
      {info.source && <p style={{ ...credit, position: "absolute", right: 16, top: 12, zIndex: 1, margin: 0, padding: "4px 8px", borderRadius: 4, background: "rgba(11,61,46,0.8)" }}>Foto: {info.page ? <a href={info.page} rel="nofollow noopener" style={credit}>{info.source}</a> : info.source}</p>}
    </>
  );
}
