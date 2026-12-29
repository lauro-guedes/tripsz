"use client";
import { Check, ChevronDown, Route, ShieldCheck, Trophy } from "lucide-react";
import { useEffect, useState } from "react";
import { DIFFS, PROFILES, STATS, STEPS } from "../../lib/landingContent";
import { LANDING_FAQS } from "../../lib/landingFaqs";
import { BG, BG_ALT, BODY, BORDER, FONT_DISPLAY, FONT_MONO, GREEN, GREEN_SOFT, MUTED, PALETTE_GREEN, TEXT } from "../../lib/tokens";
import { AuthedFooter } from "../nav/AuthedFooter";
import { TopNavPublic } from "../nav/TopNavPublic";
import { DownloadButton, StoreBadges } from "../site/ComingSoon";
import { SCROLL_TARGET_KEY } from "../site/scrollTarget";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Icon, iconStroke } from "../ui/Icon";
import { SIDE_PADDING, useBreakpoint } from "../ui/useIsMobile";
import { PassportCollage, StampMural } from "./PassportShowcase";
import { Plans } from "./Plans";

export const PHOTO_STADIUM = "/foto-estadio.jpg";

const ui = (size, color, weight = 400, lineHeight = 1.5) => ({ fontFamily: FONT_DISPLAY, fontWeight: weight, fontSize: size, lineHeight, color, margin: 0 });
const LUCIDE = { trophy: Trophy, route: Route };

function StepIcon({ name, size }) {
  const Lucide = LUCIDE[name];
  return Lucide ? <Lucide size={size} color={TEXT} strokeWidth={iconStroke(size)} aria-hidden="true" /> : <Icon name={name} size={size} color={TEXT} />;
}

/** Faixa de página inteira com o conteúdo centralizado em até 1280 px. */
function Section({ id, bp, background, gap, padY, children, style }) {
  const mobile = bp === "mobile";
  return (
    <section id={id} style={{ position: "relative", background, padding: `${padY ?? (mobile ? 48 : bp === "tablet" ? 72 : 100)}px ${SIDE_PADDING[bp]}px`, overflowX: "clip", ...style }}>
      <div style={{ position: "relative", maxWidth: 1280, margin: "0 auto", display: "flex", flexDirection: "column", gap: mobile ? 24 : gap ?? 64 }}>{children}</div>
    </section>
  );
}

function SectionHead({ bp, badge, gold, title, subtitle, width = 900 }) {
  const mobile = bp === "mobile";
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: mobile ? 12 : 16, alignItems: mobile ? "flex-start" : "center", textAlign: mobile ? "left" : "center", maxWidth: width, alignSelf: mobile ? "stretch" : "center" }}>
      <Badge gold={gold}>{badge}</Badge>
      <h2 style={ui(mobile ? 26 : 40, TEXT, 700, 1.2)}>{title}</h2>
      {subtitle && <p style={ui(mobile ? 15 : 18, BODY)}>{subtitle}</p>}
    </div>
  );
}

function PhotoBackground({ src }) {
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
      <img src={src} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      <div style={{ position: "absolute", inset: 0, background: "rgba(248,250,252,0.9)" }} />
    </div>
  );
}

function CheckinCard({ mobile }) {
  return (
    <div style={{ position: "absolute", left: mobile ? 12 : -32, bottom: mobile ? 12 : 24, background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 12, padding: mobile ? "10px 16px 10px 12px" : "14px 20px 14px 16px", display: "flex", gap: mobile ? 10 : 12, alignItems: "center" }}>
      <span style={{ display: "flex", background: PALETTE_GREEN[400], borderRadius: 999, padding: mobile ? 8 : 10 }}><Check size={mobile ? 16 : 20} color={TEXT} aria-hidden="true" /></span>
      <div>
        <p style={ui(mobile ? 13 : 15, TEXT, 700, 1.3)}>Check-in confirmado</p>
        <p style={{ ...ui(mobile ? 11 : 12, GREEN, 700, 1.3), fontFamily: FONT_MONO }}>Maracanã · +300 XP</p>
      </div>
    </div>
  );
}

