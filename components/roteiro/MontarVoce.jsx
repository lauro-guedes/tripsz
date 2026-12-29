"use client";
/**
 * Opção A — "Monte do seu jeito". A pessoa vê todos os jogos possíveis, dia a dia, e marca os que quer; o dia a dia
 * da viagem é montado na hora com os jogos marcados. Ao escolher, os jogos ficam salvos no plano (plan.custom.games,
 * ver handleChooseOption em TripszApp.jsx). Visual do app; no site é o ResultadoSite.
 */
import { WIZARD_COUNTRIES } from "../../lib/calendarCore";
import { BG, BODY, BORDER, FONT_BODY, FONT_DISPLAY, FONT_MONO, GOLD, GOLD_BG, GOLD_BORDER, GREEN, GREEN_BG, MUTED, TEXT } from "../../lib/tokens";
import TeamBadge from "../TeamBadge";
import { cityOf, title, useMontar, weekdayLabel } from "./useMontar";

const ACCENT = "#1E3A5F"; // azul-marinho: a identidade da opção A
function LeaguePill({ children }) {
  return <span style={{ background: "#1E3A5F", borderRadius: 4, padding: "3px 8px", display: "inline-flex", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 10, color: "#fff", whiteSpace: "nowrap" }}>{children}</span>;
}

/** Bandeira do país (imagem, porque o emoji de bandeira não aparece no Windows). Some sozinha se não carregar. */
function Flag({ label }) {
  const iso = WIZARD_COUNTRIES[label] && WIZARD_COUNTRIES[label].iso;
  if (!iso) return null;
  const code = iso === "GB" ? "gb-eng" : iso.toLowerCase();
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`https://flagcdn.com/w40/${code}.png`} alt="" width={20} height={14} onError={(e) => { e.currentTarget.style.display = "none"; }} style={{ borderRadius: 2, objectFit: "cover", flexShrink: 0 }} />;
}

function Chip({ children, active, onClick, flag, count, small }) {
  return (
    <div role="button" aria-pressed={!!active} onClick={onClick} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: small ? "5px 10px" : "7px 12px", borderRadius: 10, cursor: "pointer", background: active ? ACCENT : "#fff", border: `1px solid ${active ? ACCENT : BORDER}` }}>
      {flag ? <Flag label={flag} /> : null}
      <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: small ? 11 : 12, color: active ? "#fff" : TEXT, margin: 0, whiteSpace: "nowrap" }}>{children}</p>
      {count != null && <p style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 10, color: active ? "rgba(255,255,255,0.75)" : MUTED, margin: 0 }}>{count}</p>}
    </div>
  );
}

function FilterLabel({ children }) {
  return <p style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 10, color: MUTED, textTransform: "uppercase", margin: 0 }}>{children}</p>;
}

