"use client";
import { Bell, CalendarCheck, Home, Plus, Search, Shirt } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BG_ALT, BODY, BORDER, BRAND_DARK, BRAND_LIME, FEEDBACK_ERROR_TEXT, FONT_DISPLAY, FONT_MONO, GREEN, GREEN_SOFT, MUTED, TEXT } from "../../lib/tokens";
import { Icon, iconStroke } from "../ui/Icon";
import { Wordmark } from "../ui/Wordmark";
import { AvatarCircle } from "./AvatarCircle";
import { NavSearch } from "./NavSearch";

const LINKS = [["Início", "feed"], ["Estádios", "estadios"], ["Meus jogos", "jogos"], ["Roteiros", "roteiros"], ["Perfil", "perfil"]];
// Telas que não têm item próprio no menu acendem o item de onde fazem parte.
const PARENT = { buscar: "jogos", calendario: "jogos", conquistas: "perfil", nivel: "perfil", ranking: "perfil", assinatura: "perfil" };
const MENU = [["Meus roteiros", "roteiros"], ["Meu Passaporte", "conquistas"], ["Nível de torcedor", "nivel"], ["Ranking", "ranking"], ["Meu calendário", "calendario"], ["Buscar jogos", "buscar"], ["Encontrar torcedores", "amigos"], ["Dados da conta", "perfil-dados"], ["Minha assinatura", "assinatura"]];

const lucide = (Cmp) => function TabIcon(color) { return <Cmp size={22} color={color} strokeWidth={iconStroke(22)} aria-hidden="true" />; };
const TABS = [
  ["Início", "feed", lucide(Home)],
  ["Estádios", "estadios", (c) => <Icon name="stadium" size={22} color={c} />],
  null,
  ["Meus jogos", "jogos", lucide(CalendarCheck)],
  ["Perfil", "perfil", lucide(Shirt)],
];

const CSS = `
.vda-nav { height: 72px; padding: 0 80px; }
.vda-nav button { font-family: ${FONT_DISPLAY}; }
.vda-nav-links { display: flex; gap: 8px; }
.vda-nav-link { min-height: 44px; padding: 0 12px; border: none; background: none; cursor: pointer; font-size: 15px; font-weight: 500; color: ${BODY}; white-space: nowrap; }
.vda-nav-link:hover, .vda-nav-link[aria-current] { color: ${TEXT}; }
.vda-nav-link[aria-current] { font-weight: 700; }
.vda-nav-icon { position: relative; width: 44px; height: 44px; border: none; background: none; padding: 0; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.vda-nav-search:focus-within { outline: 2px solid ${GREEN}; }
.vda-nav-item { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 48px; box-sizing: border-box; padding: 6px 16px; border: none; background: none; text-align: left; text-decoration: none; cursor: pointer; }
.vda-nav-item:hover { background: ${BG_ALT}; }
.vda-nav-item:focus-visible, .vda-menu-item:focus-visible { outline-offset: -3px !important; }
.vda-menu-item { display: block; width: 100%; min-height: 44px; padding: 0 16px; border: none; background: none; text-align: left; cursor: pointer; font-size: 14px; font-weight: 500; color: ${TEXT}; }
.vda-menu-item:hover { background: ${BG_ALT}; }
.vda-menu-item[aria-current] { font-weight: 700; color: ${GREEN}; background: ${GREEN_SOFT}; }
.vda-nav-wide { display: block; }
.vda-nav-narrow { display: none; }
.vda-tabs { display: none; }
@media (max-width: 1100px) { .vda-nav { padding: 0 40px; } .vda-nav-wide { display: none; } .vda-nav-narrow { display: flex; } }
@media (max-width: 900px) { .vda-nav { padding: 0 24px; } .vda-nav-link { padding: 0 8px; } }
@media (max-width: 768px) {
  .vda-nav { height: 56px; padding: 0 8px 0 16px; }
  .vda-nav-links { display: none; }
  .vda-tabs { display: grid; grid-template-columns: repeat(5, 1fr); align-items: center; position: fixed; left: 0; right: 0; bottom: 0; z-index: 80; box-sizing: content-box; height: 64px; padding: 0 8px env(safe-area-inset-bottom); background: #fff; border-top: 1px solid ${BORDER}; border-radius: 20px 20px 0 0; }
  html.vda-has-tabs { --vda-tabs: calc(64px + env(safe-area-inset-bottom)); }
  html.vda-has-tabs body { padding-bottom: var(--vda-tabs); }
}
.vda-tab { height: 56px; padding: 0; border: none; background: none; cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; font-family: ${FONT_DISPLAY}; font-weight: 500; font-size: 10.5px; color: ${MUTED}; }
.vda-tab span { width: 56px; height: 30px; border-radius: 15px; display: flex; align-items: center; justify-content: center; }
.vda-tab[aria-current] { font-weight: 700; color: ${BRAND_DARK}; }
.vda-tab[aria-current] > span { background: ${BRAND_LIME}; }
.vda-tab-add { justify-self: center; width: 48px; height: 48px; padding: 0; border: none; border-radius: 24px; background: ${BRAND_LIME}; cursor: pointer; display: flex; align-items: center; justify-content: center; }
`;

