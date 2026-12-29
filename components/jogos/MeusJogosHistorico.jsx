"use client";
import { teamLabel } from "../../lib/textUtils";
import { BG, BG_ALT, BODY, BORDER, FONT_BODY, FONT_DISPLAY, GREEN, GREEN_BG, GREEN_BUTTON, GREEN_DARK, MUTED, TEXT } from "../../lib/tokens";
import { stadiumVisits } from "../../lib/gameDetailsCore";
import TeamBadge from "../TeamBadge";
import { EditarLocal } from "./EditarLocal";
import { GAME_CARD_STYLE, GameDateLine, GameLeagueLine, GameRemoveLink, GameTag, gameParts } from "./GameCardParts";
import { PassportPaywall } from "../conta/PassportPaywall";
import { Icon } from "../ui/Icon";
import { Loading } from "../ui/Loading";
import { useIsMobile } from "../ui/useIsMobile";
import { DetalhesJogoModal } from "./acompanhantes/DetalhesJogoModal";
import { MarcacoesPendentes } from "./acompanhantes/MarcacoesPendentes";
import { PessoasLinha } from "./acompanhantes/PessoasLinha";
import { DetalhesExperienciaModal } from "./detalhes/DetalhesExperienciaModal";
import { useHistorico } from "./useHistorico";
import { MapPin, Plus } from "lucide-react";
import { useState } from "react";

