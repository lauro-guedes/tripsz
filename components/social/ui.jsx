"use client";
import { useEffect, useState } from "react";
import { ArrowLeft, Bell } from "lucide-react";
import { useAuthedUser } from "../jogos/acompanhantes/useAcompanhantes";
import { SheetHandle, useBodyLock } from "../jogos/acompanhantes/ui";
import { useSheetDrag } from "../jogos/acompanhantes/useSheetDrag";
import { AuthedFooter } from "../nav/AuthedFooter";
import { AuthedNav } from "../nav/AuthedNav";
import { press } from "../ui/press";
import { useIsMobile } from "../ui/useIsMobile";
import { Wordmark } from "../ui/Wordmark";
import { isNativeApp } from "../../lib/nativeApp";
import { fetchCompanionRequests } from "../../lib/companionsClient";
import { getSocialNotifications } from "../../lib/socialClient";
import { text } from "../convite/ConviteUi";
import { initialsOf } from "../../lib/social";
import { BG, BORDER, FONT_DISPLAY, GREEN, GREEN_BG, GREEN_DARK, MUTED, TEXT } from "../../lib/tokens";

export const MAX_W = 480; // largura das telas sociais (desenhadas pro celular); no computador ficam centralizadas

/**
 * Casca das telas sociais: uma coluna de celular no meio (`wide`: a tela cuida da própria largura). `active`: o item aceso do menu. No SITE tem a navegação do topo; no APP não (cada tela desenha o próprio
 * cabeçalho: marca + sino no Início, "voltar + título" nas outras) e a navegação é a barra de baixo.
 */
export function SocialShell({ onNavigate, onLogout, active = "perfil", wide = false, children }) {
  const user = useAuthedUser();
  const native = isNativeApp();
  return (
    <div style={{ background: BG, width: "100%", minHeight: "100vh" }}>
      {!native && <AuthedNav active={active} userName={user.name} userAvatar={user.avatar} onNavigate={onNavigate} onLogout={onLogout} />}
      {wide ? <main>{children}</main> : <div style={{ maxWidth: MAX_W, margin: "0 auto", width: "100%", background: BG }}>{children}</div>}
      <AuthedFooter />
    </div>
  );
}

/** Foto da pessoa; sem foto, as iniciais num círculo verde. */
export function Avatar({ url, name, size = 44, ring = false }) {
  const base = { width: size, height: size, borderRadius: 999, flexShrink: 0, overflow: "hidden", background: GREEN, display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", border: ring ? "4px solid #fff" : "none" };
  return (
    <div style={base} data-testid="avatar">
      {url ? <img src={url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: Math.round(size * 0.36), color: "#fff", margin: 0, lineHeight: 1 }}>{initialsOf(name)}</p>}
    </div>
  );
}

/** Abas de texto (Posts, Check-ins...). */
export function Tabs({ tabs, value, onChange, label = "Abas" }) {
  return (
    <div role="tablist" aria-label={label} style={{ display: "flex", gap: 4, overflowX: "auto", borderBottom: `1px solid ${BORDER}`, background: "#fff" }}>
      {tabs.map((t) => {
        const on = t.id === value;
        return (
          <div key={t.id} {...press(() => onChange(t.id), { role: "tab" })} aria-selected={on} style={{ padding: "14px 16px", cursor: "pointer", whiteSpace: "nowrap", borderBottom: `2px solid ${on ? GREEN : "transparent"}`, flex: "1 0 auto", textAlign: "center" }}>
            <p style={{ fontFamily: FONT_DISPLAY, fontWeight: on ? 700 : 500, fontSize: 14, color: on ? GREEN : MUTED, margin: 0 }}>{t.label}{t.count != null ? <span style={{ fontWeight: 500, color: MUTED }}> ({t.count})</span> : null}</p>
          </div>
        );
      })}
    </div>
  );
}

/** Botão pequeno (Seguir, Seguindo, Aceitar...). `kind`: solid (verde) | outline. */
export function SmallBtn({ kind = "solid", onClick, disabled, children, label }) {
  const solid = kind === "solid";
  const soft = kind === "soft"; // verde claro, sem borda
  return (
    <div {...press(disabled ? undefined : onClick)} aria-label={label} aria-disabled={!!disabled} style={{ background: solid ? GREEN : soft ? GREEN_BG : "#fff", border: `1px solid ${solid ? GREEN : soft ? "transparent" : BORDER}`, borderRadius: 999, padding: "9px 20px", cursor: disabled ? "default" : "pointer", opacity: disabled ? 0.6 : 1, whiteSpace: "nowrap", display: "inline-flex", alignItems: "center", gap: 6 }}>
      <p style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 13, color: solid ? "#fff" : soft ? GREEN_DARK : TEXT, margin: 0 }}>{children}</p>
    </div>
  );
}

