"use client";
import { useState } from "react";
import { badgeKind } from "../../lib/achievements";
import { badgeText, badgeTone, badgeXp } from "../../lib/badgeTexts";
import { storyConquista } from "../../lib/storyCards";
import { stampDate } from "../../lib/stamps";
import { BORDER, BG_ALT, BODY, BRAND_DARK, BRAND_LIME, FONT_DISPLAY, FONT_MONO, GREEN, MUTED, TEXT } from "../../lib/tokens";
import { CartaoSheet } from "../compartilhar/CartaoSheet";
import { Button } from "../ui/Button";
import { Janela } from "../ui/Janela";
import { Seal } from "../ui/Seal";

const CSS = `
.vda-selos { display: flex; flex-direction: column; gap: 24px; font-family: ${FONT_DISPLAY}; min-width: 0; }
.vda-selos p, .vda-selos h3 { margin: 0; }
.vda-selos h3 { font-family: ${FONT_MONO}; font-weight: 700; font-size: 12px; line-height: 1.4; text-transform: uppercase; color: ${MUTED}; }
.vda-selos ul { list-style: none; margin: 12px 0 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px; }
.vda-selo { width: 100%; height: 100%; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 16px 8px 14px; background: #fff; border: 1px solid ${BORDER}; border-radius: 12px; cursor: pointer; font: 600 13px/1.3 ${FONT_DISPLAY}; color: ${TEXT}; text-align: center; overflow-wrap: anywhere; }
.vda-selo.off { font-weight: 500; color: ${MUTED}; }
.vda-selo:hover { border-color: ${GREEN}; }
.vda-selos-chips { display: flex; gap: 8px; flex-wrap: wrap; }
.vda-selos-chips button { min-height: 44px; padding: 0 16px; border: 1px solid ${BORDER}; border-radius: 999px; background: #fff; color: ${BODY}; font: 600 14px ${FONT_DISPLAY}; white-space: nowrap; cursor: pointer; }
.vda-selos-chips button[aria-pressed="true"] { background: ${BRAND_LIME}; border-color: ${BRAND_LIME}; color: ${BRAND_DARK}; }
@media (max-width: 768px) {
  .vda-selos { gap: 20px; }
  .vda-selos ul { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  .vda-selo { padding: 12px 4px 10px; font-size: 12px; }
  .vda-selo svg { width: 76px; height: 85px; }
  .vda-selos-chips { flex-wrap: nowrap; overflow-x: auto; margin: 0 -16px; padding: 3px 16px; scrollbar-width: none; }
  .vda-selos-chips::-webkit-scrollbar { display: none; }
}
`;

const pill = (bg, color) => ({ background: bg, color, borderRadius: 999, padding: "5px 12px", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, lineHeight: 1.4, textTransform: "uppercase" });

/** O cartão 9:16 de uma conquista. `category` é o título da categoria. */
export const conquistaCard = (b, category) => storyConquista({ label: b.label, category, icon: badgeKind(category, b.label), tone: badgeTone(category), sub: badgeText(b.id) });

function Selo({ badge, category, size }) {
  const kind = badgeKind(category, badge.label);
  // Sem símbolo próprio, o selo bloqueado mostra o cadeado e o desbloqueado, o estádio.
  return <Seal tone={badge.unlocked ? badgeTone(category) : "locked"} icon={kind === "award" || (kind === "stadium" && !badge.unlocked) ? undefined : kind} label={badge.label} size={size} />;
}

function Detalhe({ badge, category, onShare, onClose }) {
  const xp = badgeXp(badge.id);
  const date = badge.unlocked && badge.detail ? stampDate(new Date(badge.detail).toISOString()) : null;
  return (
    <Janela sheet width={480} title={badge.unlocked ? "Conquista desbloqueada" : "Conquista bloqueada"} onClose={onClose} footer={<>{badge.unlocked && <Button fullWidth onClick={onShare}>Compartilhar nos Stories</Button>}<Button variant="secondaryMuted" fullWidth onClick={onClose}>Fechar</Button></>}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center" }}>
        <Selo badge={badge} category={category} size={176} />
        <p style={{ margin: "8px 0 0", fontWeight: 800, fontSize: 28, lineHeight: 1.2, color: TEXT, overflowWrap: "anywhere" }}>{badge.label}</p>
        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: MUTED, maxWidth: 360 }}>{badge.unlocked ? "" : "Como desbloquear: "}{badgeText(badge.id)}</p>
        {(xp > 0 || date) && <p style={{ margin: 0, display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>{xp > 0 && <span style={pill(BRAND_LIME, BRAND_DARK)}>+{xp} XP</span>}{date && <span style={pill(BG_ALT, BODY)}>{date}</span>}</p>}
      </div>
    </Janela>
  );
}

/** Os selos por categoria, com filtro; tocar em um abre o detalhe. Usado em Conquistas e nível e na aba Conquistas do perfil. */
export function Selos({ categories }) {
  const [filter, setFilter] = useState(null);
  const [open, setOpen] = useState(null); // { badge, category }
  const [sharing, setSharing] = useState(false);
  const shown = filter ? categories.filter((c) => c.title === filter) : categories;
  return (
    <div className="vda-selos">
      <style>{CSS}</style>
      <div role="group" aria-label="Categoria" className="vda-selos-chips">
        {[null, ...categories.map((c) => c.title)].map((t) => <button key={t || "todas"} type="button" aria-pressed={filter === t} onClick={() => setFilter(t)}>{t || "Todas"}</button>)}
      </div>
      {shown.map((c) => (
        <section key={c.title} aria-label={c.title}>
          <h3>{c.title}</h3>
          <ul>
            {c.badges.map((b) => (
              <li key={b.id}>
                <button type="button" className={`vda-selo${b.unlocked ? "" : " off"}`} aria-label={`${b.label}: ${b.unlocked ? "desbloqueada" : "bloqueada"}. Ver detalhes`} onClick={() => setOpen({ badge: b, category: c.title })}>
                  <Selo badge={b} category={c.title} size={96} />
                  <span>{b.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {open && <Detalhe {...open} onShare={() => setSharing(true)} onClose={() => setOpen(null)} />}
      {open && sharing && <CartaoSheet title="Compartilhar conquista" card={conquistaCard(open.badge, open.category)} onClose={() => setSharing(false)} />}
    </div>
  );
}

/** Total de selos e quantos já foram desbloqueados. */
export const contaSelos = (categories) => {
  const all = categories.flatMap((c) => c.badges);
  return { total: all.length, done: all.filter((b) => b.unlocked).length };
};
