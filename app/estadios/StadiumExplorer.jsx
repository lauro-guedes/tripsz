"use client";
import { Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { StadiumCover } from "../../components/site/StadiumCover";
import { Button } from "../../components/ui/Button";
import { searchKey } from "../../lib/searchKey";
import { BG_ALT, BODY, BORDER, FONT_DISPLAY, FONT_MONO, GREEN, MUTED, PALETTE_GREEN, TEXT } from "../../lib/tokens";

const CHIPS = [["all", "Todos"], ["br", "Brasil"], ["eu", "Europa"], ["sa", "América do Sul"]];
const FIRST = 12; // cartões à mostra ao abrir (e a cada busca ou filtro)
const MORE = 24; // quantos cada "Ver mais" acrescenta
const CSS = `
.vda-st-tools { display: flex; gap: 12px; align-items: center; margin: 20px 0 32px; }
.vda-st-search { flex: 1; min-width: 0; }
.vda-st-chips { display: flex; gap: 12px; }
.vda-st-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; }
.vda-st-grid a:hover { border-color: ${GREEN} !important; }
.vda-st-search:focus-within { border-color: ${GREEN} !important; outline: 2px solid ${GREEN}; }
@media (max-width: 1100px) { .vda-st-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .vda-st-tools { flex-direction: column; align-items: stretch; } .vda-st-search { flex: none; } }
@media (max-width: 768px) {
  .vda-st-grid { grid-template-columns: minmax(0, 1fr); gap: 20px; }
  .vda-st-tools { margin: 16px 0 24px; }
  .vda-st-chips { margin: 0 -16px; padding: 4px 16px; overflow-x: auto; scrollbar-width: none; gap: 8px; }
  .vda-st-chips::-webkit-scrollbar { display: none; }
}
`;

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

function Photo({ stadium, alt }) {
  const [url, setUrl] = useState(stadium.photo);
  const [broken, setBroken] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    if (!stadium.lookup || typeof IntersectionObserver === "undefined") return undefined;
    let alive = true;
    const job = () => (alive
      ? fetch(`/api/venues/photo?name=${encodeURIComponent(stadium.name)}&city=${encodeURIComponent(stadium.city || "")}`)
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
  }, [stadium]);
  return (
    <span ref={box} style={{ position: "relative", display: "block", aspectRatio: "16 / 9", overflow: "hidden", background: PALETTE_GREEN[900] }}>
      {url && !broken ? <img src={url} alt={alt} loading="lazy" onError={() => setBroken(true)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} /> : <StadiumCover />}
    </span>
  );
}

/** Lista de estádios com busca e filtros. Todos os links saem no HTML do servidor; filtro e "Ver mais" só escondem cartões. */
export function StadiumExplorer({ stadiums }) {
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("all");
  const [limit, setLimit] = useState(FIRST);
  const list = useRef(null);
  const indexed = useMemo(() => stadiums.map((s) => ({ ...s, key: searchKey([s.name, s.city, s.country, s.team].filter(Boolean).join(" ")) })), [stadiums]);
  const q = searchKey(query);
  const matches = (s) => (region === "all" || s.region === region || (region === "sa" && s.region === "br")) && (!q || s.key.includes(q));
  const found = indexed.filter(matches);
  const total = found.length;
  const visible = new Set(found.slice(0, limit).map((s) => s.slug));
  const showMore = () => {
    const next = found[limit]?.slug;
    setLimit(limit + MORE);
    // O foco segue para o primeiro cartão novo, para quem navega pelo teclado.
    setTimeout(() => list.current?.querySelector(`a[href="/estadios/${next}"]`)?.focus({ preventScroll: true }), 0);
  };

  return (
    <>
      <style>{CSS}</style>
      <div className="vda-st-tools">
        <label className="vda-st-search" style={{ display: "flex", gap: 10, alignItems: "center", height: 44, boxSizing: "border-box", padding: "0 14px", background: BG_ALT, border: `1px solid ${BORDER}`, borderRadius: 8, flexShrink: 0 }}>
          <Search size={18} color={MUTED} aria-hidden="true" style={{ flexShrink: 0 }} />
          <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setLimit(FIRST); }} placeholder="Buscar estádio ou time" aria-label="Buscar estádio ou time" style={{ flex: 1, minWidth: 0, border: "none", outline: "none", background: "transparent", fontFamily: FONT_DISPLAY, fontSize: 14, color: TEXT }} />
        </label>
        <div className="vda-st-chips" role="group" aria-label="Filtrar por região">
          {CHIPS.map(([id, label]) => {
            const on = region === id;
            return <button key={id} type="button" aria-pressed={on} onClick={() => { setRegion(id); setLimit(FIRST); }} style={{ flexShrink: 0, minHeight: 44, padding: "0 18px", borderRadius: 999, border: `1px solid ${on ? GREEN : BORDER}`, background: on ? GREEN : "#fff", color: on ? "#fff" : BODY, fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 14, whiteSpace: "nowrap", cursor: "pointer" }}>{label}</button>;
          })}
        </div>
      </div>
      <p role="status" style={{ fontFamily: FONT_DISPLAY, fontSize: 15, color: MUTED, margin: total ? 0 : "0 0 16px" }}>
        {total ? <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{total} estádios</span> : stadiums.length ? "Nenhum estádio com jogo marcado para essa busca." : "Os estádios aparecem aqui assim que o calendário de jogos for carregado."}
      </p>
      <ul ref={list} className="vda-st-grid">
        {indexed.map((s) => (
          <li key={s.slug} hidden={!visible.has(s.slug)}>
            <a href={`/estadios/${s.slug}`} style={{ display: "block", height: "100%", boxSizing: "border-box", background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 16, overflow: "hidden", textDecoration: "none" }}>
              <Photo stadium={s} alt={`Vista do estádio ${s.name}`} />
              <span style={{ display: "block", padding: "16px 20px 20px", fontFamily: FONT_DISPLAY }}>
                <span style={{ display: "block", fontWeight: 700, fontSize: 20, lineHeight: 1.25, color: TEXT }}>{s.name}</span>
                <span style={{ display: "block", fontSize: 14, color: MUTED, marginTop: 4 }}>{[s.city, s.country].filter(Boolean).join(" · ")}</span>
                {s.capacity && <span style={{ display: "block", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, color: GREEN, marginTop: 6 }}>CAPACIDADE {s.capacity.toLocaleString("pt-BR")}</span>}
              </span>
            </a>
          </li>
        ))}
      </ul>
      {total > limit && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, marginTop: 32 }}>
          <p style={{ fontFamily: FONT_DISPLAY, fontSize: 14, color: MUTED, margin: 0 }}>Mostrando {limit} de {total} estádios</p>
          <Button variant="outline" onClick={showMore}>Ver mais estádios</Button>
        </div>
      )}
    </>
  );
}
