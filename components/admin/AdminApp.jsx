"use client";
import { Camera, Check, Compass, Crown, Flag, Globe, Home, Lock, Megaphone, MessageCircle, MoreHorizontal, Route, ShieldCheck, Trophy, User, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Wordmark } from "@/components/ui/Wordmark";
import { useIsMobile } from "@/components/ui/useIsMobile";
import { can, MODULES } from "@/lib/adminModules";
import { supabaseBrowser } from "@/lib/supabase";
import { LinkLanding } from "./LinkLanding";
import { Gate, Login, SecondFactor } from "./Login";
import { ADMIN_CSS, AdminContext, Btn, C, call, Card, linkStyle, mono, Note, Page, txt } from "./ui";
import { findView } from "./views";

const LUCIDE = { house: Home, compass: Compass, crown: Crown, user: User, flag: Flag, comment: MessageCircle, camera: Camera, route: Route, trophy: Trophy, check: Check, megaphone: Megaphone, globe: Globe, users: Users, shieldCheck: ShieldCheck, lock: Lock };
function MenuIcon({ name, color, size = 18 }) {
  const L = LUCIDE[name];
  return L ? <L size={size} color={color} strokeWidth={(1.5 * 24) / size} aria-hidden="true" style={{ flexShrink: 0 }} /> : <Icon name={name} size={size} color={color} />;
}

function SideMenu({ me, active, logout }) {
  const mine = MODULES.filter((m) => can(me.role, m.key));
  return (
    <div className="adm-side" style={{ width: 260, flexShrink: 0, background: C.dark }}>
      <nav aria-label="Painel administrativo" style={{ position: "sticky", top: 0, height: "100dvh", overflowY: "auto", padding: "28px 16px", display: "flex", flexDirection: "column", gap: 2 }}>
        <Link href="/admin" aria-label="Painel" style={{ display: "block", width: 150, flexShrink: 0 }}><Wordmark white height={52} /></Link>
        <p style={mono(11, C.lime)}>Admin</p>
        {[...new Set(mine.map((m) => m.group))].map((g) => (
          <div key={g} role="group" aria-label={g} style={{ display: "flex", flexDirection: "column", gap: 2, marginTop: 10 }}>
            <p aria-hidden="true" style={{ ...mono(11, "#7fb89a"), letterSpacing: "0.08em", paddingBottom: 2 }}>{g}</p>
            {mine.filter((m) => m.group === g).map((m) => {
              const on = m.key === active;
              return <Link key={m.key} href={m.path} aria-current={on ? "page" : undefined} style={{ height: 36, flexShrink: 0, padding: "0 14px", borderRadius: 8, display: "flex", alignItems: "center", gap: 12, textDecoration: "none", background: on ? C.green : undefined, ...txt(14, on ? 700 : 500, on ? "#fff" : "#e2e8f0") }}><MenuIcon name={m.icon} color={on ? "#fff" : "#cbd5e1"} />{m.label}</Link>;
            })}
          </div>
        ))}
        <button type="button" onClick={logout} style={{ ...txt(13, 500, "#e2e8f0"), marginTop: 14, height: 36, flexShrink: 0, background: "none", border: "1px solid rgba(255,255,255,.2)", borderRadius: 8, cursor: "pointer" }}>Sair</button>
      </nav>
    </div>
  );
}

const TABS = [["painel", "/admin", "Painel", "house"], ["moderacao", "/admin/moderacao", "Moderação", "flag"], ["usuarios", "/admin/usuarios", "Usuários", "user"], ["receita", "/admin/receita", "Receita", "crown"]];
function TabBar({ me, active }) {
  const tabs = [...TABS.filter(([key]) => can(me.role, key)), ["mais", "/admin/mais", "Mais"]];
  const here = tabs.some(([k]) => k === active) ? active : "mais";
  return (
    <nav aria-label="Painel administrativo" style={{ position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 20, background: "#fff", borderTop: `1px solid ${C.border}`, display: "flex", justifyContent: "space-around", paddingBottom: "env(safe-area-inset-bottom,0px)" }}>
      {tabs.map(([key, href, label, icon]) => {
        const on = key === here, color = on ? C.green : C.muted;
        return <Link key={key} href={href} aria-current={on ? "page" : undefined} style={{ flex: 1, minHeight: 60, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, textDecoration: "none", ...txt(11, on ? 700 : 500, color) }}>{icon ? <MenuIcon name={icon} color={color} size={22} /> : <MoreHorizontal size={22} color={color} aria-hidden="true" />}{label}</Link>;
      })}
    </nav>
  );
}