export function Chip({ on, onClick, children }) {
  return (
    <div {...press(onClick)} aria-pressed={!!on} style={{ border: `1px solid ${on ? GREEN : BORDER}`, background: on ? GREEN_BG : "#fff", borderRadius: 999, padding: "9px 16px", cursor: "pointer" }}>
      <p style={{ fontFamily: FONT_DISPLAY, fontWeight: on ? 700 : 500, fontSize: 13, color: on ? GREEN_DARK : TEXT, margin: 0 }}>{children}</p>
    </div>
  );
}

export function EmptyState({ title, body }) {
  return (
    <div style={{ padding: "40px 24px", textAlign: "center", display: "flex", flexDirection: "column", gap: 6 }}>
      <p style={text(15, TEXT, { fontWeight: 700 })}>{title}</p>
      {body && <p style={text(13, MUTED)}>{body}</p>}
    </div>
  );
}

/** Folha de baixo (celular) / janela no meio (computador), com alça e travando a página de fundo. */
/** Altura do teclado coberta sobre a tela (visualViewport): 0 quando o aparelho já redimensiona a página sozinho. */
export function useKeyboardInset() {
  const [inset, setInset] = useState(0);
  useEffect(() => {
    const vv = typeof window !== "undefined" ? window.visualViewport : null;
    if (!vv) return undefined;
    const update = () => setInset(Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)));
    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => { vv.removeEventListener("resize", update); vv.removeEventListener("scroll", update); };
  }, []);
  return inset;
}

export function Sheet({ title, onClose, children }) {
  const isMobile = useIsMobile();
  const keyboard = useKeyboardInset(); // a folha sobe junto com o teclado: o campo de texto fica sempre visível
  useBodyLock();
  const { dragY, dragging, dragProps } = useSheetDrag(onClose);
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 1100, background: "rgba(15,23,42,0.6)", display: "flex", alignItems: isMobile ? "flex-end" : "center", justifyContent: "center", padding: isMobile ? 0 : 24, paddingBottom: isMobile ? keyboard : 24, overscrollBehavior: "contain" }}>
      <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} style={{ background: "#fff", width: "100%", maxWidth: isMobile ? "100%" : 440, borderRadius: isMobile ? "20px 20px 0 0" : 16, maxHeight: keyboard ? `calc(100% - ${keyboard > 0 ? 12 : 0}px)` : "88vh", overflowY: "auto", boxSizing: "border-box", transform: dragY ? `translateY(${dragY}px)` : undefined, transition: dragging ? "none" : "transform 0.2s ease" }}>
        {isMobile && <SheetHandle onClose={onClose} dragProps={dragProps} />}
        <div style={{ padding: isMobile ? "8px 20px 24px" : 24, display: "flex", flexDirection: "column", gap: 14 }}>
          <p style={text(18, TEXT, { fontWeight: 700 })}>{title}</p>
          {children}
        </div>
      </div>
    </div>
  );
}

/** Cabeçalho "voltar + título" das telas internas. Sem `onBack`, só o título. */
export function ScreenHeader({ title, onBack, right = null }) {
  return (
    <div style={{ display: "flex", alignItems: "center", padding: "14px 16px", background: BG }}>
      <div style={{ width: 40 }}>
        {onBack && <div {...press(onBack)} aria-label="Voltar" style={{ width: 40, height: 40, display: "flex", alignItems: "center", cursor: "pointer" }}><ArrowLeft size={24} color={TEXT} /></div>}
      </div>
      <h1 style={{ flex: 1, textAlign: "center", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 17, color: TEXT, margin: 0 }}>{title}</h1>
      <div style={{ width: 40, display: "flex", justifyContent: "flex-end" }}>{right}</div>
    </div>
  );
}

/** Cabeçalho do Início no APP: a marca "Vou de Arquibancada" e o sino das notificações. */
export function BrandHeader({ onBell }) {
  const [count, setCount] = useState(0); // avisos de jogo + curtidas, comentários e seguidores novos
  useEffect(() => {
    let alive = true;
    const load = () => Promise.all([fetchCompanionRequests(), getSocialNotifications()]).then(([c, soc]) => {
      if (alive) setCount((c && c.ok ? (c.requests || []).length : 0) + (soc && soc.ok ? soc.unread || 0 : 0));
    }).catch(() => {});
    load();
    window.addEventListener("tripsz:notifs", load);
    return () => { alive = false; window.removeEventListener("tripsz:notifs", load); };
  }, []);
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 16px", height: 56, boxSizing: "border-box", background: "#fff" }}>
      <Wordmark height={24} />
      <div role="button" aria-label="Notificações" onClick={onBell} style={{ position: "relative", width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
        <Bell size={22} color={TEXT} />
        {count > 0 && <span style={{ position: "absolute", top: 2, right: 2, background: "#ef4444", color: "#fff", border: "2px solid #fff", borderRadius: 999, minWidth: 18, height: 18, padding: "0 4px", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 10, lineHeight: 1 }}>{count > 9 ? "9+" : count}</span>}
      </div>
    </div>
  );
}
