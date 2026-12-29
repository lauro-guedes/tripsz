"use client";
import { Heart, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Message, SecondaryBtn, text } from "../convite/ConviteUi";
import { saveMyProfile } from "../../lib/socialClient";
import TeamBadge from "../TeamBadge";
import { countryPt } from "../../lib/countryPt";
import { isNativeApp } from "../../lib/nativeApp";
import { teamLabel } from "../../lib/textUtils";
import { BORDER, FEEDBACK_ERROR_TEXT, FONT_DISPLAY, FONT_MONO, GREEN, GREEN_BG, GREEN_DARK, MUTED, TEXT } from "../../lib/tokens";
import { Opcao } from "./Opcao";
import { Sheet } from "./ui";

/** Escolha do Clube do coração: busca o time (API-Football), toca e pronto. Com um clube já escolhido, dá pra trocar ou remover. */
export function ClubePicker({ current, onClose, onSaved }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    if (q.trim().length < 3) { setResults([]); setSearching(false); return undefined; }
    setSearching(true);
    let alive = true;
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/teams/suggest?q=${encodeURIComponent(q.trim())}`);
        const d = await r.json();
        if (alive) setResults(d.suggestions || []);
      } catch { if (alive) setResults([]); }
      if (alive) setSearching(false);
    }, 400);
    return () => { alive = false; clearTimeout(t); };
  }, [q]);

  const save = async (club) => {
    if (busy) return;
    setBusy(true);
    setMsg(null);
    const r = await saveMyProfile({ heartClub: club });
    setBusy(false);
    if (!r.ok) return setMsg({ type: "error", text: r.message || "Não foi possível salvar agora." });
    onSaved();
  };

  if (!isNativeApp()) {
    const ready = q.trim().length >= 3;
    return (
      <Sheet title="Clube do coração" onClose={onClose}>
        <p style={text(14, MUTED, { lineHeight: 1.5 })}>O escudo do seu time aparece no perfil, ao lado da foto.</p>
        {current && (
          <div style={{ display: "flex", alignItems: "center", gap: 12, background: "#fff", border: `1px solid ${GREEN}`, borderRadius: 12, padding: "12px 16px" }}>
            <TeamBadge name={current.name} url={current.logo} size={40} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, lineHeight: 1.4, color: GREEN, margin: 0 }}>SEU CLUBE</p>
              <p style={text(16, TEXT, { fontWeight: 700 })}>{current.name}</p>
            </div>
            <button type="button" disabled={busy} onClick={() => save(null)} style={{ minHeight: 44, padding: "0 4px", border: "none", background: "none", cursor: "pointer", fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 13, color: FEEDBACK_ERROR_TEXT }}>Remover</button>
          </div>
        )}
        <div style={{ position: "relative" }}>
          <Search size={20} color={MUTED} aria-hidden="true" style={{ position: "absolute", left: 14, top: 14 }} />
          <input type="search" aria-label="Buscar clube" value={q} onChange={(e) => setQ(e.target.value.slice(0, 60))} placeholder="Buscar clube. Ex.: Palmeiras" autoComplete="off" style={{ width: "100%", height: 48, boxSizing: "border-box", border: `1px solid ${BORDER}`, borderRadius: 8, padding: "0 14px 0 44px", fontSize: 16, fontFamily: FONT_DISPLAY, color: TEXT, background: "#fff" }} />
        </div>
        <Message msg={msg} />
        <p role="status" style={text(13, MUTED)}>{!ready ? "Digite pelo menos 3 letras." : searching ? "Buscando..." : results.length === 0 ? "Nenhum clube encontrado." : `${results.length} ${results.length === 1 ? "clube encontrado" : "clubes encontrados"}`}</p>
        {ready && !searching && results.map((t) => <Opcao key={`${t.name}-${t.country}`} icon={<TeamBadge name={t.name} url={t.logo} size={36} />} title={teamLabel(t.name)} sub={countryPt(t.country)} onClick={() => save({ name: t.name, logo: t.logo })} />)}
      </Sheet>
    );
  }

  return (
    <Sheet title="Clube do coração" onClose={onClose}>
      <p style={text(13, MUTED)}>O escudo do seu time aparece no perfil, ao lado da foto.</p>
      <div style={{ background: "#eef2f6", borderRadius: 14, padding: "0 14px", display: "flex", gap: 10, alignItems: "center" }}>
        <Search size={18} color={MUTED} />
        <input aria-label="Buscar clube" value={q} onChange={(e) => setQ(e.target.value.slice(0, 60))} placeholder="Buscar clube (ex.: Palmeiras)" style={{ flex: 1, border: "none", outline: "none", background: "transparent", padding: "14px 0", fontSize: 16, fontFamily: FONT_DISPLAY }} />
      </div>
      <Message msg={msg} />
      <div style={{ display: "flex", flexDirection: "column" }}>
        {q.trim().length < 3 && <p style={text(13, MUTED)}>Digite pelo menos 3 letras.</p>}
        {searching && <p style={text(13, MUTED)}>Buscando...</p>}
        {!searching && q.trim().length >= 3 && results.length === 0 && <p style={text(13, MUTED)}>Nenhum clube encontrado.</p>}
        {results.map((t) => (
          <div key={`${t.name}-${t.country}`} role="button" aria-label={`Escolher ${t.name}`} onClick={() => save({ name: t.name, logo: t.logo })} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 4px", borderBottom: `1px solid ${BORDER}`, cursor: "pointer", opacity: busy ? 0.5 : 1 }}>
            <TeamBadge name={t.name} url={t.logo} size={34} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={text(15, TEXT, { fontWeight: 700 })}>{t.name}</p>
              {t.country && <p style={text(12, MUTED)}>{t.country}</p>}
            </div>
            <Heart size={18} color={GREEN_DARK} />
          </div>
        ))}
      </div>
      {current && (
        <div style={{ display: "flex", alignItems: "center", gap: 12, background: GREEN_BG, borderRadius: 14, padding: "10px 12px" }}>
          <TeamBadge name={current.name} url={current.logo} size={36} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={text(11, GREEN_DARK, { fontWeight: 800 })}>SEU CLUBE DO CORAÇÃO</p>
            <p style={text(15, TEXT, { fontWeight: 700 })}>{current.name}</p>
          </div>
        </div>
      )}
      {current && <SecondaryBtn onClick={() => save(null)}>Remover clube do coração</SecondaryBtn>}
    </Sheet>
  );
}