function Mais() {
  const row = { ...txt(14, 600), display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 16px", minHeight: 60, textDecoration: "none", background: "none", border: "none", width: "100%", cursor: "pointer", textAlign: "left" };
  return (
    <AdminContext.Consumer>{({ me, logout }) => (
      <Page over="Conta" title="Mais">
        <Card pad={0} gap={0}>
          {[["suporte", "/admin/suporte", "Suporte"], ["sistema", "/admin/sistema", "Alertas do sistema"], ["auditoria", "/admin/auditoria", "Auditoria (leitura)"], ["painel", "/admin/conta", "Minha conta"]].filter(([k]) => can(me.role, k)).map(([, href, label]) => <Link key={href} href={href} style={row}>{label}<span aria-hidden="true">›</span></Link>)}
          <button type="button" onClick={logout} style={{ ...row, color: C.red }}>Sair<span aria-hidden="true">›</span></button>
        </Card>
        <p style={txt(13, 400, C.muted)}>Para gerir estádios, jogos, planos e equipe, use o admin no computador.</p>
      </Page>
    )}</AdminContext.Consumer>
  );
}

const ONLY_DESKTOP = new Set(["estadios", "jogos", "publicacoes", "roteiros", "conquistas", "planos", "pagamentos", "comunicacao", "equipe", "configuracoes"]);

export function AdminApp() {
  const path = usePathname();
  const isMobile = useIsMobile();
  const [status, setStatus] = useState("loading"); // loading | login | mfa | denied | failed | ready
  const [me, setMe] = useState(null);

  const recheck = useCallback(async () => {
    const { data } = await supabaseBrowser().auth.getSession();
    if (!data.session) { setMe(null); return setStatus("login"); }
    try {
      const who = await call("/api/admin/me");
      setMe(who);
      setStatus(who.mfa ? "ready" : "mfa");
    } catch (e) {
      setMe(null);
      setStatus(e.status === 403 ? "denied" : "failed");
    }
    return undefined;
  }, []);
  const landing = path === "/admin/senha";
  useEffect(() => { document.getElementById("app-shell-loader")?.remove(); if (!landing) recheck(); }, [recheck, landing]);

  const logout = useCallback(async () => {
    try { await supabaseBrowser().auth.signOut({ scope: "local" }); } catch { /* segue */ }
    setMe(null);
    setStatus("login");
  }, []);
  const context = useMemo(() => ({ me, recheck, logout }), [me, recheck, logout]);

  let screen;
  if (landing) screen = <LinkLanding />;
  else if (status === "loading") screen = <Gate title="Painel"><p role="status" style={txt(14, 400, C.muted)}>Carregando…</p></Gate>;
  else if (status === "login") screen = <Login onDone={recheck} />;
  else if (status === "mfa") screen = <SecondFactor onDone={recheck} logout={logout} />;
  else if (status !== "ready") screen = (
    <Gate title={status === "denied" ? "403 · Sem acesso" : "Fora do ar"} text={status === "denied" ? "Esta conta não faz parte da equipe do painel, ou o acesso foi desativado." : "Não foi possível conferir o seu acesso agora."}>
      {status === "failed" && <Btn kind="solid" full onClick={recheck}>Tentar de novo</Btn>}
      <Btn full onClick={logout}>Sair e entrar com outra conta</Btn>
    </Gate>
  );
  else {
    const parts = path.replace(/^\/admin\/?/, "").split("/").filter(Boolean).map((p) => { try { return decodeURIComponent(p); } catch { return p; } });
    const key = parts[0] || "painel";
    const View = key === "mais" ? Mais : findView(key, parts);
    const denied = View && MODULES.some((m) => m.key === key) && !can(me.role, key);
    const content = !View ? <Page over="Painel" title="Página não encontrada"><p style={txt(14)}><Link href="/admin" style={linkStyle}>Voltar para o painel</Link></p></Page>
      : denied ? <Page over="403" title="Sem acesso"><Note>O seu papel ({me.roleLabel}) não tem acesso a esta área.</Note></Page>
        : isMobile && ONLY_DESKTOP.has(key) ? <Page over="Painel" title={MODULES.find((m) => m.key === key).label}><Note>Esta área fica no computador. No celular o painel mostra os números, a moderação, os usuários, a receita e o suporte.</Note></Page>
          : <View key={path} id={parts[1]} />;
    screen = isMobile
      ? <div style={{ minHeight: "100dvh", paddingBottom: "calc(env(safe-area-inset-bottom,0px) + 64px)" }}>{content}<TabBar me={me} active={key} /></div>
      : <div style={{ display: "flex", minHeight: "100dvh" }}><SideMenu me={me} active={key} logout={logout} /><div style={{ flex: 1, minWidth: 0 }}>{content}</div></div>;
  }
  return <AdminContext.Provider value={context}><style dangerouslySetInnerHTML={{ __html: ADMIN_CSS }} /><div className="adm" style={{ background: C.bg, minHeight: "100dvh" }}>{screen}</div></AdminContext.Provider>;
}
