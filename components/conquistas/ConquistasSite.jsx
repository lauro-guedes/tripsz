"use client";
import { Check } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { authFetch } from "../../lib/authFetch";
import { loadBadgeContext } from "../../lib/badgeContext";
import { XP_TIERS, computeTier } from "../../lib/fanLevels";
import { GAMES_CHANGED_EVENT, notifyGamesChanged } from "../../lib/gamesEvents";
import { storyNivel } from "../../lib/storyCards";
import { supabaseBrowser } from "../../lib/supabase";
import { BG, BG_ALT, BORDER, FONT_MONO, GREEN, GREEN_SOFT, MUTED, TEXT } from "../../lib/tokens";
import { XP, totalXp } from "../../lib/xpRules";
import { CartaoSheet } from "../compartilhar/CartaoSheet";
import { CompartilharPerfil } from "../compartilhar/CompartilharPerfil";
import { computeBadgeCategories } from "../conta/MinhasConquistas";
import { EmptyBox, ErrorNote } from "../jogos/siteKit";
import { LevelCard } from "../social/LevelCard";
import { Tela } from "../social/TelaSite";
import { num } from "../social/useMyPassport";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Loading } from "../ui/Loading";
import { useIsMobile } from "../ui/useIsMobile";
import { Selos, contaSelos } from "./Selos";

const CSS = `
.vda-cq { display: flex; flex-direction: column; gap: 24px; min-width: 0; }
.vda-cq ul, .vda-cq ol, .vda-cq dl { list-style: none; margin: 0; padding: 0; }
.vda-cq-top { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; align-items: start; }
.vda-cq-level { display: flex; flex-direction: column; gap: 12px; }
.vda-cq-xp { margin-top: 12px !important; display: flex; flex-direction: column; gap: 10px; }
.vda-cq-xp li { display: flex; justify-content: space-between; gap: 12px; font-size: 14px; line-height: 1.4; color: ${MUTED}; }
.vda-cq-xp b { font-family: ${FONT_MONO}; font-size: 13px; color: ${GREEN}; white-space: nowrap; }
.vda-cq-steps { margin-top: 16px !important; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 12px; }
.vda-cq-steps li { box-sizing: border-box; padding: 14px; background: ${BG}; border: 1px solid ${BORDER}; border-radius: 12px; }
.vda-cq-steps li[aria-current] { background: ${GREEN_SOFT}; border-color: ${GREEN}; }
.vda-cq-steps b { display: block; font-size: 15px; line-height: 1.35; color: ${TEXT}; }
.vda-cq-steps small { display: block; margin-top: 2px; font-size: 13px; line-height: 1.4; color: ${MUTED}; }
.vda-cq-step-icon, .vda-cq-perk, .vda-cq-now, .vda-cq-progress { display: none !important; }
.vda-cq-pass { display: flex; gap: 32px; align-items: center; justify-content: space-between; }
.vda-cq-nums { display: flex; gap: 32px; }
.vda-cq-nums dt { font-size: 13px; line-height: 1.4; color: ${MUTED}; }
.vda-cq-nums dd { margin: 0; font-weight: 800; font-size: 26px; line-height: 1.2; color: ${GREEN}; }
.vda-cq-nums > div { display: flex; flex-direction: column-reverse; }
.vda-cq-share { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; text-align: right; }
@media (max-width: 1000px) {
  .vda-cq-steps { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .vda-cq-pass { flex-direction: column; align-items: stretch; gap: 20px; }
  .vda-cq-share { align-items: stretch; text-align: left; }
}
@media (max-width: 768px) {
  .vda-cq { gap: 16px; }
  .vda-cq-top { grid-template-columns: minmax(0, 1fr); gap: 16px; }
  .vda-cq.nivel .vda-cq-seals, .vda-cq.nivel .vda-cq-pass, .vda-cq.selos .vda-cq-top, .vda-cq.selos .vda-cq-ladder { display: none; }
  .vda-cq.selos .vda-cq-progress { display: block !important; }
  .vda-cq-ladder, .vda-cq-seals { padding: 0; border: none; background: none; border-radius: 0; }
  .vda-cq-seals > h2, .vda-cq-seals > p { display: none; }
  .vda-cq-steps { grid-template-columns: minmax(0, 1fr); gap: 8px; margin-top: 12px !important; }
  .vda-cq-steps li { display: flex; gap: 12px; align-items: center; background: #fff; padding: 12px; }
  .vda-cq-steps li > span:nth-child(2) { flex: 1; min-width: 0; }
  .vda-cq-step-icon { display: flex !important; width: 40px; height: 40px; border-radius: 20px; flex-shrink: 0; align-items: center; justify-content: center; }
  .vda-cq-perk { display: block !important; }
  .vda-cq-now { display: block !important; font-family: ${FONT_MONO}; font-weight: 700; font-size: 11px; color: ${GREEN}; }
  .vda-cq-nums { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
}
`;

