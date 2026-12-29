"use client";
import { supabaseBrowser } from "../../lib/supabase";
import { BG, BORDER, FONT_DISPLAY, FONT_MONO, GREEN, GREEN_DARK, MUTED, TEXT } from "../../lib/tokens";
import { isNativeApp } from "../../lib/nativeApp";
import { Button } from "../ui/Button";
import { press } from "../ui/press";
import { useEffect, useRef, useState } from "react";

/** "Editar local" de um jogo registrado (aba Estádio do modal da experiência): o link e, quando aberto, o formulário. */
export function EditarLocal({ game, onSaved }) {
  const [open, setOpen] = useState(false);
  const [editForm, setEditForm] = useState({ stadium: "", city: "", country: "", competition: "" });
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState(null);
  // Sugestões de estádio enquanto a pessoa digita no "Editar local" (a partir de 3 letras, com pausa de 0,4 s).
  const [stadiumSug, setStadiumSug] = useState({ items: [], loading: false, open: false });
  const stadiumTouched = useRef(false);
  useEffect(() => {
    const q = editForm.stadium.trim();
    if (!open || !stadiumTouched.current || q.length < 3) {
      setStadiumSug((s) => (s.items.length || s.loading ? { items: [], loading: false, open: s.open } : s));
      return;
    }
    setStadiumSug((s) => ({ ...s, loading: true }));
    let alive = true;
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/attended-games/search-stadium/suggest?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        if (alive) setStadiumSug({ items: data.suggestions || [], loading: false, open: true });
      } catch {
        if (alive) setStadiumSug({ items: [], loading: false, open: true });
      }
    }, 400);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [editForm.stadium, open]);

  const start = () => {
    setEditError(null);
    stadiumTouched.current = false;
    setStadiumSug({ items: [], loading: false, open: false });
    setEditForm({ stadium: game.stadium || "", city: game.city || "", country: game.country || "", competition: game.competition || "" });
    setOpen(true);
  };

  const save = async () => {
    if (!editForm.country.trim()) {
      setEditError("Informe o país.");
      return;
    }
    setEditSaving(true);
    setEditError(null);
    const patch = {
      stadium: editForm.stadium.trim() || null,
      city: editForm.city.trim() || null,
      country: editForm.country.trim(),
      competition: editForm.competition.trim() || null,
    };
    const supabase = supabaseBrowser();
    const { data, error: updError } = await supabase.from("attended_games").update(patch).eq("id", game.id).select("id");
    setEditSaving(false);
    if (updError || !data || data.length === 0) {
      setEditError("Não foi possível salvar a alteração agora.");
      return;
    }
    onSaved(game.id, patch);
    setOpen(false);
  };

  if (!open && !isNativeApp()) return <Button variant="secondaryMuted" fullWidth onClick={start}>Editar local</Button>;
  if (!open) return <p {...press(start)} style={{ fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 13, color: GREEN_DARK, margin: 0, cursor: "pointer", textDecoration: "underline", width: "fit-content" }}>Editar local</p>;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {[["stadium", "Estádio"], ["city", "Cidade"], ["country", "País"], ["competition", "Competição"]].map(([k, label]) => (
        <div key={k} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <p style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, color: MUTED, textTransform: "uppercase", margin: 0 }}>{label}</p>
          <input aria-label={label} value={editForm[k]} onChange={(e) => { if (k === "stadium") { stadiumTouched.current = true; setStadiumSug((st) => ({ ...st, open: true })); } setEditForm((f) => ({ ...f, [k]: e.target.value })); }} style={{ background: BG, border: `1px solid ${BORDER}`, borderRadius: 8, padding: "10px 12px", fontFamily: FONT_DISPLAY, fontSize: 14, color: TEXT, outline: "none", width: "100%", boxSizing: "border-box" }} />
          {k === "stadium" && stadiumSug.open && editForm.stadium.trim().length >= 3 && (stadiumSug.loading || stadiumSug.items.length > 0 || stadiumTouched.current) && (
            <div style={{ border: `1px solid ${BORDER}`, borderRadius: 8, background: "#fff", overflow: "hidden" }}>
              {stadiumSug.loading && stadiumSug.items.length === 0 && <p style={{ fontFamily: FONT_DISPLAY, fontSize: 13, color: MUTED, margin: 0, padding: "10px 12px" }}>Buscando estádios...</p>}
              {!stadiumSug.loading && stadiumSug.items.length === 0 && <p style={{ fontFamily: FONT_DISPLAY, fontSize: 13, color: MUTED, margin: 0, padding: "10px 12px" }}>Nenhum estádio encontrado. Pode manter o nome digitado.</p>}
              {stadiumSug.items.map((sg) => (
                <div
                  key={`${sg.name}|${sg.city || ""}`}
                  onClick={() => {
                    setEditForm((f) => ({ ...f, stadium: sg.name, city: sg.city || f.city, country: sg.country || f.country }));
                    stadiumTouched.current = false;
                    setStadiumSug({ items: [], loading: false, open: false });
                  }}
                  style={{ padding: "10px 12px", borderTop: `1px solid ${BORDER}`, cursor: "pointer" }}
                >
                  <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 14, color: TEXT, margin: 0 }}>{sg.name}</p>
                  {(sg.city || sg.country) && <p style={{ fontFamily: FONT_DISPLAY, fontSize: 12, color: MUTED, margin: "2px 0 0" }}>{[sg.city, sg.country].filter(Boolean).join(", ")}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
      {editError && <p style={{ fontFamily: FONT_DISPLAY, fontSize: 13, color: "#dc2626", margin: 0 }}>{editError}</p>}
      {!isNativeApp() ? (
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Button onClick={save} disabled={editSaving}>{editSaving ? "Salvando..." : "Salvar"}</Button>
          <Button variant="secondaryMuted" onClick={() => setOpen(false)}>Cancelar</Button>
        </div>
      ) : <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <div {...press(editSaving ? undefined : save)} style={{ background: GREEN, opacity: editSaving ? 0.6 : 1, borderRadius: 8, padding: "10px 18px", cursor: editSaving ? "default" : "pointer" }}>
          <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 13, color: "#fff", margin: 0 }}>{editSaving ? "Salvando..." : "Salvar"}</p>
        </div>
        <p {...press(() => setOpen(false))} style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 13, color: MUTED, margin: 0, cursor: "pointer" }}>Cancelar</p>
      </div>}
    </div>
  );
}
