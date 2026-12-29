"use client";
import { Search } from "lucide-react";
import { count, dateRange, travelersLabel, tripTitle } from "../../lib/roteiroTexto";
import { BORDER, BRAND_LIME_SOFT, FONT_MONO, GOLD, GOLD_BG, GREEN, GREEN_SOFT_BORDER, MUTED, TEXT } from "../../lib/tokens";
import { CardTag } from "../jogos/GameCardH";
import { Chip, EmptyBox, JogosPage } from "../jogos/siteKit";
import { StadiumPhoto } from "../site/StadiumPhoto";
import { SocialShell } from "../social/ui";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Loading } from "../ui/Loading";
import { FalhaBox } from "./AvisoTela";
import { hasConsultoria, rowToAnswers, tripStatus, useRoteiros } from "./useRoteiros";

const CSS = `
.vda-rl-grid { list-style: none; margin-top: 0; margin-bottom: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr)); gap: 24px; }
.vda-rl-card { position: relative; height: 100%; box-sizing: border-box; background: #fff; border: 1px solid ${BORDER}; border-radius: 16px; overflow: hidden; display: flex; flex-direction: column; }
.vda-rl-cover { height: 180px; }
.vda-rl-open { padding: 0; border: none; background: none; text-align: left; cursor: pointer; font: 800 20px/1.25 'Inter', sans-serif; color: ${TEXT}; overflow-wrap: anywhere; }
.vda-rl-open::after { content: ""; position: absolute; inset: 0; border-radius: 16px; }
.vda-rl-open:focus-visible { outline: none; }
.vda-rl-open:focus-visible::after { outline: 3px solid ${GREEN}; outline-offset: -3px; }
.vda-rl-foot { position: relative; z-index: 1; margin-top: auto; padding: 12px 20px; border-top: 1px solid ${BORDER}; display: flex; gap: 24px; }
.vda-rl-search { position: relative; flex: 1 1 240px; max-width: 320px; }
.vda-rl-new { display: none; }
.vda-rl-tip { display: flex; align-items: center; justify-content: space-between; gap: 16px; background: ${BRAND_LIME_SOFT}; border: 1px solid ${GREEN_SOFT_BORDER}; border-radius: 16px; padding: 24px; }
@media (max-width: 768px) { .vda-rl-grid { gap: 12px; } .vda-rl-cover { height: 150px; } .vda-rl-search { max-width: none; } .vda-rl-new { display: block; } .vda-rl-tip { padding: 16px; border-radius: 12px; } }
`;

const FILTERS = [["all", "Todos"], ["Ativo", "Ativo"], ["Concluído", "Concluído"], ["Rascunho", "Rascunho"]];

/** Os jogos do roteiro: os que a pessoa marcou, se ela montou o dela; senão, os sugeridos. */
function gamesOf(row) {
  const custom = row.selected_option === "A" ? row.plan?.custom?.games : null;
  return custom?.length ? custom : row.plan?.selected || [];
}

function RoteiroCard({ row, onOpen, onEdit, onRemove }) {
  const status = tripStatus(row);
  const games = gamesOf(row);
  const cities = new Set(games.map((g) => g.venue?.city || g.venue?.name).filter(Boolean));
  const venue = games[0]?.venue;
  const title = tripTitle(row.countries, row.date_start, row.date_end);
  const summary = !row.date_start ? "Escolha países e datas" : row.plan ? [count(games.length, "jogo", "jogos"), count(cities.size, "cidade", "cidades"), travelersLabel(row.adults, row.kids)].filter(Boolean).join(" · ") : "Abra o roteiro para ver os jogos";
  return (
    <article className="vda-rl-card">
      <StadiumPhoto className="vda-rl-cover" stadium={{ name: venue?.name || "", city: venue?.city, photo: null, lookup: !!venue?.name }} alt={venue?.name ? `Foto do estádio ${venue.name}` : ""} />
      <div style={{ padding: "16px 20px 20px", display: "flex", flexDirection: "column", gap: 6 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start", justifyContent: "space-between" }}>
          <h2 style={{ minWidth: 0 }}><button type="button" className="vda-rl-open" onClick={onOpen}>{title}</button></h2>
          <CardTag gray={status !== "Ativo"}>{status}</CardTag>
        </div>
        <p style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, lineHeight: 1.4, color: GREEN }}>{dateRange(row.date_start, row.date_end) || "Em rascunho"}</p>
        <p className="vda-jg-text">{summary}</p>
        {hasConsultoria(row) && <p style={{ alignSelf: "flex-start", background: GOLD_BG, borderRadius: 4, padding: "5px 10px", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, color: GOLD }}>CONSULTORIA CONTRATADA</p>}
      </div>
      <div className="vda-rl-foot">
        <button type="button" className="vda-jg-link" aria-label={`Editar ${title}`} onClick={onEdit}>Editar</button>
        <button type="button" className="vda-jg-link red" style={{ marginLeft: "auto" }} aria-label={`Excluir ${title}`} onClick={onRemove}>Excluir</button>
      </div>
    </article>
  );
}