export function MontarVoce({ trip, suggested, saved, chosen, onConfirm, onLoadAll, isMobile }) {
  const {
    all, shown, groups, countries, country, pickCountry, allCountries, leagueList, leagueSel, showLeagues, toggleLeague, hasFav, onlyFav, setOnlyFav,
    picked, pickedGames, blocked, toggle, applySuggested, clear, confirmed, items, cities, days, back, loadingAll,
  } = useMontar({ trip, suggested, saved, chosen, onLoadAll });

  const pad = isMobile ? 16 : 24;
  return (
    <div style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 12, overflow: "hidden" }}>
      <div style={{ background: ACCENT, padding: isMobile ? "14px 16px" : "16px 24px", display: "flex", flexDirection: isMobile ? "column" : "row", alignItems: isMobile ? "flex-start" : "center", justifyContent: "space-between", gap: isMobile ? 8 : 16 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", minWidth: 0 }}>
          <div style={{ width: 28, height: 28, borderRadius: 14, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 14, color: ACCENT, margin: 0 }}>A</p>
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: isMobile ? 15 : 16, color: "#fff", margin: 0 }}>Opção A — Monte do seu jeito</p>
            <p style={{ fontFamily: FONT_MONO, fontSize: 11, color: "rgba(255,255,255,0.85)", margin: 0 }}>
              {pickedGames.length === 0 ? "Marque os jogos que quer ver" : `${days} ${days === 1 ? "dia" : "dias"} · ${pickedGames.length} ${pickedGames.length === 1 ? "jogo" : "jogos"} · ${cities.join(" + ")}`}
            </p>
          </div>
        </div>
        <span style={{ background: "rgba(255,255,255,0.18)", border: "1px solid rgba(255,255,255,0.45)", borderRadius: 999, padding: "3px 12px", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 10, color: "#fff", textTransform: "uppercase", whiteSpace: "nowrap" }}>Do seu jeito</span>
      </div>

      <div style={{ padding: pad, display: "flex", flexDirection: "column", gap: 16 }}>
        <p style={{ fontFamily: FONT_BODY, fontSize: 12, color: MUTED, margin: 0 }}>
          Toque nos jogos que quer ver. Os que não cabem com os já marcados ficam bloqueados.{loadingAll ? " Carregando todos os jogos…" : ""}
        </p>

        <div style={{ background: BG, border: `1px solid ${BORDER}`, borderRadius: 12, padding: isMobile ? 12 : 16, display: "flex", flexDirection: "column", gap: 12 }}>
          {countries.length > 1 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <FilterLabel>País</FilterLabel>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Chip active={!country} onClick={allCountries}>Todos</Chip>
                {countries.map((c) => (
                  <Chip key={c} flag={c} active={country === c} count={all.filter((g) => g.country === c).length} onClick={() => pickCountry(c)}>{c}</Chip>
                ))}
              </div>
            </div>
          )}
          {showLeagues && (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <FilterLabel>Liga{leagueSel.size > 0 ? ` · ${leagueSel.size} ${leagueSel.size === 1 ? "selecionada" : "selecionadas"}` : ""}</FilterLabel>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {leagueList.map(([name, n]) => (
                  <Chip key={name} small active={leagueSel.has(name)} count={n} onClick={() => toggleLeague(name)}>{name}</Chip>
                ))}
              </div>
            </div>
          )}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {hasFav && <Chip small active={onlyFav} onClick={() => setOnlyFav(!onlyFav)}>★ Favoritos e clássicos</Chip>}
              {suggested && <Chip small onClick={applySuggested}>Partir do sugerido</Chip>}
              {picked.size > 0 && <Chip small onClick={clear}>Limpar marcados</Chip>}
            </div>
            <p style={{ fontFamily: FONT_MONO, fontSize: 11, color: MUTED, margin: 0 }}>{shown.length} de {all.length} jogos</p>
          </div>
        </div>

        {back && (
          <div style={{ background: GOLD_BG, border: `1px solid ${GOLD_BORDER}`, borderRadius: 8, padding: "10px 14px" }}>
            <p style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, color: GOLD, margin: 0 }}>Esse roteiro volta para {back}. Dá para fazer, mas encarece e cansa; veja se não prefere agrupar por país.</p>
          </div>
        )}

        {all.length === 0 && <p style={{ fontFamily: FONT_BODY, fontSize: 14, color: MUTED, margin: 0 }}>Sem jogos possíveis para escolher neste roteiro.</p>}

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {groups.map((grp) => (
            <div key={grp.date} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <p style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, color: MUTED, margin: 0 }}>{weekdayLabel(grp.date)}</p>
              {grp.games.map((g) => {
                const on = picked.has(g.id);
                const reason = blocked(g);
                return (
                  <div key={g.id} role="checkbox" aria-checked={on} aria-disabled={!!reason} onClick={() => toggle(g)} style={{ display: "flex", gap: 12, alignItems: "center", padding: isMobile ? 12 : "12px 16px", borderRadius: 10, cursor: reason ? "not-allowed" : "pointer", opacity: reason ? 0.5 : 1, background: on ? GREEN_BG : "#fff", border: `1.5px solid ${on ? GREEN : BORDER}` }}>
                    <div style={{ width: 20, height: 20, borderRadius: 5, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: on ? GREEN : "#fff", border: `1.5px solid ${on ? GREEN : BORDER}` }}>
                      {on && <span style={{ color: "#fff", fontSize: 13, lineHeight: 1 }}>✓</span>}
                    </div>
                    <div style={{ display: "flex", flexShrink: 0 }}>
                      <TeamBadge name={g.home?.name} url={g.home?.logo} size={isMobile ? 24 : 28} resolve />
                      <div style={{ marginLeft: -6 }}>
                        <TeamBadge name={g.away?.name} url={g.away?.logo} size={isMobile ? 24 : 28} resolve />
                      </div>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 14, color: TEXT, margin: 0 }}>{title(g)}</p>
                      <p style={{ fontFamily: FONT_BODY, fontSize: 12, color: MUTED, margin: "2px 0 0" }}>
                        {[g.venue?.name, cityOf(g) !== g.venue?.name ? cityOf(g) : null, g.country].filter(Boolean).join(" · ")}
                        {g.approxLocation ? " · local provável" : ""}
                      </p>
                      {reason && <p style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 10, color: GOLD, margin: "4px 0 0" }}>{reason}</p>}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "flex-end", flexShrink: 0 }}>
                      {g.competition?.name && <LeaguePill>{g.competition.name.length > 18 ? g.competition.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 4).toUpperCase() : g.competition.name}</LeaguePill>}
                      {(g.rivalry || g.favorite) && <p style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 10, color: GOLD, margin: 0 }}>{g.rivalry || "Favorito"}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {items.length > 0 && (
          <div style={{ borderTop: `1px solid ${BORDER}`, paddingTop: 16, display: "flex", flexDirection: "column" }}>
            <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 15, color: TEXT, margin: "0 0 8px" }}>Seu roteiro, dia a dia</p>
            {items.map((it, i) => {
              const isGame = it.type === "game";
              return (
                <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "10px 0", borderBottom: i === items.length - 1 ? "none" : `1px solid ${BORDER}` }}>
                  <span style={{ minWidth: 48, textAlign: "center", borderRadius: 4, padding: "3px 6px", background: isGame ? GREEN_BG : BG, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, color: isGame ? GREEN : MUTED, flexShrink: 0 }}>{it.day}</span>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 14, color: TEXT, margin: 0 }}>{it.title}</p>
                    <p style={{ fontFamily: FONT_BODY, fontSize: 12, lineHeight: 1.4, color: MUTED, margin: "2px 0 0" }}>{it.body}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div
          onClick={confirmed || picked.size === 0 ? undefined : () => onConfirm(pickedGames)}
          style={{ background: confirmed ? "#fff" : picked.size === 0 ? BG : ACCENT, border: `1.5px solid ${confirmed ? GREEN : picked.size === 0 ? BORDER : ACCENT}`, borderRadius: 8, padding: "13px 24px", textAlign: "center", cursor: confirmed || picked.size === 0 ? "default" : "pointer" }}
        >
          <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 13, color: confirmed ? GREEN : picked.size === 0 ? MUTED : "#fff", textTransform: "uppercase", margin: 0 }}>
            {confirmed ? "✓ Opção A escolhida" : picked.size === 0 ? "Marque ao menos um jogo" : saved && saved.custom ? "Atualizar opção A" : "Escolher opção A"}
          </p>
        </div>
      </div>
    </div>
  );
}
