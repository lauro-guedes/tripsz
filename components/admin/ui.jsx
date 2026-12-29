"use client";
/** Peças do painel administrativo: tudo que se repete entre as telas mora aqui. */
import { Search } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { authFetch } from "@/lib/authFetch";
import { can } from "@/lib/adminModules";
import { FONT_DISPLAY, FONT_MONO, FONT_TITLE } from "@/lib/tokens";
import { Janela } from "@/components/ui/Janela";
import { useIsMobile } from "@/components/ui/useIsMobile";

export const C = { dark: "#0b3d2e", green: "#168026", lime: "#53e750", soft: "#e8f7e8", bg: "#f4f7f2", border: "#e2e8f0", track: "#edf1f5", text: "#0f172a", muted: "#606f85", red: "#c0243a", redSoft: "#fde8ea", amber: "#8a6100", amberSoft: "#fff4d6", amberLine: "#e0b84a", blue: "#1d4ed8", blueSoft: "#e3edff", grey: "#eef1f5" };
const T = { fontFamily: FONT_DISPLAY, margin: 0 };
export const txt = (size, weight = 400, color = C.text) => ({ ...T, fontSize: size, fontWeight: weight, color, lineHeight: 1.45 });
export const mono = (size = 11, color = C.muted) => ({ fontFamily: FONT_MONO, fontWeight: 700, fontSize: size, color, margin: 0, textTransform: "uppercase", letterSpacing: "0.04em", lineHeight: 1.4 });

export const ADMIN_CSS = `
body{margin:0}
.adm *{box-sizing:border-box}
.adm button:focus-visible,.adm a:focus-visible,.adm input:focus-visible,.adm select:focus-visible,.adm textarea:focus-visible{outline:2px solid ${C.green};outline-offset:2px}
.adm-side a:focus-visible,.adm-side button:focus-visible,.adm-top a:focus-visible{outline-color:${C.lime}}
.adm-side a:not([aria-current]):hover{background:rgba(255,255,255,.07)}
.adm-btn:not(:disabled):hover{filter:brightness(.96)}
.adm-btn:disabled{opacity:.55;cursor:not-allowed}
.adm-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
.adm-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.adm-row{display:grid;grid-template-columns:var(--cols);gap:16px;align-items:start}
.adm-row>*,.adm-kpis>*,.adm-3>*{min-width:0}
.adm-table{width:100%;border-collapse:collapse;table-layout:fixed}
.adm-table th,.adm-table td{text-align:left;vertical-align:middle;padding:0 10px 0 0;overflow-wrap:break-word}
.adm-table th{padding-bottom:12px}
.adm-table td{border-top:1px solid ${C.border};padding-top:12px;padding-bottom:12px}
.adm-bar:hover,.adm-bar:focus-visible{opacity:1!important}
.adm ::placeholder{color:${C.muted};opacity:1}
@media(max-width:1180px){.adm-row{grid-template-columns:minmax(0,1fr)}.adm-3{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:1060px){.adm-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:768px){.adm-3{grid-template-columns:minmax(0,1fr)}.adm-kpis{gap:12px}.adm-row,.adm-3{gap:12px}}
@media(prefers-reduced-motion:reduce){.adm *{transition:none!important}}
`;

/* ---------- acesso e dados ---------- */
export const AdminContext = createContext(null); // { me, recheck, logout }
export const useMe = () => useContext(AdminContext).me;
/** O papel pode alterar este módulo? (só decide o que mostrar; quem barra é o servidor) */
export const useCan = (key, level = "write") => can(useMe().role, key, level);

/** Chama a API do painel. Devolve o JSON ou lança { message, code, status }. */
export async function call(url, body) {
  let res;
  try {
    res = await authFetch(url, body === undefined ? undefined : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  } catch {
    throw Object.assign(new Error("Sem conexão. Tente de novo."), { status: 0 });
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || "Não foi possível concluir agora."), { code: data.code, status: res.status });
  return data;
}