const GANHOS = [["Jogo registrado", XP.game], ["Estádio novo", XP.stadium], ["País novo", XP.country], ["Conquista desbloqueada", XP.achievement]];

/** Link público do Passaporte (/u/...): só existe depois que a pessoa pede para gerar. */
function usePublicLink() {
  const [link, setLink] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const toUrl = (slug) => `${window.location.origin}/u/${slug}`;
  useEffect(() => {
    let alive = true;
    (async () => {
      const supabase = supabaseBrowser();
      const { data } = await supabase.auth.getUser();
      if (!data?.user) return;
      const { data: row } = await supabase.from("public_profiles").select("slug").eq("user_id", data.user.id).maybeSingle();
      if (alive && row?.slug) setLink(toUrl(row.slug));
    })().catch(() => {});
    return () => { alive = false; };
  }, []);
  const generate = async () => {
    setBusy(true);
    setError(null);
    try {
      const { data } = await supabaseBrowser().auth.getUser();
      const res = await authFetch("/api/profile/get-or-create-slug", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userId: data.user?.id, name: data.user?.user_metadata?.name }) });
      const d = await res.json();
      if (!res.ok) throw new Error();
      setLink(toUrl(d.slug));
      notifyGamesChanged(); // pode desbloquear a conquista "Perfil Compartilhado"
      return true;
    } catch {
      setError("Não foi possível gerar o link agora. Tente de novo.");
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { link, busy, error, generate };
}

