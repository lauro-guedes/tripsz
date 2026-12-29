"use client";
import { ChevronRight, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { REGIOES } from "../../app/estadios/regioes";
import { dayLabel, groupByStadium, mergeStadiums } from "../../lib/myStadiums";
import { searchKey } from "../../lib/searchKey";
import { getStadiumCatalog } from "../../lib/socialClient";
import { BODY, BORDER, BRAND_DARK, BRAND_LIME, FEEDBACK_ERROR_TEXT, FONT_DISPLAY, FONT_MONO, GREEN, GREEN_SOFT, GREEN_SOFT_BORDER, MUTED, TEXT } from "../../lib/tokens";
import { StadiumPhoto } from "../site/StadiumPhoto";
import TeamBadge from "../TeamBadge";
import { Button } from "../ui/Button";
import { SiteTabs } from "./SiteTabs";
import { Sheet, SocialShell } from "./ui";
import { num, useMyPassport } from "./useMyPassport";

const FIRST = 12; // cartões à mostra ao abrir (e a cada filtro)
const MORE = 24;
const CSS = `
.vda-est { max-width: 1120px; margin: 0 auto; padding: 40px 0 72px; display: flex; flex-direction: column; gap: 24px; font-family: ${FONT_DISPLAY}; }
.vda-est p, .vda-est h1 { margin: 0; }
.vda-est-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; }
.vda-est-tools { display: flex; gap: 10px; align-items: center; }
.vda-est-search { flex: 1; min-width: 0; display: flex; gap: 8px; align-items: center; height: 44px; box-sizing: border-box; padding: 0 16px; background: #fff; border: 1px solid ${BORDER}; border-radius: 8px; }
.vda-est-search:focus-within { outline: 2px solid ${GREEN}; }
.vda-est-chips { display: flex; gap: 10px; }
.vda-est-chip { min-height: 44px; padding: 0 16px; border: 1px solid ${BORDER}; border-radius: 999px; background: #fff; color: ${BODY}; font-family: inherit; font-weight: 600; font-size: 14px; white-space: nowrap; cursor: pointer; }
.vda-est-chip[aria-pressed="true"] { background: ${GREEN}; border-color: ${GREEN}; color: #fff; }
.vda-est-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px; }
.vda-est-card { display: flex; flex-direction: column; width: 100%; height: 100%; box-sizing: border-box; padding: 0; background: #fff; border: 1px solid ${BORDER}; border-radius: 16px; overflow: hidden; text-decoration: none; text-align: left; font-family: inherit; cursor: pointer; }
.vda-est-card:hover { border-color: ${GREEN}; }
.vda-est-photo { width: 100%; height: 160px; flex-shrink: 0; }
.vda-est-info { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 8px; align-items: start; padding: 14px 16px 16px; }
.vda-est-name { font-weight: 800; font-size: 17px; line-height: 1.25; color: ${TEXT}; overflow-wrap: anywhere; }
.vda-est-place { grid-column: 1; font-size: 13px; line-height: 1.35; color: ${MUTED}; }
.vda-est-tag { grid-column: 2; grid-row: 1; font-family: ${FONT_MONO}; font-weight: 700; font-size: 10px; line-height: 1.4; color: ${GREEN}; background: ${GREEN_SOFT}; border-radius: 4px; padding: 3px 8px; margin-top: 1px; }
.vda-est-go { display: none; }
.vda-est-feed { max-width: 600px; width: 100%; margin: 0 auto; }
.vda-est-feed > div { padding: 0 !important; }
@media (max-width: 1200px) { .vda-est { margin: 0 40px; } .vda-est-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } .vda-est-tools { flex-direction: column; align-items: stretch; } .vda-est-search { flex: none; } }
@media (max-width: 768px) {
  .vda-est { margin: 0; padding: 0 0 32px; gap: 16px; }
  .vda-est > * { margin-left: 16px; margin-right: 16px; }
  .vda-est-head { margin: 0; padding: 20px 16px 4px; background: #fff; }
  .vda-est-head h1 { font-size: 28px !important; }
  .vda-est-head button { display: none !important; }
  .vda-est-tabs { margin: -16px 0 0 !important; background: #fff; }
  .vda-est-chips { overflow-x: auto; scrollbar-width: none; margin: 0 -16px; padding: 3px 16px; }
  .vda-est-chip[aria-pressed="true"] { background: ${BRAND_LIME}; border-color: ${BRAND_LIME}; color: ${BRAND_DARK}; }
  .vda-est-feed { width: auto; max-width: none; margin-top: 0; margin-bottom: 0; }
  .vda-est-grid { grid-template-columns: minmax(0, 1fr); gap: 12px; }
  .vda-est-card { flex-direction: row; align-items: center; gap: 12px; padding: 12px; border-radius: 12px; }
  .vda-est-photo { width: 56px; height: 56px; border-radius: 8px; }
  .vda-est-info { flex: 1; min-width: 0; padding: 0; align-items: center; gap: 2px 8px; }
  .vda-est-name { font-size: 16px; font-weight: 600; }
  .vda-est-tag { grid-row: 1 / 3; font-size: 11px; padding: 6px 10px; border: 1px solid ${GREEN_SOFT_BORDER}; }
  .vda-est-go { display: flex; flex-shrink: 0; }
}
`;
const place = (s) => [s.city, s.country].filter(Boolean).join(" · ");
const count = (n, one, many) => `${num(n)} ${n === 1 ? one : many}`;

function CardBody({ s }) {
  return (
    <>
      <StadiumPhoto stadium={s} alt="" className="vda-est-photo" iconSize={28} />
      <span className="vda-est-info">
        <span className="vda-est-name">{s.name}</span>
        {s.games && <span className="vda-est-tag">VISITADO</span>}
        <span className="vda-est-place">{place(s)}</span>
      </span>
      <ChevronRight className="vda-est-go" size={18} color={MUTED} aria-hidden="true" />
    </>
  );
}

/** Os meus jogos em um estádio visitado e o caminho para a página dele. */
function Visitado({ s, onClose }) {
  const p = (size, color, weight = 400) => ({ fontFamily: FONT_DISPLAY, fontSize: size, fontWeight: weight, color, margin: 0, lineHeight: 1.4 });
  return (
    <Sheet title={s.name} onClose={onClose}>
      <p style={p(14, MUTED)}>{[place(s), count(s.games.length, "jogo seu", "jogos seus")].filter(Boolean).join(" · ")}</p>
      <div>
        {s.games.map((g) => (
          <div key={g.id} style={{ padding: "12px 0", borderTop: `1px solid ${BORDER}`, display: "flex", flexDirection: "column", gap: 6 }}>
            {[[g.home_team, g.home_logo, g.home_score], [g.away_team, g.away_logo, g.away_score]].map(([team, logo, score], i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <TeamBadge name={team} url={logo} size={26} resolve />
                <p style={{ ...p(14, TEXT, 600), flex: 1, minWidth: 0 }}>{team}</p>
                {score != null && <p style={p(14, TEXT, 800)}>{score}</p>}
              </div>
            ))}
            <p style={p(12, MUTED)}>{[dayLabel(g.match_date), g.competition].filter(Boolean).join(" · ")}</p>
          </div>
        ))}
      </div>
      {s.slug && <Button fullWidth variant="outline" onClick={() => window.location.assign(`/estadios/${s.slug}`)}>Ver página do estádio</Button>}
      <Button fullWidth variant="secondaryMuted" onClick={onClose}>Fechar</Button>
    </Sheet>
  );
}

/** Estádios no site: o catálogo com os visitados marcados. `hoje`: a lista de check-ins das últimas 24 horas. */
export function EstadiosSite({ onNavigate, onLogout, hoje }) {
  const { games, error: gamesError } = useMyPassport();
  const [catalog, setCatalog] = useState(null);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState("todos");
  const [region, setRegion] = useState(null);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(FIRST);
  const [open, setOpen] = useState(null);
  const grid = useRef(null);

  useEffect(() => {
    let alive = true;
    getStadiumCatalog().then((r) => { if (alive) { if (!r.ok) setError(r.message); setCatalog(r.ok ? r.stadiums : []); } });
    return () => { alive = false; };
  }, []);

  const ready = catalog && (games || gamesError);
  const all = useMemo(() => (catalog ? mergeStadiums(catalog, groupByStadium(games || [])) : []), [catalog, games]);
  const visited = all.filter((s) => s.games).length;
  const q = searchKey(query);
  const list = all.filter((s) => (tab !== "visitados" || s.games) && (!region || REGIOES[region].inclui(s.country)) && (!q || s.search.includes(q)));
  const reset = (fn) => (v) => { fn(v); setLimit(FIRST); };
  const showMore = () => {
    const at = limit;
    setLimit(limit + MORE);
    // O foco segue para o primeiro cartão novo, para quem navega pelo teclado.
    setTimeout(() => grid.current?.children[at]?.firstElementChild?.focus({ preventScroll: true }), 0);
  };
  const problem = error || (gamesError ? "Não foi possível carregar os seus jogos agora." : null);

  return (
    <SocialShell active="estadios" wide onNavigate={onNavigate} onLogout={onLogout}>
      <style>{CSS}</style>
      <div className="vda-est">
        <div className="vda-est-head">
          <div>
            <h1 style={{ fontWeight: 800, fontSize: 40, lineHeight: 1.2, letterSpacing: "-0.01em", color: TEXT }}>Estádios</h1>
            <p role="status" style={{ fontSize: 16, lineHeight: 1.4, color: MUTED, marginTop: 4 }}>{!ready ? "Carregando..." : problem ? "" : `${num(visited)} de ${num(all.length)} visitados`}</p>
          </div>
          <Button onClick={() => onNavigate("registrar-jogo")}>Registrar visita</Button>
        </div>
        <div className="vda-est-tabs"><SiteTabs label="Estádios" value={tab} onChange={reset(setTab)} tabs={[["todos", "Todos"], ["visitados", "Visitados"], ["hoje", "Na arquibancada"]]} /></div>
        {tab === "hoje" ? <div className="vda-est-feed">{hoje}</div> : (
          <>
            <div className="vda-est-tools">
              <label className="vda-est-search">
                <Search size={18} color={MUTED} aria-hidden="true" style={{ flexShrink: 0 }} />
                <input type="search" value={query} onChange={(e) => reset(setQuery)(e.target.value)} placeholder="Buscar estádio, cidade ou time" aria-label="Buscar estádio, cidade ou time" style={{ flex: 1, minWidth: 0, border: "none", outline: "none", background: "transparent", fontFamily: FONT_DISPLAY, fontSize: 14, color: TEXT }} />
              </label>
              <div className="vda-est-chips" role="group" aria-label="Filtrar por região">
                {[[null, "Todos os países"], ...Object.entries(REGIOES).map(([id, r]) => [id, r.label])].map(([id, label]) => (
                  <button key={label} type="button" className="vda-est-chip" aria-pressed={region === id} onClick={() => reset(setRegion)(id)}>{label}</button>
                ))}
              </div>
            </div>
            {problem && <p role="alert" style={{ fontSize: 14, color: FEEDBACK_ERROR_TEXT }}>{problem}</p>}
            {ready && !problem && list.length === 0 && (
              <div style={{ padding: "32px 16px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center" }}>
                <p style={{ fontWeight: 700, fontSize: 18, color: TEXT }}>{tab === "visitados" && visited === 0 ? "Você ainda não registrou nenhum jogo" : "Nenhum estádio encontrado"}</p>
                <p style={{ fontSize: 14, color: MUTED }}>{tab === "visitados" && visited === 0 ? "Registre um jogo a que você já foi e o estádio aparece aqui." : "Tente outro nome, cidade ou região."}</p>
                {tab === "visitados" && visited === 0 && <Button onClick={() => onNavigate("registrar-jogo")}>Registrar jogo</Button>}
              </div>
            )}
            {ready && (
              <ul ref={grid} className="vda-est-grid">
                {list.slice(0, limit).map((s) => (
                  <li key={s.id}>
                    {s.games
                      ? <button type="button" className="vda-est-card" onClick={() => setOpen(s)}><CardBody s={s} /></button>
                      : <a className="vda-est-card" href={`/estadios/${s.slug}`}><CardBody s={s} /></a>}
                  </li>
                ))}
              </ul>
            )}
            {ready && list.length > limit && (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                <p style={{ fontSize: 14, color: MUTED }}>Mostrando {num(limit)} de {num(list.length)} estádios</p>
                <Button variant="outline" onClick={showMore}>Ver mais estádios</Button>
              </div>
            )}
          </>
        )}
      </div>
      {open && <Visitado s={open} onClose={() => setOpen(null)} />}
    </SocialShell>
  );
}