/** Lê uma rota do painel: { data, error, loading, reload }. Mantém o que já está na tela enquanto recarrega. */
export function useAdmin(url) {
  const { recheck } = useContext(AdminContext);
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const turn = useRef(0);
  const load = useCallback(async () => {
    const mine = ++turn.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await call(url);
      if (mine === turn.current) setState({ data, error: null, loading: false });
    } catch (error) {
      if (mine !== turn.current) return;
      if (error.code === "mfa_required" || error.status === 401) recheck();
      setState({ data: null, error, loading: false });
    }
  }, [url, recheck]);
  useEffect(() => { load(); return () => { turn.current++; }; }, [load]);
  return { ...state, reload: load };
}

/** Baixa um CSV. O servidor registra a exportação na auditoria antes de entregar. */
export async function download(url, body, name) {
  const res = await authFetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Não foi possível gerar o arquivo.");
  const href = URL.createObjectURL(await res.blob());
  const a = Object.assign(document.createElement("a"), { href, download: name });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 10000);
}

/* ---------- textos e números ---------- */
export const NO_DATA = "—";
export const n = (v, digits = 0) => (v === null || v === undefined ? NO_DATA : Number(v).toLocaleString("pt-BR", { minimumFractionDigits: digits, maximumFractionDigits: digits }));
export const pct = (v, digits = 0) => (v === null || v === undefined ? NO_DATA : `${n(v, digits)}%`);
export const brl = (v, digits) => (v === null || v === undefined ? NO_DATA : `R$ ${n(v, digits ?? (Number.isInteger(v) ? 0 : 2))}`);
export const signed = (v, digits = 0) => (v > 0 ? "+" : v < 0 ? "−" : "") + n(Math.abs(v), digits);
const TZ = "America/Sao_Paulo";
const dkey = (d) => new Date(d).toLocaleDateString("en-CA", { timeZone: TZ });
export const date = (d) => (d ? new Date(/^\d{4}-\d{2}-\d{2}$/.test(d) ? `${d}T12:00:00Z` : d).toLocaleDateString("pt-BR", { timeZone: TZ }) : NO_DATA);
export const hour = (d) => new Date(d).toLocaleTimeString("pt-BR", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
export const dateTime = (d) => (d ? `${new Date(d).toLocaleDateString("pt-BR", { timeZone: TZ, day: "2-digit", month: "2-digit" })} ${hour(d)}` : NO_DATA);
/** "há 12 min", "há 3 h", "há 2 dias" */
export function ago(d) {
  if (!d) return NO_DATA;
  const m = Math.max(0, Math.round((Date.now() - new Date(d)) / 60000));
  if (m < 1) return "agora";
  if (m < 60) return `há ${m} min`;
  if (m < 48 * 60) return `há ${Math.floor(m / 60)} h`;
  const days = Math.floor(m / 1440);
  return days < 60 ? `há ${days} dias` : `há ${Math.floor(days / 30)} meses`;
}
/** "hoje 18:12", "ontem", "há 3 dias" */
export function lastSeen(d) {
  if (!d) return "nunca";
  if (dkey(d) === dkey(Date.now())) return `hoje ${hour(d)}`;
  if (dkey(d) === dkey(Date.now() - 86400000)) return "ontem";
  return ago(d).replace(/há (\d+) h/, "há 1 dia");
}
export const initials = (name) => { const p = String(name || "?").replace("@", "").split(/[\s._]+/).filter(Boolean); return ((p[0]?.[0] || "?") + (p.length > 1 ? p[p.length - 1][0] : p[0]?.[1] || "")).toUpperCase(); };

/* ---------- peças ---------- */
const KIND = {
  solid: { background: C.green, color: "#fff", border: `1px solid ${C.green}` },
  soft: { background: C.soft, color: C.green, border: `1px solid ${C.soft}` },
  outline: { background: "#fff", color: C.text, border: `1px solid ${C.border}` },
  danger: { background: "#fff", color: C.red, border: `1px solid ${C.red}` },
};
export function Btn({ kind = "outline", busy = false, full = false, children, style, ...rest }) {
  const isMobile = useIsMobile();
  return (
    <button type="button" className="adm-btn" aria-busy={busy || undefined} {...rest} disabled={rest.disabled || busy} style={{ ...txt(13, 700), ...KIND[kind], lineHeight: "16px", borderRadius: 10, padding: "9px 15px", minHeight: isMobile ? 44 : 36, cursor: "pointer", width: full ? "100%" : undefined, whiteSpace: "nowrap", ...style }}>
      {busy ? "Aguarde…" : children}
    </button>
  );
}
/** Texto clicável dentro de tabela ("Abrir", "Editar"). */
export const linkStyle = { ...txt(13, 700, C.green), background: "none", border: "none", padding: "8px 0", cursor: "pointer", textDecoration: "none", display: "inline-block", textAlign: "left" };

export function Avatar({ name, size = 34, font = 12 }) {
  return <span aria-hidden="true" style={{ width: size, height: size, borderRadius: "50%", background: C.green, color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0, ...txt(font, 700, "#fff") }}>{initials(name)}</span>;
}

export function Card({ title, side, children, gap = 16, line = C.border, pad, style }) {
  const isMobile = useIsMobile();
  return (
    <section style={{ background: "#fff", border: `1px solid ${line}`, borderRadius: 16, padding: pad ?? (isMobile ? 14 : 24), display: "flex", flexDirection: "column", gap: isMobile ? Math.min(gap, 12) : gap, minWidth: 0, ...style }}>
      {title && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
          <h2 style={{ ...txt(16, 700), overflowWrap: "anywhere" }}>{title}</h2>
          {side && <span style={txt(12, 400, C.muted)}>{side}</span>}
        </div>
      )}
      {children}
    </section>
  );
}