/** Aba Meus Jogos do aplicativo. No site, a tela é JogosSite. */
export function MeusJogosHistorico({ onRegisterNew, onCompanions }) {
  const isMobile = useIsMobile();
  const px = isMobile ? "16px" : "80px";
  const h = useHistorico();
  const { access, games, all, people, refreshPeople, search, setSearch, seasonFilter, setSeasonFilter, seasons, seasonByKey, filtered, grouped, orderedSeasons, xpInfo, stadiums, countries } = h;
  const [detailsId, setDetailsId] = useState(null); // jogo cujo modal "Detalhes da experiência" está aberto
  const [companionsId, setCompanionsId] = useState(null); // jogo cujo modal "Detalhes do jogo" está aberto
  const detailsGame = detailsId ? all.find((g) => g.id === detailsId) || null : null;
  const companionsGame = companionsId ? all.find((g) => g.id === companionsId) || null : null;

  if (access === null) {
    return (
      <div style={{ background: BG, width: "100%", minHeight: "100vh" }}>
        <Loading />
      </div>
    );
  }
  if (!access.hasAccess) {
    return (
      <div style={{ background: BG, width: "100%" }}>
        <PassportPaywall userId={access.userId} userEmail={access.userEmail} userName={h.user.name} userAvatar={h.user.avatar} />
      </div>
    );
  }

  return (
    <div style={{ background: BG, width: "100%" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 6, padding: isMobile ? `8px ${px} 8px` : `48px ${px} 8px` }}>
        <p style={{ fontFamily: FONT_BODY, fontSize: isMobile ? 14 : 18, lineHeight: 1.5, color: BODY, margin: 0 }}>
          {all.length} {all.length === 1 ? "jogo" : "jogos"} · {stadiums.size} {stadiums.size === 1 ? "estádio" : "estádios"} · {countries.size} {countries.size === 1 ? "país" : "países"}
        </p>
      </div>

      <div style={{ background: BG_ALT, padding: isMobile ? `24px ${px}` : `80px ${px}`, display: "flex", flexDirection: "column", gap: 24 }}>
        <MarcacoesPendentes onAccepted={h.load} />
        {/* O botão de ação fica sozinho em cima. */}
        <div style={{ display: "flex", justifyContent: isMobile ? "stretch" : "flex-end" }}>
          <div role="button" onClick={onRegisterNew} style={{ background: GREEN_BUTTON, display: "flex", gap: 8, alignItems: "center", justifyContent: "center", padding: "12px 20px", borderRadius: 8, cursor: "pointer", width: isMobile ? "100%" : undefined, boxSizing: "border-box" }}>
            <Icon name="pen" size={16} color={TEXT} />
            <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 13, color: TEXT, textTransform: "uppercase", margin: 0 }}>Registrar Novo Jogo</p>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 20, color: TEXT, margin: 0 }}>Histórico de Partidas</p>
        </div>

        <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", gap: 16 }}>
          <div style={{ flex: 1, background: "#fff", border: `1px solid ${BORDER}`, display: "flex", gap: 12, alignItems: "center", padding: 12, borderRadius: 8 }}>
            <Icon name="search" size={18} color={MUTED} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por clube ou estádio..." style={{ flex: 1, border: "none", outline: "none", background: "transparent", fontFamily: FONT_DISPLAY, fontSize: 14, color: TEXT }} />
          </div>
          <select value={seasonFilter} onChange={(e) => setSeasonFilter(e.target.value)} style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 8, padding: 12, fontFamily: FONT_DISPLAY, fontWeight: 500, fontSize: 14, color: TEXT, width: isMobile ? "100%" : 240 }}>
            <option value="todas">Todas as temporadas</option>
            {seasons.map((se) => <option key={se.key} value={se.key}>Temporada {se.label}</option>)}
          </select>
        </div>

        {h.error && <p role="alert" style={{ fontFamily: FONT_DISPLAY, fontSize: 14, color: "#dc2626", margin: 0 }}>{h.error}</p>}
        {games === null && <Loading />}
        {games !== null && filtered.length === 0 && (
          <div style={{ background: "#fff", border: `1px dashed ${BORDER}`, borderRadius: 12, padding: 40, textAlign: "center" }}>
            <p style={{ fontFamily: FONT_BODY, fontSize: 14, color: BODY, margin: 0 }}>{search.trim() ? `Nenhum jogo encontrado para “${search.trim()}”. Confira o nome do clube ou do estádio.` : "Nenhum jogo encontrado. Registre os jogos que você já assistiu pra eles contarem no seu Passaporte de Estádios."}</p>
          </div>
        )}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {orderedSeasons.map((season) => (
            <div key={season} style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 12, padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 16, color: TEXT, margin: 0 }}>Temporada {seasonByKey.get(season)?.label}</p>
                <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 14, color: MUTED, margin: 0 }}>{grouped[season].length} jogo(s)</p>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {grouped[season].map((g) => {
                  return (
                    <div key={g.id} onClick={() => setDetailsId(g.id)} style={{ ...GAME_CARD_STYLE, gap: 12, cursor: "pointer" }}>
                      <GameDateLine parts={gameParts({ matchDate: g.match_date })} time={false} right={xpInfo.byId.get(g.id) ? <GameTag tone="green" big title="XP que este jogo gerou">+{xpInfo.byId.get(g.id).total} XP</GameTag> : null} />
                      <GameLeagueLine>{g.competition}</GameLeagueLine>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <TeamBadge name={g.home_team} url={g.home_logo} size={26} resolve />
                        <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 18, color: TEXT, margin: 0 }}>{teamLabel(g.home_team)} {g.home_score != null && g.away_score != null ? `${g.home_score}×${g.away_score}` : "×"} {teamLabel(g.away_team)}</p>
                        <TeamBadge name={g.away_team} url={g.away_logo} size={26} resolve />
                      </div>
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <MapPin size={16} color={BODY} style={{ flexShrink: 0 }} />
                        <p style={{ fontFamily: FONT_DISPLAY, fontSize: 14, color: BODY, margin: 0 }}>{g.stadium || g.country}</p>
                      </div>
                      {people[g.id] && <PessoasLinha info={people[g.id]} onOpen={() => setCompanionsId(g.id)} />}
                      <div onClick={(e) => e.stopPropagation()} style={{ display: "flex", gap: 12, alignItems: "center", justifyContent: "space-between", flexWrap: "nowrap" }}>
                        {onCompanions ? (
                          <div role="button" onClick={() => onCompanions(g)} style={{ border: `1px solid ${BORDER}`, borderRadius: 999, padding: "6px 12px", display: "flex", gap: 6, alignItems: "center", cursor: "pointer", background: "#fff", minWidth: 0 }}>
                            <Plus size={12} color={BODY} style={{ flexShrink: 0 }} />
                            <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 12, color: BODY, margin: 0, whiteSpace: "nowrap" }}>
                              {people[g.id] && ((people[g.id].people || []).length + (people[g.id].invites || []).length) > 0 ? "Adicionar mais companhia" : "Adicionar companhia"}
                            </p>
                          </div>
                        ) : <span />}
                        <div style={{ flexShrink: 0 }}><GameRemoveLink onClick={() => h.remove(g.id)}>Remover este jogo</GameRemoveLink></div>
                      </div>
                      {/* ação principal: botão verde contornado (os outros são links menores, de outro jeito) */}
                      <div role="button" style={{ border: `1.5px solid ${GREEN}`, borderRadius: 8, padding: "10px 16px", display: "flex", gap: 6, alignItems: "center", justifyContent: "center", cursor: "pointer", background: GREEN_BG }}>
                        <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 13, color: GREEN_DARK, margin: 0 }}>Ver detalhes da experiência</p>
                        <Icon name="chevronRight" size={14} color={GREEN_DARK} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {detailsGame && (
        <DetalhesExperienciaModal
          key={detailsGame.id}
          game={detailsGame}
          xp={xpInfo.byId.get(detailsGame.id) || null}
          totalXp={xpInfo.total}
          visits={stadiumVisits(all, detailsGame)}
          isFirstVisit={!!(xpInfo.byId.get(detailsGame.id) && xpInfo.byId.get(detailsGame.id).parts.some((p) => p.key === "stadium"))}
          onClose={() => setDetailsId(null)}
          editLocalSlot={<EditarLocal game={detailsGame} onSaved={h.patch} />}
        />
      )}

      {companionsGame && <DetalhesJogoModal key={companionsGame.id} game={companionsGame} info={people[companionsGame.id]} onClose={() => setCompanionsId(null)} onRefresh={refreshPeople} />}

    </div>
  );
}