/** Conquistas e nível no site. No computador é uma página só; no celular, `focus` escolhe a tela: "selos" (Conquistas) ou "nivel" (Nível de torcedor). */
export function ConquistasSite({ focus = "selos", onNavigate, onLogout }) {
  const isMobile = useIsMobile();
  const [ctx, setCtx] = useState(null);
  const [failed, setFailed] = useState(false);
  const [sheet, setSheet] = useState(null); // "nivel" | "perfil"
  const pub = usePublicLink();

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const c = await loadBadgeContext();
      if (c) setCtx(c);
      else setFailed(true);
    } catch { setFailed(true); }
  }, []);
  useEffect(() => {
    load();
    window.addEventListener(GAMES_CHANGED_EVENT, load);
    return () => window.removeEventListener(GAMES_CHANGED_EVENT, load);
  }, [load]);

  const title = !isMobile ? "Conquistas e nível" : focus === "nivel" ? "Nível de torcedor" : "Conquistas";
  const page = (children) => <Tela wide="full" active={focus === "nivel" ? "nivel" : "conquistas"} title={title} onClose={() => onNavigate("perfil")} onNavigate={onNavigate} onLogout={onLogout}><style>{CSS}</style>{children}</Tela>;
  if (!ctx) return page(failed ? <EmptyBox title="Não foi possível carregar" text="Confira a conexão e tente de novo."><Button onClick={load}>Tentar de novo</Button></EmptyBox> : <Loading text="Carregando suas conquistas..." compact />);

  const xp = totalXp(ctx.allGames);
  const tier = computeTier(xp);
  const categories = computeBadgeCategories(ctx);
  const { total, done } = contaSelos(categories);
  const nums = [["estádios", ctx.stadiumsSet.size], ["países", ctx.countriesSet.size], ["jogos", ctx.allGames.length], ["competições", new Set(ctx.allGames.map((g) => g.competition).filter(Boolean)).size]];

  return page(
    <div className={`vda-cq ${focus === "nivel" ? "nivel" : "selos"}`}>
      <div className="vda-cq-top">
        <div className="vda-cq-level">
          <LevelCard level={tier.name} xp={xp} />
          <Button variant="secondary" fullWidth onClick={() => setSheet("nivel")}>Compartilhar meu nível</Button>
        </div>
        <section className="vda-jg-card" aria-label="Como ganhar XP">
          <h2>Como ganhar XP</h2>
          <ul className="vda-cq-xp">{GANHOS.map(([name, v]) => <li key={name}>{name}<b>+{v} XP</b></li>)}</ul>
          <p className="vda-jg-text" style={{ marginTop: 12, fontSize: 13 }}>As conquistas que rendem XP são 5 Estádios, 3 Países e Champions League.</p>
        </section>
      </div>
      <section className="vda-jg-card vda-cq-ladder" aria-label="Escada de níveis">
        <h2>Escada de níveis</h2>
        <ol className="vda-cq-steps">
          {XP_TIERS.map((t) => {
            const now = t.level === tier.level;
            const past = t.level < tier.level;
            return (
              <li key={t.level} aria-current={now ? "step" : undefined}>
                <span className="vda-cq-step-icon" style={{ background: now || past ? GREEN : BG_ALT }}>{past ? <Check size={20} color="#fff" aria-hidden="true" /> : <Icon name={t.icon} size={20} color={now ? "#fff" : MUTED} />}</span>
                <span>
                  <span className="vda-jg-label" style={{ color: GREEN }}>Nível {t.level}</span>
                  <b>{t.name}</b>
                  <small>{t.max === Infinity ? `${num(t.min)} XP ou mais` : `${num(t.min)} a ${num(t.max)} XP`}</small>
                  <small className="vda-cq-perk">{t.perk}</small>
                </span>
                {now && <span className="vda-cq-now">ATUAL</span>}
              </li>
            );
          })}
        </ol>
      </section>
      <section className="vda-jg-card vda-cq-progress" aria-label="Progresso das conquistas">
        <p style={{ display: "flex", justifyContent: "space-between", gap: 12, fontWeight: 700, fontSize: 15, color: TEXT }}>{done} de {total} conquistas<span style={{ color: GREEN }}>{num(xp)} XP</span></p>
        <div style={{ marginTop: 10, height: 8, borderRadius: 4, background: BORDER, overflow: "hidden" }}><div style={{ width: `${(done / total) * 100}%`, height: "100%", background: GREEN }} /></div>
      </section>
      <section className="vda-jg-card vda-cq-pass" aria-label="Seu Passaporte de Estádios">
        <dl className="vda-cq-nums">{nums.map(([name, v]) => <div key={name}><dt>{name}</dt><dd>{num(v)}</dd></div>)}</dl>
        <div className="vda-cq-share">
          <p className="vda-jg-text">{pub.link ? "Sua página pública reúne jogos, estádios e conquistas." : "Gere uma página pública com seus jogos, estádios e conquistas."}</p>
          {pub.link ? <Button onClick={() => setSheet("perfil")}>Compartilhar perfil</Button> : <Button disabled={pub.busy} onClick={pub.generate}>{pub.busy ? "Gerando..." : "Gerar perfil público"}</Button>}
          <ErrorNote>{pub.error}</ErrorNote>
        </div>
      </section>
      <section className="vda-jg-card vda-cq-seals" aria-label="Seus selos">
        <h2>Seus selos</h2>
        <p className="vda-jg-text" style={{ margin: "4px 0 16px" }}>{done} {done === 1 ? "desbloqueado" : "desbloqueados"} · {total - done} para desbloquear</p>
        <Selos categories={categories} />
      </section>
      {sheet === "nivel" && <CartaoSheet title="Compartilhar nível" card={storyNivel({ level: tier.level, name: tier.name, xp })} onClose={() => setSheet(null)} />}
      {sheet === "perfil" && <CompartilharPerfil mine url={pub.link} text="Olha o meu Passaporte de Estádios no Vou de Arquibancada: estádios visitados, jogos e conquistas." onClose={() => setSheet(null)} />}
    </div>
  );
}