const TONE = { good: C.green, bad: C.red, plain: C.muted };
export function Kpi({ label, value, hint, tone = "plain", small = false }) {
  const isMobile = useIsMobile();
  return (
    <div style={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: 16, padding: isMobile ? 14 : 20, display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
      <p style={mono()}>{label}</p>
      <p style={{ fontFamily: FONT_TITLE, fontWeight: 700, fontSize: small ? 28 : isMobile ? 32 : 36, lineHeight: 1.15, color: value === NO_DATA ? C.muted : C.text, margin: 0, overflowWrap: "anywhere" }}>{value ?? NO_DATA}</p>
      <p style={txt(13, 600, TONE[tone])}>{hint || "\u00a0"}</p>
    </div>
  );
}
export const Kpis = ({ children }) => <div className="adm-kpis">{children}</div>;
export const Row = ({ cols = "1fr 1fr", children }) => <div className="adm-row" style={{ "--cols": cols.split(" ").map((c) => `minmax(0,${c})`).join(" ") }}>{children}</div>;
export const Stack = ({ children, gap = 16 }) => <div style={{ display: "flex", flexDirection: "column", gap, minWidth: 0 }}>{children}</div>;

const PILL = { green: [C.soft, C.green], red: [C.redSoft, C.red], amber: [C.amberSoft, C.amber], blue: [C.blueSoft, C.blue], grey: [C.grey, "#566377"] };
export const Pill = ({ tone = "grey", children }) => <span style={{ ...mono(10, PILL[tone][1]), background: PILL[tone][0], borderRadius: 6, padding: "3px 8px", display: "inline-block", whiteSpace: "nowrap" }}>{children}</span>;

/** Filtros em pílula. `items`: [[id, texto]] */
export function Chips({ items, value, onChange, label = "Filtrar" }) {
  const isMobile = useIsMobile();
  return (
    <div role="group" aria-label={label} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      {items.map(([id, text]) => (
        <button key={id} type="button" className="adm-btn" aria-pressed={value === id} onClick={() => onChange(id)} style={{ ...txt(13, 600, value === id ? "#fff" : C.text), lineHeight: "16px", background: value === id ? C.green : "#fff", border: `1px solid ${value === id ? C.green : C.border}`, borderRadius: 999, padding: "7px 14px", minHeight: isMobile ? 44 : 32, cursor: "pointer" }}>{text}</button>
      ))}
    </div>
  );
}

/** Busca que só avisa quando a pessoa para de digitar. */
export function SearchBox({ placeholder, value, onChange }) {
  const [text, setText] = useState(value);
  const isMobile = useIsMobile();
  const cb = useRef(onChange);
  cb.current = onChange;
  useEffect(() => { if (text === value) return undefined; const t = setTimeout(() => cb.current(text), 350); return () => clearTimeout(t); }, [text, value]);
  return (
    <label style={{ display: "flex", alignItems: "center", gap: 10, background: "#fff", border: `1px solid ${C.border}`, borderRadius: 10, padding: "0 14px", width: isMobile ? "100%" : 360, maxWidth: "100%" }}>
      <Search size={16} strokeWidth={2} color={C.muted} aria-hidden="true" style={{ flexShrink: 0 }} />
      <input type="search" aria-label={placeholder} placeholder={placeholder} value={text} onChange={(e) => setText(e.target.value)} style={{ ...txt(isMobile ? 16 : 13), border: "none", outline: "none", background: "none", flex: 1, minWidth: 0, height: isMobile ? 44 : 36, padding: 0 }} />
    </label>
  );
}
export const Bar = ({ children }) => <div style={{ display: "flex", gap: 14, rowGap: 12, flexWrap: "wrap", alignItems: "center" }}>{children}</div>;

const input = { ...txt(14), background: "#fff", border: `1px solid ${C.border}`, borderRadius: 10, padding: "11px 14px", width: "100%", minHeight: 44 };
/** Campo com rótulo. `options` vira lista; `rows` vira texto longo. */
export function Field({ label, value, onChange, options, rows, hint, style, ...rest }) {
  const id = useId();
  const isMobile = useIsMobile();
  const props = { id, value: value ?? "", onChange: (e) => onChange?.(e.target.value), "aria-describedby": hint ? `${id}h` : undefined, ...rest, style: { ...input, fontSize: isMobile ? 16 : 14, background: rest.disabled || rest.readOnly ? "#f8fafc" : "#fff", resize: rows ? "vertical" : undefined } };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0, ...style }}>
      <label htmlFor={id} style={mono()}>{label}</label>
      {options ? <select {...props}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select> : rows ? <textarea rows={rows} {...props} /> : <input {...props} />}
      {hint && <span id={`${id}h`} style={txt(12, 400, C.muted)}>{hint}</span>}
    </div>
  );
}