/** Menu do site para quem está logado: topo em todas as larguras e, no celular, a barra de baixo. */
export function SiteNav({ active, userName, userAvatar, notifCount, onNavigate, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const menu = useRef(null);
  const current = PARENT[active] || active;
  const go = (key, arg) => { setMenuOpen(false); setSearchOpen(false); onNavigate(key, arg); };

  // Reserva no fim da página o espaço que a barra de baixo cobre.
  useEffect(() => {
    document.documentElement.classList.add("vda-has-tabs");
    return () => document.documentElement.classList.remove("vda-has-tabs");
  }, []);
  useEffect(() => {
    if (!menuOpen) return undefined;
    const away = (e) => { if (!menu.current?.contains(e.target)) setMenuOpen(false); };
    const esc = (e) => { if (e.key === "Escape") { setMenuOpen(false); menu.current?.querySelector("button")?.focus(); } };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); };
  }, [menuOpen]);
  const here = (key) => (current === key ? "page" : undefined);

  return (
    <>
      <style>{CSS}</style>
      <header className="vda-nav" style={{ background: "#fff", borderBottom: `1px solid ${BORDER}`, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, boxSizing: "border-box", position: "relative", zIndex: 70 }}>
        {searchOpen ? <NavSearch autoFocus onNavigate={go} onClose={() => setSearchOpen(false)} /> : (
          <>
            <button type="button" aria-label="Início" onClick={() => go("feed")} style={{ border: "none", background: "none", padding: 0, cursor: "pointer", display: "flex", minHeight: 44, alignItems: "center" }}><Wordmark height={40 / 1.3} /></button>
            <nav aria-label="Menu principal" className="vda-nav-links">
              {LINKS.map(([label, key]) => <button key={key} type="button" className="vda-nav-link" aria-current={here(key)} onClick={() => go(key)}>{label}</button>)}
            </nav>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <div className="vda-nav-wide"><NavSearch onNavigate={go} /></div>
              <button type="button" className="vda-nav-icon vda-nav-narrow" aria-label="Buscar torcedores e estádios" onClick={() => setSearchOpen(true)}><Search size={24} color={TEXT} aria-hidden="true" /></button>
              <button type="button" className="vda-nav-icon" aria-label={notifCount > 0 ? `Notificações: ${notifCount}` : "Notificações"} aria-current={here("notificacoes")} onClick={() => go("notificacoes")}>
                <Bell size={24} color={active === "notificacoes" ? GREEN : TEXT} aria-hidden="true" />
                {notifCount > 0 && <span aria-hidden="true" style={{ position: "absolute", top: 3, right: 3, background: FEEDBACK_ERROR_TEXT, color: "#fff", border: "2px solid #fff", borderRadius: 999, minWidth: 18, height: 18, padding: "0 3px", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 10, lineHeight: 1 }}>{notifCount > 9 ? "9+" : notifCount}</span>}
              </button>
              <div ref={menu} style={{ position: "relative" }}>
                <button type="button" className="vda-nav-icon" aria-label="Menu da conta" aria-expanded={menuOpen} onClick={() => setMenuOpen((v) => !v)}><AvatarCircle url={userAvatar} name={userName} size={32} /></button>
                {menuOpen && (
                  <div style={{ position: "absolute", top: "calc(100% + 8px)", right: 0, width: 240, maxHeight: "calc(100vh - 160px)", overflowY: "auto", background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 12, boxShadow: "0 8px 16px rgba(15,23,42,0.1)", padding: "8px 0" }}>
                    {userName && <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 14, color: TEXT, margin: 0, padding: "8px 16px 10px", borderBottom: `1px solid ${BORDER}`, overflow: "hidden", textOverflow: "ellipsis" }}>{userName}</p>}
                    {MENU.map(([label, key]) => <button key={key} type="button" className="vda-menu-item" aria-current={active === key ? "page" : undefined} onClick={() => go(key)}>{label}</button>)}
                    <button type="button" className="vda-menu-item" onClick={() => { setMenuOpen(false); onLogout(); }} style={{ color: FEEDBACK_ERROR_TEXT, fontWeight: 700, borderTop: `1px solid ${BORDER}` }}>Sair</button>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </header>
      <nav aria-label="Navegação" className="vda-tabs">
        {TABS.map((t) => (t ? (
          <button key={t[1]} type="button" className="vda-tab" aria-current={here(t[1])} onClick={() => go(t[1])}><span>{t[2](current === t[1] ? BRAND_DARK : MUTED)}</span>{t[0]}</button>
        ) : (
          <button key="add" type="button" className="vda-tab-add" aria-label="Registrar jogo, check-in ou publicação" onClick={() => go("central")}><Plus size={26} color={BRAND_DARK} strokeWidth={2.4} aria-hidden="true" /></button>
        )))}
      </nav>
    </>
  );
}
