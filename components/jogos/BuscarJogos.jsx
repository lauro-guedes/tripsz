"use client";
import { RADIUS_OPTIONS, cityWithoutCountry, formatLongDate, kickoffParts, maxSearchDate, todayInSaoPaulo } from "../../lib/calendarUtils";
import { teamLabel } from "../../lib/textUtils";
import { BG, BG_ALT, BODY, BORDER, FONT_BODY, FONT_DISPLAY, FONT_MONO, GOLD, GOLD_BG, GREEN, GREEN_DARK, MUTED, TEXT } from "../../lib/tokens";
import TeamBadge from "../TeamBadge";
import { GAME_CARD_STYLE, GameDateLine, GameLeagueLine, GameRemoveLink, GameTag } from "./GameCardParts";
import { OndeAssistir } from "./OndeAssistir";
import { Icon } from "../ui/Icon";
import { Loading } from "../ui/Loading";
import { useIsMobile } from "../ui/useIsMobile";
import { Calendar, Check, Info, MapPin, Plus } from "lucide-react";
import { useBuscaJogos } from "./useBuscaJogos";

/** Buscar jogos no aplicativo. No site, a tela é BuscarSite. */
export function BuscarJogos({ onNavigate, onLogout }) {
  const isMobile = useIsMobile();
  const px = isMobile ? "16px" : "80px";
  const {
    mode, switchMode, options, country, setCountry, leagueId, setLeagueId,
    teamQuery, setTeamQuery, team, setTeam, teamSuggestions, setTeamSuggestions, showTeamSuggestions, setShowTeamSuggestions,
    cityQuery, setCityQuery, city, setCity, pickCity, suggestions, showSuggestions, setShowSuggestions, cityShort,
    date, setDate, days, setDays, radius, setRadius, handleSearch, loading, error, result, searchedWith,
    browseCities, shownGames, cityFilter, setCityFilter, savedIds, addingId, handleAdd, handleRemove, lastAdded,
  } = useBuscaJogos({ onLogout });

  const labelStyle = { fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, color: MUTED, textTransform: "uppercase", margin: 0 };
  const fieldStyle = { background: BG, border: `1px solid ${BORDER}`, borderRadius: 8, height: 48, padding: "0 14px", width: "100%", boxSizing: "border-box", fontFamily: FONT_DISPLAY, fontSize: 16, color: TEXT, outline: "none" };

  const renderGame = (g) => {
      const parts = kickoffParts(g.kickoff);
      const saved = savedIds.has(g.id);
      const noTime = g.status === "PST" || g.status === "TBD";
      const league = g.leagueCountry && g.leagueCountry !== "World" ? `${g.league} • ${g.leagueCountry}` : g.league;
      // distância (só na busca por cidade): etiqueta ao lado da data, como "JÁ PASSOU" no calendário
      const distance = mode === "cidade" ? <GameTag>{g.distanceKm == null ? "DISTÂNCIA INDISPONÍVEL" : `${g.distanceKm} KM DE ${String(cityShort).toUpperCase()}`}</GameTag> : null;
      return (
        <div key={g.id} style={{ ...GAME_CARD_STYLE, border: `${saved ? 1.5 : 1}px solid ${saved ? GREEN : BORDER}` }}>
          <GameDateLine parts={parts} time={!noTime} right={distance || (noTime ? <GameTag>HORÁRIO A DEFINIR</GameTag> : null)} />
          <GameLeagueLine>{league}</GameLeagueLine>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <TeamBadge name={g.home} url={g.homeLogo} size={26} resolve />
            <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 18, color: TEXT, margin: 0 }}>{teamLabel(g.home)} × {teamLabel(g.away)}</p>
            <TeamBadge name={g.away} url={g.awayLogo} size={26} resolve />
          </div>
          <p style={{ fontFamily: FONT_DISPLAY, fontSize: 14, color: BODY, margin: 0 }}>{[g.venue, g.city].filter(Boolean).join(" • ") || "Estádio a confirmar"}</p>
          <OndeAssistir fixtureId={g.id} kickoff={g.kickoff} home={g.home} away={g.away} />
          {g.approxLocation && <p style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, color: GOLD, margin: 0 }}>Local provável — confirme o estádio</p>}
          {saved ? (
            <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
              <div style={{ background: "#eafbf1", borderRadius: 8, padding: "10px 16px", display: "flex", gap: 8, alignItems: "center" }}>
                <Check size={16} color={GREEN_DARK} />
                <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 13, color: GREEN_DARK, margin: 0, whiteSpace: "nowrap" }}>No meu calendário</p>
              </div>
              <GameRemoveLink onClick={() => handleRemove(g)} disabled={addingId === g.id}>{addingId === g.id ? "Removendo..." : "Remover do calendário"}</GameRemoveLink>
            </div>
          ) : (
            <div onClick={() => handleAdd(g)} style={{ background: GREEN, opacity: addingId === g.id ? 0.6 : 1, borderRadius: 8, padding: "12px 18px", display: "flex", gap: 8, alignItems: "center", justifyContent: "center", cursor: addingId ? "default" : "pointer", width: isMobile ? "100%" : "fit-content", boxSizing: "border-box" }}>
              <Plus size={16} color="#fff" />
              <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 13, color: "#fff", margin: 0, whiteSpace: "nowrap" }}>{addingId === g.id ? "Adicionando..." : "Adicionar ao calendário"}</p>
            </div>
          )}
        </div>
      );
  };


  return (
    <div style={{ background: BG, width: "100%", minHeight: "100vh" }}>
      <div style={{ background: "linear-gradient(180deg, #e6f5ec 0%, #f8fafc 100%)", padding: isMobile ? `32px ${px}` : `56px ${px}`, display: "flex", flexDirection: isMobile ? "column" : "row", alignItems: isMobile ? "flex-start" : "center", justifyContent: "space-between", gap: 24 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1 }}>
          <div style={{ background: "#eafbf1", padding: "6px 12px", borderRadius: 4, width: "fit-content" }}>
            <p style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, color: GREEN_DARK, margin: 0 }}>FUTEBOL PELO CAMINHO</p>
          </div>
          <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: isMobile ? 36 : 56, lineHeight: 1.05, color: TEXT, margin: 0 }}>Buscar jogos</p>
          <p style={{ fontFamily: FONT_BODY, fontSize: isMobile ? 16 : 18, lineHeight: 1.5, color: BODY, margin: 0 }}>Escolha uma data e uma cidade. Encontre sua próxima experiência de arquibancada.</p>
        </div>
        <div onClick={() => onNavigate("calendario")} style={{ background: GREEN, borderRadius: 8, padding: "13px 20px", display: "flex", gap: 8, alignItems: "center", cursor: "pointer", flexShrink: 0 }}>
          <Calendar size={20} color="#fff" />
          <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 14, color: "#fff", margin: 0, whiteSpace: "nowrap" }}>Meu calendário</p>
        </div>
      </div>

      <div style={{ background: "#fff", borderTop: `1px solid ${BORDER}`, borderBottom: `1px solid ${BORDER}`, padding: isMobile ? `24px ${px}` : `32px ${px}`, display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", gap: 24, alignItems: "flex-end", overflowX: "auto" }}>
          {[["clube", "Clube"], ["liga", "Liga"], ["cidade", "Cidade"], ["pais", "País"]].map(([m, label]) => (
            <div key={m} onClick={() => switchMode(m)} style={{ display: "flex", flexDirection: "column", gap: 8, cursor: "pointer", flexShrink: 0 }}>
              <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 14, color: mode === m ? TEXT : MUTED, margin: 0 }}>{label}</p>
              <div style={{ background: mode === m ? GREEN : BORDER, height: 2, borderRadius: 1, width: mode === m ? 72 : 44 }} />
            </div>
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", alignItems: isMobile ? "stretch" : "flex-end", gap: isMobile ? 16 : 24, paddingBottom: isMobile ? 0 : 22 }}>
          {mode === "pais" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: isMobile ? "none" : 1, minWidth: 0 }}>
              <p style={labelStyle}>País</p>
              <select value={country} onChange={(e) => setCountry(e.target.value)} style={fieldStyle}>
                <option value="">Escolha um país</option>
                {options.countries.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          )}
          {mode === "liga" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: isMobile ? "none" : 1, minWidth: 0 }}>
              <p style={labelStyle}>Liga</p>
              <select value={leagueId} onChange={(e) => setLeagueId(e.target.value)} style={fieldStyle}>
                <option value="">Escolha uma liga</option>
                {options.leagues.map((l) => <option key={l.id} value={l.id}>{l.country && l.country !== "World" ? `${l.name} • ${l.country}` : l.name}</option>)}
              </select>
            </div>
          )}
          {mode === "clube" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: isMobile ? "none" : 1, minWidth: 0, position: "relative" }}>
              <p style={labelStyle}>Clube</p>
              <input
                value={teamQuery}
                onChange={(e) => {
                  setTeamQuery(e.target.value);
                  if (team && e.target.value !== teamLabel(team.name)) setTeam(null);
                  setShowTeamSuggestions(true);
                }}
                onFocus={() => setShowTeamSuggestions(true)}
                onBlur={() => setTimeout(() => setShowTeamSuggestions(false), 150)}
                onKeyDown={(e) => { if (e.key === "Enter") handleSearch(); }}
                placeholder="Digite um clube (ex: Flamengo)"
                style={fieldStyle}
              />
              {showTeamSuggestions && teamSuggestions.length > 0 && (
                <div style={{ position: "absolute", top: "100%", left: 0, right: 0, marginTop: 4, background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 8, boxShadow: "0px 8px 16px rgba(15,23,42,0.12)", zIndex: 30, overflow: "hidden" }}>
                  {teamSuggestions.map((t) => (
                    <div key={`${t.name}-${t.country}`} onMouseDown={() => { setTeam(t); setTeamQuery(teamLabel(t.name)); setTeamSuggestions([]); setShowTeamSuggestions(false); }} style={{ padding: "12px 14px", cursor: "pointer", borderBottom: `1px solid ${BORDER}`, display: "flex", gap: 10, alignItems: "center" }}>
                      <TeamBadge name={t.name} url={t.logo} size={22} />
                      <p style={{ fontFamily: FONT_DISPLAY, fontSize: 14, color: TEXT, margin: 0 }}>{teamLabel(t.name)}{t.country ? ` • ${t.country}` : ""}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          {mode === "cidade" && <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: isMobile ? "none" : 1, minWidth: 0, position: "relative" }}>
            <p style={labelStyle}>Cidade-base</p>
            <input
              value={cityQuery}
              onChange={(e) => {
                setCityQuery(e.target.value);
                if (city && e.target.value !== city.label) setCity(null);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
              onKeyDown={(e) => { if (e.key === "Enter") handleSearch(); }}
              placeholder="Digite uma cidade (ex: São Paulo)"
              style={fieldStyle}
            />
            {showSuggestions && suggestions.length > 0 && (
              <div style={{ position: "absolute", top: "100%", left: 0, right: 0, marginTop: 4, background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 8, boxShadow: "0px 8px 16px rgba(15,23,42,0.12)", zIndex: 30, overflow: "hidden" }}>
                {suggestions.map((s) => (
                  <div key={s.label} onMouseDown={() => pickCity(s)} style={{ padding: "12px 14px", cursor: "pointer", borderBottom: `1px solid ${BORDER}`, display: "flex", gap: 10, alignItems: "center" }}>
                    <MapPin size={14} color={MUTED} />
                    <p style={{ fontFamily: FONT_DISPLAY, fontSize: 14, color: TEXT, margin: 0 }}>{s.label}</p>
                  </div>
                ))}
              </div>
            )}
          </div>}
          <div style={{ display: "flex", flexDirection: "column", gap: 8, width: isMobile ? "100%" : 200, minWidth: 0, position: "relative" }}>
            <p style={labelStyle}>{mode === "cidade" ? "Data do jogo" : "A partir de"}</p>
            <input type="date" value={date} min={todayInSaoPaulo()} max={maxSearchDate()} onChange={(e) => setDate(e.target.value && e.target.value < todayInSaoPaulo() ? todayInSaoPaulo() : e.target.value)} style={{ ...fieldStyle, display: "block", minWidth: 0, maxWidth: "100%", WebkitAppearance: "none", appearance: "none", textAlign: "left", lineHeight: "46px" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, ...(isMobile ? {} : { position: "absolute", top: "100%", left: 0, right: 0, marginTop: 6 }) }}>
              <p style={{ fontFamily: FONT_DISPLAY, fontSize: 11, color: MUTED, margin: 0 }}>Até 6 meses à frente</p>
              {date !== todayInSaoPaulo() && (
                <p onClick={() => setDate(todayInSaoPaulo())} style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 11, color: GREEN, textDecoration: "underline", cursor: "pointer", margin: 0 }}>Usar hoje</p>
              )}
            </div>
          </div>
          {mode === "cidade" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <p style={labelStyle}>Raio de busca</p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {RADIUS_OPTIONS.map((r) => (
                  <div key={r} onClick={() => setRadius(r)} style={{ background: radius === r ? GREEN : BG_ALT, padding: "10px 16px", borderRadius: 999, cursor: "pointer" }}>
                    <p style={{ fontFamily: FONT_DISPLAY, fontWeight: radius === r ? 700 : 500, fontSize: 13, color: radius === r ? "#fff" : BODY, margin: 0, whiteSpace: "nowrap" }}>{r} km</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <p style={labelStyle}>Período</p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {[7, 15, 30, 60].map((d) => (
                  <div key={d} onClick={() => setDays(d)} style={{ background: days === d ? GREEN : BG_ALT, padding: "10px 16px", borderRadius: 999, cursor: "pointer" }}>
                    <p style={{ fontFamily: FONT_DISPLAY, fontWeight: days === d ? 700 : 500, fontSize: 13, color: days === d ? "#fff" : BODY, margin: 0, whiteSpace: "nowrap" }}>{d} dias</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div onClick={loading ? undefined : handleSearch} style={{ background: GREEN, opacity: loading ? 0.6 : 1, padding: "13px 20px", borderRadius: 8, display: "flex", gap: 8, alignItems: "center", justifyContent: "center", cursor: loading ? "default" : "pointer", flexShrink: 0, height: 48, boxSizing: "border-box" }}>
            <Icon name="search" size={18} color="#fff" />
            <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 14, color: "#fff", margin: 0, whiteSpace: "nowrap" }}>{loading ? "Buscando..." : "Buscar jogos"}</p>
          </div>
        </div>
        <p style={{ fontFamily: FONT_DISPLAY, fontSize: 14, lineHeight: 1.4, color: MUTED, margin: 0 }}>
          {mode === "cidade" ? "Distâncias aproximadas em linha reta, medidas a partir da cidade escolhida. Horários de Brasília." : "Mostra os jogos das principais ligas que acompanhamos. Horários de Brasília."}
        </p>
      </div>

      <div style={{ background: BG_ALT, padding: isMobile ? `24px ${px}` : `40px ${px}`, display: "flex", flexDirection: "column", gap: 24, minHeight: 240 }}>
        {lastAdded && (
          <div style={{ background: "#eafbf1", borderRadius: 8, padding: 16, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            <div style={{ width: 22, height: 22, borderRadius: 11, background: GREEN, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Check size={13} color="#fff" />
            </div>
            <p style={{ fontFamily: FONT_DISPLAY, fontSize: 14, color: BODY, margin: 0, flex: 1, minWidth: 200 }}>{lastAdded} foi adicionado ao seu calendário.</p>
            <p onClick={() => onNavigate("calendario")} style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 14, color: GREEN_DARK, margin: 0, cursor: "pointer", whiteSpace: "nowrap" }}>Ver Meu calendário →</p>
          </div>
        )}

        {error && (
          <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, padding: "12px 16px" }}>
            <p style={{ fontFamily: FONT_DISPLAY, fontSize: 14, color: "#991b1b", margin: 0 }}>{error}</p>
          </div>
        )}

        {loading && <Loading text="Buscando jogos..." compact />}

        {!loading && !result && !error && (
          <p style={{ fontFamily: FONT_DISPLAY, fontSize: 14, color: MUTED, margin: 0 }}>{mode === "cidade" ? "Escolha a data, a cidade-base e o raio, e toque em “Buscar jogos”." : mode === "pais" ? "Escolha um país e o período, e toque em “Buscar jogos”." : mode === "liga" ? "Escolha uma liga e o período, e toque em “Buscar jogos”." : "Escolha um clube e o período, e toque em “Buscar jogos”."}</p>
        )}

        {!loading && result && searchedWith && (
          <>
            <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", alignItems: isMobile ? "flex-start" : "center", justifyContent: "space-between", gap: 8 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 24, color: TEXT, margin: 0 }}>
                  {result.browse ? shownGames.length : result.total} {(result.browse ? shownGames.length : result.total) === 1 ? "jogo encontrado" : "jogos encontrados"}
                </p>
                <p style={{ fontFamily: FONT_DISPLAY, fontSize: 14, color: MUTED, margin: 0 }}>
                  {result.browse
                    ? `${searchedWith.subject} • de ${formatLongDate(searchedWith.date)} até ${formatLongDate(result.to)}`
                    : `${formatLongDate(searchedWith.date)} • Até ${searchedWith.radius} km de ${cityWithoutCountry(searchedWith.cityLabel)}`}
                </p>
              </div>
              {!result.browse && result.total > 0 && <p style={{ fontFamily: FONT_DISPLAY, fontSize: 13, color: MUTED, margin: 0 }}>Mais perto da cidade-base</p>}
              {result.browse && shownGames.length > 0 && <p style={{ fontFamily: FONT_DISPLAY, fontSize: 13, color: MUTED, margin: 0 }}>Em ordem de data</p>}
            </div>

            <div style={{ background: GOLD_BG, borderRadius: 8, padding: "12px 16px", display: "flex", gap: 10, alignItems: "center" }}>
              <Info size={18} color={GOLD} style={{ flexShrink: 0 }} />
              <p style={{ fontFamily: FONT_DISPLAY, fontSize: 12, lineHeight: 1.5, color: BODY, margin: 0 }}>
                Datas e horários podem mudar — confira no site oficial do clube antes de ir. Salvar um jogo não reserva ingressos.
              </p>
            </div>

            {result.stale && (
              <p style={{ fontFamily: FONT_DISPLAY, fontSize: 12, color: GOLD, margin: 0 }}>Nossa fonte de dados está instável agora — esses jogos podem estar um pouco desatualizados.</p>
            )}

            {result.browse && browseCities.length > 1 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <p style={labelStyle}>Filtrar por cidade</p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {[["", "Todas"], ...browseCities.map((c) => [c, c])].map(([value, label]) => (
                    <div key={value || "todas"} onClick={() => setCityFilter(value)} style={{ background: cityFilter === value ? GREEN : "#fff", border: `1px solid ${cityFilter === value ? GREEN : BORDER}`, padding: "8px 14px", borderRadius: 999, cursor: "pointer" }}>
                      <p style={{ fontFamily: FONT_DISPLAY, fontWeight: cityFilter === value ? 700 : 500, fontSize: 13, color: cityFilter === value ? "#fff" : BODY, margin: 0, whiteSpace: "nowrap" }}>{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.browse && result.truncated && (
              <p style={{ fontFamily: FONT_DISPLAY, fontSize: 12, color: GOLD, margin: 0 }}>Mostrando os primeiros {result.games.length} de {result.total} jogos — reduza o período para ver o resto.</p>
            )}

            {(result.browse ? shownGames.length === 0 : result.total === 0 && !(result.unconfirmed || []).length) ? (
              <div style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 12, padding: 24, display: "flex", flexDirection: "column", gap: 6 }}>
                <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 16, color: TEXT, margin: 0 }}>{result.browse ? "Nenhum jogo nesse período" : "Nenhum jogo encontrado nesse raio"}</p>
                <p style={{ fontFamily: FONT_DISPLAY, fontSize: 14, color: MUTED, margin: 0 }}>{result.browse ? "Tente um período maior ou outra data de início." : "Tente aumentar o raio de busca ou escolher outra data."}</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {(result.browse ? shownGames : result.games).map(renderGame)}
              </div>
            )}

            {result.total === 0 && (result.nearby || []).length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 18, color: TEXT, margin: 0 }}>Jogos em datas próximas</p>
                  <p style={{ fontFamily: FONT_DISPLAY, fontSize: 13, color: MUTED, margin: 0 }}>
                    Nada em {formatLongDate(searchedWith.date)}, mas há jogos no mesmo raio em até 10 dias antes ou depois.
                  </p>
                </div>
                {result.nearby.map(renderGame)}
              </div>
            )}

            {(result.unconfirmed || []).length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 18, color: TEXT, margin: 0 }}>Estádio não confirmado</p>
                  <p style={{ fontFamily: FONT_DISPLAY, fontSize: 13, color: MUTED, margin: 0 }}>
                    Jogos do mesmo país ainda sem local definido — podem estar dentro ou fora do raio escolhido.
                  </p>
                </div>
                {result.unconfirmed.map(renderGame)}
              </div>
            )}

            <p style={{ fontFamily: FONT_MONO, fontSize: 11, color: MUTED, textAlign: "center", margin: 0 }}>
              TODOS OS JOGOS DESTA BUSCA • Ajuste a data ou o raio para explorar mais.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