/** Interruptor. Sem `onChange` é só leitura. */
export function Toggle({ label, hint, on, onChange, note }) {
  const id = useId();
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
      <div style={{ minWidth: 0 }}>
        <p id={id} style={txt(13, 600)}>{label}</p>
        {hint && <p style={txt(12, 400, C.muted)}>{hint}</p>}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
        {note && <span style={txt(12, 400, C.muted)}>{note}</span>}
        <button type="button" role="switch" aria-checked={on} aria-labelledby={id} disabled={!onChange} onClick={() => onChange?.(!on)} style={{ width: 40, height: 22, borderRadius: 999, border: "none", padding: 2, background: on ? C.green : "#cbd5e1", opacity: onChange ? 1 : 0.6, cursor: onChange ? "pointer" : "not-allowed", display: "flex", justifyContent: on ? "flex-end" : "flex-start" }}>
          <span style={{ width: 18, height: 18, borderRadius: "50%", background: "#fff" }} />
        </button>
      </div>
    </div>
  );
}

export function Progress({ label, side, value, color = C.green }) {
  const w = Math.min(100, Math.max(0, value || 0));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}><span style={txt(13, 600)}>{label}</span><span style={{ ...txt(12, 400, C.muted), whiteSpace: "nowrap" }}>{side}</span></div>
      <div aria-hidden="true" style={{ height: 8, borderRadius: 4, background: C.track, overflow: "hidden" }}><div style={{ width: `${w}%`, height: "100%", borderRadius: 4, background: color }} /></div>
    </div>
  );
}

