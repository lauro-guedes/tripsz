"use client";
import { Check, FileUp, Lock } from "lucide-react";
import { useRef } from "react";
import { teamLabel } from "../../lib/textUtils";
import { BG, BODY, BORDER, GOLD, GOLD_BG, GREEN, GREEN_SOFT, MUTED, TEXT } from "../../lib/tokens";
import TeamBadge from "../TeamBadge";
import { Button } from "../ui/Button";
import { ComboBusca } from "./ComboBusca";
import { CardTag } from "./GameCardH";
import { ErrorNote } from "./siteKit";

const PERKS = ["Importe dezenas de jogos de uma vez", "Revise cada jogo antes de confirmar", "Resumo final: importados e pulados"];
const box = { background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 12, padding: 16 };

function Barra({ label, pct }) {
  return (
    <div role="status">
      <p className="vda-jg-label">{label}</p>
      <div style={{ height: 8, borderRadius: 4, background: BORDER, overflow: "hidden", marginTop: 8 }}><div style={{ width: `${pct}%`, height: "100%", background: GREEN }} /></div>
    </div>
  );
}

/** Um jogo do arquivo, para conferir e completar. */
function Linha({ row, r }) {
  const ok = row.date && row.home && row.away && row.country;
  const field = (k, label, isTeam) => (
    <label key={k} style={{ gap: 6 }}>{label}
      <ComboBusca label={label} value={row[k]} placeholder="Digite para ver sugestões" items={r.csvActiveField?.rowId === row.rowId && r.csvActiveField.field === k ? r.csvSuggestions : []}
        open={r.csvActiveField?.rowId === row.rowId && r.csvActiveField.field === k}
        setOpen={(on) => r.setCsvActiveField((a) => (on ? (a?.rowId === row.rowId && a.field === k ? a : { rowId: row.rowId, field: k }) : null))}
        onChange={(v) => { r.updateCsvRow(row.rowId, k, v); if (isTeam) r.updateCsvRow(row.rowId, `${k}Logo`, null); }}
        onPick={(s) => {
          if (isTeam) return r.pickCsvSuggestion(row.rowId, k, s.name, s.logo);
          r.updateCsvRow(row.rowId, "stadium", s.name);
          if (s.country) r.updateCsvRow(row.rowId, "country", s.country);
          if (s.city) r.updateCsvRow(row.rowId, "city", s.city);
          r.setCsvSuggestions([]);
        }}
        itemKey={(s) => `${s.name}-${s.city || s.country || ""}`} renderItem={(s) => <>{isTeam && <TeamBadge name={s.name} url={s.logo} size={20} />}{[teamLabel(s.name), s.city].filter(Boolean).join(" · ")}</>} />
    </label>
  );
  const plain = (k, label) => <label key={k}>{label}<input className="vda-jg-field" value={row[k]} onChange={(e) => r.updateCsvRow(row.rowId, k, e.target.value)} /></label>;
  return (
    <li style={{ ...box, display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <p className="vda-jg-label" style={{ color: GREEN }}>{[row.rawDate || "Sem data", row.competition].filter(Boolean).join(" · ")}</p>
        <CardTag gray={!ok || !row.include}>{!row.include ? "Pulado" : row.autoState === "pending" ? "Reconhecendo" : ok ? (row.autoState === "matched" ? "Reconhecido" : "Pronto") : "Falta dado"}</CardTag>
      </div>
      <p style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.35, color: TEXT }}>{teamLabel(row.home) || "?"} {row.homeScore ?? ""} × {row.awayScore ?? ""} {teamLabel(row.away) || "?"}</p>
      {row.include && (
        <>
          {row.needsManualSplit && row.autoState !== "pending" && <p style={{ background: GOLD_BG, borderRadius: 8, padding: 12, fontSize: 13, lineHeight: 1.5, color: GOLD }}>Não reconhecemos este jogo. Texto do arquivo: {row.combinedText}</p>}
          <div className="vda-reg-form">{field("home", "Time da casa *", true)}{field("away", "Time visitante *", true)}{field("stadium", "Estádio")}{plain("city", "Cidade")}{plain("country", "País *")}</div>
        </>
      )}
      <button type="button" className="vda-jg-link" style={{ margin: 0, alignSelf: "flex-start" }} onClick={() => r.updateCsvRow(row.rowId, "include", !row.include)}>{row.include ? "Pular este jogo" : "Incluir este jogo"}</button>
    </li>
  );
}

