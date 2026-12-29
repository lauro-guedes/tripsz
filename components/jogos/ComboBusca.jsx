"use client";
import { Search } from "lucide-react";
import { useId, useState } from "react";
import { BORDER, GREEN_SOFT, MUTED, TEXT } from "../../lib/tokens";

/** Campo de busca com sugestões. Setas escolhem, Enter confirma e Esc fecha. */
export function ComboBusca({ label, value, onChange, placeholder, items, open, setOpen, itemKey, renderItem, onPick }) {
  const id = useId();
  const [at, setAt] = useState(-1);
  const shown = open && items.length > 0;
  const pick = (item) => { onPick(item); setOpen(false); setAt(-1); };
  const onKeyDown = (e) => {
    if (e.key === "Enter" && shown && items[at]) { e.preventDefault(); return pick(items[at]); }
    if (e.key === "Escape" && shown) { e.preventDefault(); return setOpen(false); }
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!step || !items.length) return;
    e.preventDefault();
    setOpen(true);
    setAt((i) => (i + step + items.length) % items.length);
  };
  return (
    <div style={{ position: "relative" }}>
      <Search size={20} color={MUTED} aria-hidden="true" style={{ position: "absolute", left: 14, top: 14 }} />
      <input
        className="vda-jg-field" style={{ paddingLeft: 44 }} value={value} placeholder={placeholder} aria-label={label}
        role="combobox" aria-expanded={shown} aria-controls={id} aria-autocomplete="list" aria-activedescendant={shown && at >= 0 ? `${id}-${at}` : undefined} autoComplete="off"
        onChange={(e) => { onChange(e.target.value); setOpen(true); setAt(-1); }} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} onKeyDown={onKeyDown}
      />
      <div id={id} role="listbox" aria-label={label} hidden={!shown} style={{ position: "absolute", top: "100%", left: 0, right: 0, marginTop: 4, background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 8, boxShadow: "0 8px 16px rgba(15,23,42,0.12)", zIndex: 30, overflow: "hidden" }}>
        {items.map((item, i) => (
          <div key={itemKey(item)} id={`${id}-${i}`} role="option" aria-selected={i === at} onMouseDown={(e) => { e.preventDefault(); pick(item); }} style={{ display: "flex", gap: 10, alignItems: "center", minHeight: 44, padding: "0 14px", cursor: "pointer", fontSize: 14, color: TEXT, background: i === at ? GREEN_SOFT : "#fff" }}>{renderItem(item)}</div>
        ))}
      </div>
    </div>
  );
}