/** Linhas "RÓTULO ........ valor". `rows`: [[rótulo, valor]] */
export const Pairs = ({ rows }) => (
  <dl style={{ margin: 0, display: "flex", flexDirection: "column", gap: 12 }}>
    {rows.map(([k, v]) => <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 16 }}><dt style={mono()}>{k}</dt><dd style={{ ...txt(13, 600), margin: 0, textAlign: "right", overflowWrap: "anywhere" }}>{v ?? NO_DATA}</dd></div>)}
  </dl>
);

/** Aviso dentro da tela. */
export const Note = ({ tone = "grey", children }) => <p role={tone === "red" ? "alert" : undefined} style={{ ...txt(13, 400, { red: C.red, amber: C.amber, grey: C.muted, green: C.green }[tone]), background: { red: C.redSoft, amber: C.amberSoft, grey: "#fff", green: C.soft }[tone], border: `1px solid ${{ red: "#f3c2c9", amber: "#f0dca6", grey: C.border, green: "#cfeccf" }[tone]}`, borderRadius: 10, padding: "10px 14px" }}>{children}</p>;
export const Empty = ({ children = "Nada por aqui ainda." }) => <p style={{ ...txt(13, 400, C.muted), padding: "12px 0" }}>{children}</p>;
export const PENDING_TEXT = "A tabela desta área ainda não foi criada no banco. Depois de aplicar o SQL, ela passa a funcionar aqui.";
export const Pending = () => <Note tone="amber">{PENDING_TEXT}</Note>;

/**
 * Tabela; no celular cada linha vira um cartão.
 * cols: [{ label, w (peso da largura), cell(row), mobile: "title" | "side" | false }]
 */
