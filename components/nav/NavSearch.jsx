"use client";
import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { stadiumIdentity } from "../../lib/stadiumAlias";
import { searchKey } from "../../lib/searchKey";
import { getStadiumCatalog, searchPeople } from "../../lib/socialClient";
import { BG_ALT, BORDER, FONT_DISPLAY, FONT_MONO, GREEN, MUTED, TEXT } from "../../lib/tokens";
import { Icon } from "../ui/Icon";
import { AvatarCircle } from "./AvatarCircle";

const line = (size, color, weight = 400) => ({ fontFamily: FONT_DISPLAY, fontSize: size, fontWeight: weight, color, margin: 0, lineHeight: 1.35, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" });

/** Busca do menu: torcedores (nome ou @) e estádios do catálogo, na mesma lista. `autoFocus`/`onClose`: a versão que abre por cima no celular. */
export function NavSearch({ onNavigate, autoFocus = false, onClose }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [found, setFound] = useState(null); // null = buscando
  const box = useRef(null);
  const input = useRef(null);
  const clean = query.trim().replace(/^@/, "");

  useEffect(() => { if (autoFocus) input.current?.focus(); }, [autoFocus]);
  useEffect(() => {
    if (clean.length < 2) return undefined;
    let alive = true;
    setFound(null);
    const t = setTimeout(async () => {
      const [people, catalog] = await Promise.all([searchPeople(clean), getStadiumCatalog()]);
      if (!alive) return;
      const needle = searchKey(clean);
      const alias = stadiumIdentity(clean).key;
      const stadiums = !needle ? [] : (catalog.ok ? catalog.stadiums : []).filter((s) => searchKey([s.name, s.city, s.team].filter(Boolean).join(" ")).includes(needle) || stadiumIdentity(s.name).key === alias);
      setFound({ people: (people.ok ? people.people : []).slice(0, 5), stadiums: stadiums.slice(0, 5), failed: !people.ok && !catalog.ok });
    }, 300);
    return () => { alive = false; clearTimeout(t); };
  }, [clean]);
  useEffect(() => {
    const away = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, []);

  const openPerson = (username) => { setOpen(false); setQuery(""); onClose?.(); onNavigate("usuario", username); };
  const heading = { ...line(11, MUTED, 700), fontFamily: FONT_MONO, textTransform: "uppercase", padding: "10px 16px 4px" };
  const showing = open && clean.length >= 2;

  return (
    <div
      ref={box}
      role="search"
      style={{ position: "relative", flex: autoFocus ? 1 : undefined, minWidth: 0 }}
      onKeyDown={(e) => { if (e.key === "Escape") { setOpen(false); onClose?.(); } }}
      onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
    >
      <label className="vda-nav-search" style={{ display: "flex", gap: 8, alignItems: "center", background: BG_ALT, borderRadius: 999, padding: "0 14px", height: autoFocus ? 44 : 36, boxSizing: "border-box" }}>
        <Search size={16} color={MUTED} aria-hidden="true" style={{ flexShrink: 0 }} />
        <input
          ref={input}
          value={query}
          onChange={(e) => { setQuery(e.target.value.slice(0, 60)); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder="Buscar torcedores e estádios"
          aria-label="Buscar torcedores e estádios"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          style={{ width: autoFocus ? "100%" : 180, minWidth: 0, border: "none", outline: "none", background: "transparent", fontFamily: FONT_DISPLAY, fontSize: 13, color: TEXT }}
        />
        {onClose && <button type="button" aria-label="Fechar busca" onClick={onClose} style={{ width: 32, height: 44, marginRight: -8, border: "none", background: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><X size={18} color={MUTED} /></button>}
      </label>
      {showing && (
        <div className="vda-nav-results" style={{ position: "absolute", top: "calc(100% + 8px)", right: 0, left: autoFocus ? 0 : undefined, width: autoFocus ? undefined : 340, maxHeight: "min(440px, 70vh)", overflowY: "auto", background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 12, boxShadow: "0 8px 16px rgba(15,23,42,0.1)", paddingBottom: 8, zIndex: 90 }}>
          <p role="status" style={{ ...line(14, MUTED), padding: found && (found.people.length || found.stadiums.length) ? 0 : "14px 16px 6px" }}>
            {!found ? "Buscando..." : found.people.length || found.stadiums.length ? "" : found.failed ? "Não foi possível buscar agora." : "Ninguém e nenhum estádio com esse nome."}
          </p>
          {found?.people.length > 0 && <p style={heading}>Torcedores</p>}
          {found?.people.map((p) => (
            <button key={p.username} type="button" className="vda-nav-item" onClick={() => openPerson(p.username)}>
              <AvatarCircle url={p.avatarUrl} name={p.displayName} size={32} />
              <span style={{ minWidth: 0 }}><span style={{ ...line(14, TEXT, 600), display: "block" }}>{p.displayName}</span><span style={{ ...line(12, MUTED), display: "block" }}>@{p.username}</span></span>
            </button>
          ))}
          {found?.stadiums.length > 0 && <p style={heading}>Estádios</p>}
          {found?.stadiums.map((s) => (
            <a key={s.slug} className="vda-nav-item" href={`/estadios/${s.slug}`}>
              <span style={{ width: 32, display: "flex", justifyContent: "center", flexShrink: 0 }}><Icon name="stadium" size={22} color={GREEN} /></span>
              <span style={{ minWidth: 0 }}><span style={{ ...line(14, TEXT, 600), display: "block" }}>{s.name}</span><span style={{ ...line(12, MUTED), display: "block" }}>{[s.city, s.country].filter(Boolean).join(" · ")}</span></span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