/** Meus roteiros no site: cartões com a foto do primeiro estádio, as datas e o resumo da viagem. */
export function RoteirosSite({ onNavigate, onLogout, onOpenTrip, onEditTrip, onCreateNew }) {
  const r = useRoteiros();
  const has = r.trips?.length > 0;
  return (
    <SocialShell active="roteiros" wide onNavigate={onNavigate} onLogout={onLogout}>
      <JogosPage>
        <style>{CSS}</style>
        <div className="vda-jg-head">
          <div>
            <h1>Meus roteiros</h1>
            <p style={{ marginTop: 6, fontSize: 16, lineHeight: 1.4, color: MUTED }}>Planeje viagens em torno dos jogos.</p>
          </div>
          <Button onClick={onCreateNew}>Novo roteiro</Button>
        </div>
        {has && <div className="vda-rl-new"><Button fullWidth onClick={onCreateNew}>Criar novo roteiro</Button></div>}
        {r.trips === null && <Loading text="Carregando seus roteiros..." compact />}
        {r.error && <FalhaBox title="Não foi possível carregar seus roteiros" error={r.error} onRetry={r.load} />}
        {has && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", justifyContent: "space-between" }}>
            <div className="vda-jg-chips" role="group" aria-label="Andamento">
              {FILTERS.map(([id, label]) => <Chip key={id} on={r.statusFilter === id} onClick={() => r.setStatusFilter(id)}>{label}</Chip>)}
            </div>
            <label className="vda-rl-search">
              <Search size={18} color={MUTED} aria-hidden="true" style={{ position: "absolute", left: 14, top: 15 }} />
              <input type="search" className="vda-jg-field" value={r.search} onChange={(e) => r.setSearch(e.target.value)} placeholder="Buscar por país" aria-label="Buscar roteiro por país" style={{ paddingLeft: 42 }} />
            </label>
          </div>
        )}
        {r.trips && !has && !r.error && (
          <EmptyBox title="Nenhum roteiro por aqui ainda" text="Preencha o questionário e gere seu primeiro roteiro de futebol."><span aria-hidden="true" style={{ order: -1, width: 72, height: 72, borderRadius: 999, background: BRAND_LIME_SOFT, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="stadium" size={32} color={GREEN} /></span><Button onClick={onCreateNew}>Criar novo roteiro</Button></EmptyBox>
        )}
        {has && r.filtered.length === 0 && <EmptyBox title="Nenhum roteiro encontrado" text="Troque o filtro ou busque por outro país." />}
        {r.filtered.length > 0 && (
          <ul className="vda-rl-grid">
            {r.filtered.map((row) => (
              <li key={row.id}><RoteiroCard row={row} onOpen={() => onOpenTrip(rowToAnswers(row), row.plan, row.selected_option)} onEdit={() => onEditTrip(rowToAnswers(row))} onRemove={() => r.remove(row)} /></li>
            ))}
          </ul>
        )}
        {has && (
          <div className="vda-rl-tip">
            <div>
              <h2>Roteiros ilimitados</h2>
              <p style={{ marginTop: 4, fontSize: 14, lineHeight: 1.5, color: TEXT }}>Crie quantos quiser, com outros países e outras datas.</p>
            </div>
          </div>
        )}
      </JogosPage>
    </SocialShell>
  );
}