export function Table({ cols, rows, empty, rowKey = (r, i) => r.id ?? i, minWidth = 0, caption }) {
  const isMobile = useIsMobile();
  if (!rows.length) return <Empty>{empty}</Empty>;
  if (isMobile) {
    const pick = (kind) => cols.filter((c) => c.mobile === kind);
    return (
      <ul aria-label={caption} style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column" }}>
        {rows.map((r, i) => (
          <li key={rowKey(r, i)} style={{ borderTop: i ? `1px solid ${C.border}` : "none", padding: "12px 0", display: "flex", gap: 12, justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
              {pick("title").map((c) => <div key={c.label} style={{ ...txt(14, 700), overflowWrap: "anywhere" }}>{c.cell(r)}</div>)}
              {cols.filter((c) => c.mobile === undefined).map((c) => <div key={c.label} style={{ ...txt(12, 400, C.muted), overflowWrap: "anywhere" }}>{c.label}: <span style={{ color: C.text }}>{c.cell(r)}</span></div>)}
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4, flexShrink: 0 }}>{pick("side").map((c, k) => <div key={k}>{c.cell(r)}</div>)}</div>
          </li>
        ))}
      </ul>
    );
  }
  const total = cols.reduce((a, c) => a + (c.w || 1), 0);
  return (
    <div style={{ overflowX: "auto" }}>
      <table className="adm-table" style={{ minWidth }}>
        {caption && <caption style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>{caption}</caption>}
        <thead><tr>{cols.map((c, i) => <th key={i} scope="col" style={{ ...mono(), width: `${((c.w || 1) / total) * 100}%` }}>{c.label || <span aria-label="Ação" />}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={rowKey(r, i)}>{cols.map((c, k) => <td key={k} style={txt(13, k ? 400 : 600)}>{c.cell(r)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export function Pager({ page, pageSize, total, onPage }) {
  const last = Math.max(1, Math.ceil(total / pageSize));
  if (!total) return null;
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
      <p aria-live="polite" style={txt(13, 400, C.muted)}>Mostrando {n((page - 1) * pageSize + 1)} a {n(Math.min(total, page * pageSize))} de {n(total)}</p>
      <div style={{ display: "flex", gap: 8 }}><Btn disabled={page <= 1} onClick={() => onPage(page - 1)}>Anterior</Btn><Btn disabled={page >= last} onClick={() => onPage(page + 1)}>Próxima</Btn></div>
    </div>
  );
}

/* ---------- gráficos ---------- */
const TIP = { position: "absolute", top: 0, transform: "translate(-50%,-100%)", background: C.text, color: "#fff", borderRadius: 8, padding: "5px 9px", pointerEvents: "none", whiteSpace: "nowrap", zIndex: 2, ...txt(12, 600, "#fff") };
const some = (list, count) => { const step = Math.max(1, Math.round((list.length - 1) / (count - 1))); return new Set(list.map((_, i) => i).filter((i) => i === list.length - 1 || (i % step === 0 && list.length - 1 - i >= step * 0.6))); };
const hidden = { position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" };

/** Barras por dia/mês. `data`: [{ label, value }] */
export function BarChart({ data, height = 140, unit = "", title }) {
  const [at, setAt] = useState(null);
  const max = Math.max(1, ...data.map((d) => d.value));
  const marks = some(data, 4);
  return (
    <div style={{ position: "relative" }}>
      <table style={hidden}><caption>{title}</caption><tbody>{data.map((d, i) => <tr key={i}><th scope="row">{d.label}</th><td>{d.value}</td></tr>)}</tbody></table>
      <div aria-hidden="true" onMouseLeave={() => setAt(null)} style={{ display: "flex", height, borderBottom: `1px solid ${C.border}`, marginTop: 8 }}>
        {data.map((d, i) => (
          <div key={i} onMouseEnter={() => setAt(i)} onClick={() => setAt(i)} style={{ flex: 1, height: "100%", display: "flex", alignItems: "flex-end", justifyContent: "center", position: "relative" }}>
            <div style={{ width: "60%", maxWidth: 28, height: d.value ? `max(3px,${(d.value / max) * 100}%)` : 0, background: C.green, opacity: at === i || (at === null && d.value === max) ? 1 : 0.85, borderRadius: "3px 3px 0 0" }} />
            {at === i && <div style={{ ...TIP, left: "50%", top: `${100 - (d.value / max) * 100}%`, marginTop: -4, transform: i < 3 ? "translate(-10%,-100%)" : i > data.length - 4 ? "translate(-90%,-100%)" : TIP.transform }}>{d.label}: {n(d.value)}{unit}</div>}
          </div>
        ))}
      </div>
      <div aria-hidden="true" style={{ display: "flex", marginTop: 6, height: 14 }}>{data.map((d, i) => <div key={i} style={{ flex: 1, position: "relative" }}>{marks.has(i) && <span style={{ ...txt(10, 400, C.muted), position: "absolute", whiteSpace: "nowrap", left: i === 0 ? 0 : undefined, right: i === data.length - 1 ? 0 : undefined, ...(i > 0 && i < data.length - 1 ? { left: "50%", transform: "translateX(-50%)" } : {}) }}>{d.label}</span>}</div>)}</div>
    </div>
  );
}

/** Linhas. `series`: [{ name, color, dash, values: [número ou null] }], uma por ponto de `labels`. Uma escala só. */
export function LineChart({ labels, series, height = 180, format = n, title, ticks = 4 }) {
  const [at, setAt] = useState(null);
  const box = useRef(null);
  const max = Math.max(1, ...series.flatMap((s) => s.values.filter((v) => v !== null))) * 1.08;
  const x = (i) => (labels.length < 2 ? 50 : (i / (labels.length - 1)) * 100);
  const y = (v) => 100 - (v / max) * 100;
  const path = (values) => values.map((v, i) => (v === null ? "" : `${i === 0 || values[i - 1] === null ? "M" : "L"}${x(i)} ${y(v)}`)).join("");
  const move = (e) => { const r = box.current.getBoundingClientRect(); setAt(Math.min(labels.length - 1, Math.max(0, Math.round(((e.clientX - r.left) / r.width) * (labels.length - 1))))); };
  const marks = some(labels, ticks);
  return (
    <div>
      {series.length > 1 && <div style={{ display: "flex", gap: 16, rowGap: 4, flexWrap: "wrap", marginBottom: 14 }}>{series.map((s) => <span key={s.name} style={{ ...txt(12, 400, C.muted), display: "inline-flex", alignItems: "center", gap: 6 }}><span aria-hidden="true" style={{ width: 14, borderTop: `2px ${s.dash ? "dashed" : "solid"} ${s.color}` }} />{s.name}</span>)}</div>}
      <table style={hidden}><caption>{title}</caption><thead><tr><th>Período</th>{series.map((s) => <th key={s.name}>{s.name}</th>)}</tr></thead><tbody>{labels.map((l, i) => <tr key={i}><th scope="row">{l}</th>{series.map((s) => <td key={s.name}>{s.values[i] === null ? "" : format(s.values[i])}</td>)}</tr>)}</tbody></table>
      <div ref={box} aria-hidden="true" onPointerMove={move} onPointerDown={move} onPointerLeave={() => setAt(null)} style={{ position: "relative", height, touchAction: "pan-y" }}>
        {[0, 25, 50, 75, 100].map((g) => <div key={g} style={{ position: "absolute", left: 0, right: 0, top: `${g}%`, borderTop: `1px solid ${C.border}` }} />)}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          {series.map((s) => <path key={s.name} d={path(s.values)} fill="none" stroke={s.color} strokeWidth="2" strokeDasharray={s.dash ? "5 4" : undefined} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />)}
        </svg>
        {at !== null && <>
          <div style={{ position: "absolute", top: 0, bottom: 0, left: `${x(at)}%`, borderLeft: `1px solid ${C.muted}` }} />
          {series.map((s) => s.values[at] !== null && <span key={s.name} style={{ position: "absolute", left: `${x(at)}%`, top: `${y(s.values[at])}%`, width: 10, height: 10, margin: "-5px 0 0 -5px", borderRadius: "50%", background: s.color, border: "2px solid #fff" }} />)}
          <div style={{ ...TIP, left: `${x(at)}%`, top: 4, transform: x(at) > 60 ? "translate(calc(-100% - 10px),0)" : "translate(10px,0)" }}>
            <div>{labels[at]}</div>
            {series.map((s) => s.values[at] !== null && <div key={s.name} style={{ fontWeight: 400, display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 8, height: 8, borderRadius: 2, background: s.color, border: "1px solid rgba(255,255,255,.6)" }} />{series.length > 1 ? `${s.name}: ` : ""}{format(s.values[at])}</div>)}
          </div>
        </>}
      </div>
      <div aria-hidden="true" style={{ position: "relative", height: 14, marginTop: 6 }}>{labels.map((l, i) => marks.has(i) && <span key={i} style={{ ...txt(10, 400, C.muted), position: "absolute", left: `${x(i)}%`, transform: i === 0 ? undefined : i === labels.length - 1 ? "translateX(-100%)" : "translateX(-50%)", whiteSpace: "nowrap" }}>{l}</span>)}</div>
    </div>
  );
}

/* ---------- confirmação ---------- */
/**
 * Confirma uma ação e pede o motivo. `run(reason)` faz a ação; erro aparece dentro da janela.
 * `reason`: "required" (padrão), "optional" ou false.
 */
export function Confirm({ title, text, action, kind = "danger", reason = "required", phrase, run, onClose, children }) {
  const [why, setWhy] = useState("");
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const lock = useRef(false);
  const blocked = (reason === "required" && why.trim().length < 3) || (phrase && typed.trim() !== phrase);
  const go = async () => {
    if (lock.current || blocked) return;
    lock.current = true;
    setBusy(true);
    setError(null);
    try { await run(why.trim()); onClose(); } catch (e) { setError(e.message); } finally { lock.current = false; setBusy(false); }
  };
  return (
    <Janela confirm title={title} onClose={busy ? () => {} : onClose} footer={<><Btn kind={kind === "danger" ? "danger" : "solid"} busy={busy} disabled={blocked} onClick={go}>{action}</Btn><Btn disabled={busy} onClick={onClose}>Cancelar</Btn></>}>
      {text && <p style={txt(14, 400, "#334155")}>{text}</p>}
      {children}
      {reason && <Field label={reason === "required" ? "Motivo (obrigatório)" : "Motivo"} rows={3} maxLength={500} value={why} onChange={setWhy} placeholder="Fica registrado na auditoria" />}
      {phrase && <Field label={`Para confirmar, escreva ${phrase}`} value={typed} onChange={setTyped} autoComplete="off" />}
      {error && <Note tone="red">{error}</Note>}
    </Janela>
  );
}

/* ---------- página ---------- */
/** Botão de exportar; mostra o erro ao lado. */
export function ExportBtn({ module, filters, children = "Exportar CSV" }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const go = async () => {
    setBusy(true); setError(null);
    try { await download("/api/admin/export", { module, ...filters }, `${module}.csv`); } catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  return <>{error && <span role="alert" style={txt(12, 600, C.red)}>{error}</span>}<Btn kind="soft" busy={busy} onClick={go}>{children}</Btn></>;
}

/** Cabeçalho + conteúdo de uma tela. `state` é o retorno de useAdmin: cuida de carregando, erro e falta de permissão. */
export function Page({ over, title, mobileTitle, actions, mobileActions, state, children }) {
  const isMobile = useIsMobile();
  const me = useMe();
  const failed = state?.error;
  const waiting = state && !state.data && !failed;
  const body = failed ? <Failed error={failed} retry={state.reload} /> : waiting ? <p role="status" style={{ ...txt(14, 400, C.muted), padding: "24px 0" }}>Carregando…</p> : typeof children === "function" ? children(state.data) : children;
  const h1 = (size, color) => ({ fontFamily: FONT_TITLE, fontWeight: 700, fontSize: size, lineHeight: 1.05, color, margin: 0, textTransform: "uppercase", overflowWrap: "anywhere" });
  if (isMobile) return (
    <>
      <header className="adm-top" style={{ background: C.dark, padding: "calc(env(safe-area-inset-top,0px) + 16px) 16px 14px", display: "flex", alignItems: "center", gap: 10 }}>
        <span style={mono(11, C.lime)}>Admin</span>
        <h1 style={{ ...h1(28, "#fff"), flex: 1, minWidth: 0 }}>{mobileTitle || title}</h1>
        <Avatar name={me.name} />
      </header>
      <main style={{ padding: "16px 16px 24px", display: "flex", flexDirection: "column", gap: 12 }}>{mobileActions && !failed && !waiting && <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{mobileActions}</div>}{body}</main>
    </>
  );
  return (
    <main aria-busy={state?.loading || undefined} style={{ maxWidth: 1180, padding: "40px 32px", display: "flex", flexDirection: "column", gap: 24 }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
        <div style={{ minWidth: 0 }}><p style={mono()}>{over}</p><h1 style={{ ...h1(40, C.text), marginTop: 4 }}>{title}</h1></div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>{!failed && actions}<Avatar name={me.name} /></div>
      </header>
      {body}
    </main>
  );
}

export function Failed({ error, retry }) {
  const denied = error.status === 403;
  return (
    <Card title={denied ? "403 · Sem acesso" : error.status === 404 ? "404 · Não encontrado" : "Não foi possível carregar"}>
      <p style={txt(14, 400, C.muted)}>{error.message}</p>
      {!denied && error.status !== 404 && <div><Btn kind="solid" onClick={retry}>Tentar de novo</Btn></div>}
    </Card>
  );
}
