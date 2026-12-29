"use client";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BODY, BORDER, BRAND_DARK, FONT_DISPLAY, GREEN, GREEN_SOFT, GREEN_SOFT_BORDER, TEXT } from "../../lib/tokens";
import { DownloadButton } from "../site/ComingSoon";
import { rememberTarget } from "../site/scrollTarget";
import { Wordmark } from "../ui/Wordmark";

const LANDING_ITEMS = [["Como funciona", "como-funciona"], ["Passaporte", "passaporte"], ["Planos", "pricing"], ["FAQ", "faq"]];
const PAGE_ITEMS = [["Como funciona", "como-funciona"], ["Estádios", null, "/estadios"], ["Passaporte", "passaporte"], ["Planos", "pricing"], ["FAQ", "faq"]];

// As larguras são resolvidas em CSS (e não por hook) porque o menu também é usado em páginas geradas no servidor.
const CSS = `
.vda-nav { height: 72px; padding: 0 80px; }
.vda-nav-logo { height: 40px; width: auto; display: block; }
.vda-nav-menu, .vda-nav-short { display: none; }
@media (max-width: 1100px) { .vda-nav { padding: 0 40px; } .vda-nav-links { gap: 20px !important; } }
@media (max-width: 900px) { .vda-nav-links, .vda-nav-entrar, .vda-nav-long { display: none !important; } .vda-nav-menu { display: inline-flex; } .vda-nav-short { display: inline-flex; } }
@media (max-width: 768px) { .vda-nav { height: 60px; padding: 0 16px; } .vda-nav-logo { height: 34px; } }
@media (min-width: 901px) { .vda-nav-panel { display: none !important; } }
.vda-nav-dark { height: 92px; max-width: 1280px !important; }
.vda-nav-dark .vda-nav-logo { height: 72px; }
.vda-nav-over { background: ${BRAND_DARK}; }
@media (min-width: 769px) { .vda-nav-over { background: transparent; margin-bottom: -92px; } }
@media (max-width: 768px) { .vda-nav-dark { height: 84px; padding: 0 24px; } .vda-nav-dark .vda-nav-logo { height: 52px; } }
`;

/**
 * Menu do site público. Na landing recebe `onNavItem` (rola até a seção) e `onLogin`;
 * nas outras páginas os itens levam à landing já na seção certa. `dark` é a versão sobre verde-escuro, da landing.
 */
export function TopNavPublic({ dark, active, onLogin, onHome, onNavItem }) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef(null);
  const panelRef = useRef(null);
  const items = onNavItem ? LANDING_ITEMS : PAGE_ITEMS;

  // A tela de carregamento do layout só era retirada pelo app; nas páginas públicas cobria tudo por 10 segundos.
  useEffect(() => { document.getElementById("app-shell-loader")?.remove(); }, []);

  useEffect(() => {
    if (!open) return undefined;
    panelRef.current?.querySelector("a, button")?.focus();
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const follow = (id) => (e) => {
    setOpen(false);
    if (!id) return;
    if (onNavItem) { e.preventDefault(); onNavItem(id); }
    else rememberTarget(id);
  };
  const login = (e) => {
    setOpen(false);
    if (onLogin) { e.preventDefault(); onLogin(); }
  };
  const home = (e) => { if (onHome) { e.preventDefault(); onHome(); } };
  const linkStyle = (label) => ({ fontFamily: FONT_DISPLAY, fontSize: 15, fontWeight: label === active ? 700 : 500, color: dark ? (label === active ? "#fff" : "rgba(255,255,255,0.8)") : label === active ? TEXT : BODY, textDecoration: "none", whiteSpace: "nowrap" });
  const entrar = { display: "inline-flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", minHeight: 36, padding: "9px 20px", borderRadius: 8, background: GREEN_SOFT, border: `1px solid ${GREEN_SOFT_BORDER}`, fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 13, color: GREEN, textTransform: "uppercase", textDecoration: "none" };
  const entrarDark = { ...linkStyle(null), fontWeight: 700, color: "#fff", display: "inline-flex", alignItems: "center", minHeight: 44, padding: "0 10px" };
  const ink = dark ? "#fff" : TEXT;
  const line = dark ? "rgba(255,255,255,0.15)" : BORDER;
  const ground = dark ? BRAND_DARK : "#fff";

  return (
    <header className={dark ? "site-dark vda-nav-over" : undefined} style={{ background: dark ? undefined : ground, borderBottom: dark ? "none" : `1px solid ${BORDER}`, position: "relative", zIndex: 20 }}>
      <style>{CSS}</style>
      <div className={dark ? "vda-nav vda-nav-dark" : "vda-nav"} style={{ maxWidth: 1440, margin: "0 auto", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
        <a href="/" onClick={home} style={{ flexShrink: 0 }}>
          <Wordmark white={dark} height={(dark ? 72 : 40) / 1.3} className="vda-nav-logo" />
        </a>
        <nav aria-label="Principal" className="vda-nav-links" style={{ display: "flex", gap: 32, alignItems: "center" }}>
          {items.map(([label, id, href]) => <a key={label} href={href || "/"} onClick={follow(id)} aria-current={label === active && href ? "page" : undefined} style={linkStyle(label)}>{label}</a>)}
        </nav>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <a href="/entrar" onClick={login} className="vda-nav-entrar" style={dark ? entrarDark : entrar}>Entrar</a>
          <span className="vda-nav-long"><DownloadButton small look={dark ? "nav" : undefined} /></span>
          <span className="vda-nav-short"><DownloadButton small label="Baixar" look={dark ? "nav" : undefined} /></span>
          <button ref={toggleRef} type="button" className="vda-nav-menu" aria-label={open ? "Fechar menu" : "Abrir menu"} aria-expanded={open} aria-controls="menu-publico" onClick={() => setOpen((v) => !v)} style={{ width: 44, height: 44, marginRight: -8, alignItems: "center", justifyContent: "center", background: "none", border: "none", padding: 0, cursor: "pointer" }}>
            {open ? <X size={26} color={ink} aria-hidden="true" /> : <Menu size={26} color={ink} aria-hidden="true" />}
          </button>
        </div>
      </div>
      {open && (
        <nav ref={panelRef} id="menu-publico" aria-label="Menu" className="vda-nav-panel" style={{ position: "absolute", top: "100%", left: 0, right: 0, background: ground, borderTop: `1px solid ${line}`, borderBottom: `1px solid ${line}`, padding: dark ? "8px 24px 24px" : "8px 16px 20px", display: "flex", flexDirection: "column" }}>
          {items.map(([label, id, href]) => <a key={label} href={href || "/"} onClick={follow(id)} aria-current={label === active && href ? "page" : undefined} style={{ ...linkStyle(label), fontSize: 16, padding: "14px 4px", borderBottom: `1px solid ${line}` }}>{label}</a>)}
          <a href="/entrar" onClick={login} style={{ ...entrar, minHeight: 45, fontSize: 14, marginTop: 16, ...(dark && { background: "transparent", border: "2px solid rgba(255,255,255,0.45)", borderRadius: 12, color: "#fff", fontSize: 16, textTransform: "none" }) }}>Entrar</a>
        </nav>
      )}
    </header>
  );
}