function Faq({ mobile }) {
  const [open, setOpen] = useState(0);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: mobile ? 12 : 16, width: "100%", maxWidth: 878, margin: "0 auto" }}>
      {LANDING_FAQS.map(([q, a], i) => {
        const isOpen = open === i;
        return (
          <div key={q} style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 12 }}>
            <h3 style={{ margin: 0 }}>
              <button type="button" aria-expanded={isOpen} aria-controls={`faq-${i}`} onClick={() => setOpen(isOpen ? null : i)} style={{ ...ui(mobile ? 16 : 18, TEXT, 700, 1.3), width: "100%", boxSizing: "border-box", padding: mobile ? 16 : 24, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, background: "none", border: "none", textAlign: "left", cursor: "pointer" }}>
                {q}
                <ChevronDown size={18} color={MUTED} aria-hidden="true" style={{ transform: isOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s", flexShrink: 0 }} />
              </button>
            </h3>
            <div id={`faq-${i}`} hidden={!isOpen} style={{ padding: mobile ? "0 16px 16px" : "0 24px 24px" }}>
              <p style={ui(mobile ? 14 : 15, BODY)}>{a}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function LandingPage({ onStart, onSubscribe, onLogin }) {
  const bp = useBreakpoint();
  const mobile = bp === "mobile";
  const desktop = bp === "desktop";

  // Quem veio do menu ou do rodapé de outra página chega com um alvo guardado:
  // uma seção para rolar até ela, ou "entrar" para abrir o login.
  useEffect(() => {
    const target = sessionStorage.getItem(SCROLL_TARGET_KEY);
    if (!target) return;
    sessionStorage.removeItem(SCROLL_TARGET_KEY);
    if (target === "entrar") { onLogin?.(); return; }
    if (target === "roteiro") { onStart?.(); return; }
    // Pequeno atraso pra garantir que a seção já foi renderizada.
    setTimeout(() => document.getElementById(target)?.scrollIntoView({ behavior: "smooth" }), 100);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const goToSection = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  const card = { background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 12, boxSizing: "border-box", minWidth: 0 };
  const lastWide = (i, n) => (bp === "tablet" && i === n - 1 && n % 2 ? { gridColumn: "1 / -1" } : null); // sem cartão sozinho na linha
  const columns = (n) => ({ display: "grid", gridTemplateColumns: mobile ? "1fr" : desktop ? `repeat(${n}, minmax(0, 1fr))` : "repeat(2, minmax(0, 1fr))", gap: mobile ? 16 : 32 });

  return (
    <div style={{ background: BG, width: "100%" }}>
      <TopNavPublic onLogin={onLogin} onHome={() => window.scrollTo({ top: 0, behavior: "smooth" })} onNavItem={goToSection} active="Como funciona" />

      <main>
        <section style={{ position: "relative", overflow: "hidden", padding: `${mobile ? 40 : desktop ? 100 : 72}px ${SIDE_PADDING[bp]}px` }}>
          <PhotoBackground src={PHOTO_STADIUM} />
          <div style={{ position: "relative", maxWidth: 1280, margin: "0 auto", display: "flex", flexDirection: mobile ? "column" : "row", gap: mobile ? 20 : 64, alignItems: mobile ? "stretch" : "center" }}>
            <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: mobile ? 20 : desktop ? 32 : 24, alignItems: "flex-start" }}>
              <Badge>A arquibancada é sua</Badge>
              <h1 style={{ ...ui(mobile ? 34 : desktop ? "clamp(48px, 4.45vw, 64px)" : 42, TEXT, 700, mobile ? 1.12 : 1.05), letterSpacing: "-0.02em" }}>Colecione estádios. Compartilhe cada jogo.</h1>
              <p style={ui(mobile ? 16 : desktop ? 22 : 18, BODY)}>{mobile ? "Registre os jogos que você viu, ganhe XP e conquistas, monte roteiros e mostre sua jornada no app e nas redes." : "Registre os jogos que você viu, ganhe XP e conquistas, monte roteiros em torno das partidas e mostre sua jornada para os amigos, no app e nas redes sociais."}</p>
              <div style={{ display: "flex", flexDirection: mobile ? "column" : "row", flexWrap: "wrap", gap: mobile ? 20 : 16, width: "100%" }}>
                <DownloadButton fullWidth={mobile} />
                <Button variant={mobile ? "secondary" : "secondaryMuted"} fullWidth={mobile} onClick={() => goToSection("como-funciona")} style={mobile ? undefined : { border: `1px solid ${BORDER}`, color: TEXT }}>Ver como funciona</Button>
              </div>
              <StoreBadges />
            </div>
            <div style={{ position: "relative", width: mobile ? "100%" : desktop ? "42.2%" : "44%", maxWidth: mobile ? undefined : 540, height: mobile ? 220 : desktop ? 420 : 340, flexShrink: 0 }}>
              <img src={PHOTO_STADIUM} alt="Estádio lotado à noite, visto da arquibancada" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: mobile ? 12 : 16, display: "block" }} />
              <CheckinCard mobile={mobile} />
            </div>
          </div>
        </section>

        <Section id="como-funciona" bp={bp} background={BG_ALT}>
          <SectionHead bp={bp} badge="O caminho até a arquibancada" title="Do ingresso ao carimbo" />
          <div style={columns(3)}>
            {STEPS.map((s, i) => (
              <div key={s.n} style={{ ...card, ...lastWide(i, STEPS.length), padding: mobile ? 24 : 40, display: "flex", flexDirection: "column", gap: mobile ? 14 : 24 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ ...ui(16, GREEN, 700), fontFamily: FONT_MONO }}>{s.n}</span>
                  <StepIcon name={s.icon} size={mobile ? 22 : 24} />
                </div>
                <h3 style={ui(mobile ? 19 : 22, TEXT, 700, 1.25)}>{s.title}</h3>
                <p style={ui(mobile ? 15 : 16, BODY)}>{s.body}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section bp={bp} background={BG} padY={mobile ? 32 : 48} style={{ borderTop: `1px solid ${BORDER}`, borderBottom: `1px solid ${BORDER}` }}>
          <dl style={{ display: "grid", gridTemplateColumns: mobile ? "1fr 1fr" : "repeat(4, 1fr)", gap: 20, margin: 0 }}>
            {STATS.map(([n, label]) => (
              <div key={label} style={{ display: "flex", flexDirection: "column-reverse", alignItems: "center", gap: 8, textAlign: "center" }}>
                <dt style={{ ...ui(mobile ? 10 : 12, MUTED, 700, 1.3), fontFamily: FONT_MONO, textTransform: "uppercase" }}>{label}</dt>
                <dd style={ui(mobile ? 30 : 40, GREEN, 700, 1.2)}>{n}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section id="diferenciais" bp={bp} background={BG_ALT}>
          <div style={{ display: "flex", flexDirection: desktop ? "row" : "column", gap: desktop ? 80 : 24 }}>
            <div style={{ width: desktop ? "39%" : "100%", flexShrink: 0, display: "flex", flexDirection: "column", gap: mobile ? 12 : 24, alignItems: "flex-start" }}>
              <Badge>Alma de torcedor</Badge>
              <h2 style={ui(mobile ? 26 : 40, TEXT, 700, 1.15)}>Feito para quem vive o jogo na arquibancada</h2>
              <p style={ui(mobile ? 15 : 18, BODY, 400, 1.6)}>Um app só para registrar, colecionar e compartilhar. Sem planilha, sem print solto: cada jogo vira memória e cada conquista vira um card pronto para as redes.</p>
              {!mobile && <Button variant="outline" onClick={() => goToSection("como-funciona")}>Ver como funciona</Button>}
            </div>
            <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: mobile ? 12 : 24 }}>
              {DIFFS.map(([title, body]) => (
                <div key={title} style={{ ...card, borderRadius: mobile ? 12 : 8, padding: mobile ? 16 : 24, display: "flex", gap: mobile ? 14 : 20 }}>
                  <span style={{ width: mobile ? 34 : 40, height: mobile ? 34 : 40, borderRadius: 999, background: PALETTE_GREEN[400], flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}><ShieldCheck size={mobile ? 18 : 20} color={TEXT} aria-hidden="true" /></span>
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <h3 style={ui(mobile ? 16 : 18, TEXT, 700, 1.3)}>{title}</h3>
                    <p style={ui(mobile ? 14 : 15, BODY, 400, 1.45)}>{body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Section>

        <Section id="passaporte" bp={bp} background={GREEN_SOFT} gap={72}>
          <SectionHead bp={bp} badge="Passaporte de Estádios" title="O passaporte que transforma sua jornada em uma história pessoal" subtitle="Registre jogos, estádios, conquistas e progresso, acompanhe seu histórico e compartilhe sua paixão por futebol de um jeito único." />
          <div style={{ display: "flex", flexDirection: desktop ? "row" : "column", gap: desktop ? 72 : 32, alignItems: "center" }}>
            <PassportCollage bp={bp} />
            <StampMural bp={bp} />
          </div>
        </Section>

        <Section id="perfis-viajante" bp={bp} background={BG} gap={48}>
          <SectionHead bp={bp} gold badge="Qual é o seu perfil?" title="Para cada tipo de apaixonado" />
          <div style={{ ...columns(3), gap: mobile ? 16 : 20 }}>
            {PROFILES.map((p, i) => (
              <div key={p.title} style={{ ...card, ...lastWide(i, PROFILES.length), padding: mobile ? 24 : 32, display: "flex", flexDirection: "column", gap: mobile ? 14 : 20 }}>
                <span style={{ width: 48, height: 48, borderRadius: 8, background: BG_ALT, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name={p.icon} size={24} color={TEXT} /></span>
                <h3 style={ui(mobile ? 19 : 22, TEXT, 700, 1.25)}>{p.title}</h3>
                <p style={ui(15, BODY)}>{p.body}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section id="pricing" bp={bp} background={BG_ALT} gap={48}>
          <SectionHead bp={bp} badge="Nossos planos" title="Escolha o plano ideal para sua jornada" subtitle={mobile ? undefined : "Comece de graça ou desbloqueie a experiência completa com o Passaporte de Estádios."} />
          <Plans mobile={mobile} onStart={onStart} onSubscribe={onSubscribe} />
        </Section>

        <Section id="faq" bp={bp} background={BG} gap={48}>
          <SectionHead bp={bp} badge="Dúvidas frequentes" title="Perguntas na linha de fundo" />
          <Faq mobile={mobile} />
        </Section>

        <section style={{ position: "relative", overflow: "hidden", padding: `${mobile ? 64 : 120}px ${SIDE_PADDING[bp]}px` }}>
          <PhotoBackground src={PHOTO_STADIUM} />
          <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: mobile ? 16 : 24, textAlign: "center" }}>
            <h2 style={{ ...ui(mobile ? 28 : 48, TEXT, 700, 1.125), maxWidth: 800 }}>Pronto para colecionar os estádios da sua vida?</h2>
            <p style={{ ...ui(mobile ? 15 : 18, BODY), maxWidth: 600 }}>Baixe o app, faça seu primeiro check-in e comece o seu Passaporte de Estádios.</p>
            <StoreBadges center />
          </div>
        </section>
      </main>

      <AuthedFooter />
    </div>
  );
}