/** Importar jogos de um arquivo CSV (assinantes): escolher o arquivo, conferir de 10 em 10 e ver o resumo. */
export function ImportarJogos({ r, onNavigate, onDone }) {
  const file = useRef(null);
  if (!r.access.isPaid) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, textAlign: "center", padding: "8px 0" }}>
        <span style={{ width: 72, height: 72, borderRadius: 36, background: GREEN_SOFT, display: "flex", alignItems: "center", justifyContent: "center" }}><Lock size={32} color={GREEN} aria-hidden="true" /></span>
        <h3 style={{ fontSize: 24 }}>Importação em massa é só para assinantes</h3>
        <p className="vda-jg-text">Traga seu histórico de outro app em um arquivo CSV e complete o Passaporte de Estádios de uma vez. No plano grátis, você registra até {r.access.gamesLimit} jogos, um por um.</p>
        <ul style={{ ...box, listStyle: "none", margin: 0, width: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 12, textAlign: "left" }}>{PERKS.map((p) => <li key={p} style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 14, color: BODY }}><Check size={18} color={GREEN} aria-hidden="true" />{p}</li>)}</ul>
        <Button fullWidth onClick={() => onNavigate("assinatura")}>Ver planos</Button>
        <button type="button" className="vda-jg-link" style={{ margin: 0 }} onClick={r.downloadCsvTemplate}>Baixar modelo de CSV</button>
      </div>
    );
  }
  const total = r.csvRows.length;
  const from = r.csvBatchIndex * r.CSV_BATCH_SIZE;
  const to = Math.min(from + r.CSV_BATCH_SIZE, total);
  if (r.csvResult) {
    return (
      <>
        <h3>Resumo final</h3>
        <div style={{ display: "flex", gap: 12 }}>
          {[["Importados", r.csvResult.successCount, "Já estão no seu Passaporte"], ["Pulados", r.csvResult.skippedCount, "Marcados para pular ou com dado faltando"]].map(([label, n, sub]) => <div key={label} style={{ ...box, flex: 1 }}><p className="vda-jg-label">{label}</p><p style={{ fontSize: 32, fontWeight: 800, color: TEXT }}>{n}</p><p className="vda-jg-text">{sub}</p></div>)}
        </div>
        <Button fullWidth onClick={onDone}>Ver meus jogos</Button>
      </>
    );
  }
  return (
    <>
      {total === 0 && (
        <>
          <p className="vda-jg-text">Exporte seus jogos de outro app como CSV e traga para cá. Quando dá, reconhecemos cada jogo sozinhos e você só confere.</p>
          <div style={{ background: BG, border: `1.5px dashed ${MUTED}`, borderRadius: 12, padding: 24, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <FileUp size={28} color={GREEN} aria-hidden="true" />
            <Button onClick={() => file.current.click()}>Escolher arquivo CSV</Button>
            {r.csvFileName && <p className="vda-jg-text">{r.csvFileName}</p>}
            <input ref={file} type="file" accept=".csv" hidden aria-label="Arquivo CSV" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) r.handleCsvFile(f); }} />
          </div>
          <button type="button" className="vda-jg-link" style={{ margin: 0 }} onClick={r.downloadCsvTemplate}>Baixar modelo de CSV</button>
        </>
      )}
      <ErrorNote>{r.csvError}</ErrorNote>
      {r.csvResolving && <Barra label={`Reconhecendo seus jogos: ${r.csvResolving.done} de ${r.csvResolving.total}`} pct={(r.csvResolving.done / r.csvResolving.total) * 100} />}
      {!r.csvResolving && r.csvNote && total > 0 && <p className="vda-jg-text">{r.csvNote}</p>}
      {total > 0 && (
        <>
          <Barra label={`Conferindo ${from + 1} a ${to} de ${total} jogos`} pct={(to / total) * 100} />
          <ul className="vda-jg-list" style={{ gap: 12 }}>{r.csvRows.slice(from, to).map((row) => <Linha key={row.rowId} row={row} r={r} />)}</ul>
          {to < total && <p className="vda-jg-text">Se importar agora, só entram os jogos conferidos até aqui.</p>}
          <div className="vda-jg-actions">
            {from > 0 && <Button variant="secondaryMuted" onClick={() => r.setCsvBatchIndex((i) => i - 1)}>Anteriores</Button>}
            {to < total && <Button variant="secondary" onClick={() => r.setCsvBatchIndex((i) => i + 1)}>Próximos</Button>}
            <Button disabled={r.csvImporting || !!r.csvResolving} onClick={() => r.handleCsvImport(to)}>{r.csvImporting ? "Importando..." : to < total ? `Importar os ${to} primeiros` : "Importar jogos"}</Button>
          </div>
        </>
      )}
    </>
  );
}
