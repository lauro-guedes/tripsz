"use client";
import { Heart, ImagePlus, MessageCircle, Minus, Plus, Route, Trophy } from "lucide-react";
import { useState } from "react";
import { DEMO_PASSPORT, FEED_POINTS, STATS, STEPS } from "../../lib/landingContent";
import { LANDING_FAQS } from "../../lib/landingFaqs";
import { BRAND_DARK, BRAND_LIME, GREEN, SAGE, SAGE_LINE } from "../../lib/tokens";
import { StoreBadges } from "../site/ComingSoon";
import { Icon, iconStroke } from "../ui/Icon";
import { CheckList, Cta, Heading, ON_DARK, PHOTO_ANFIELD, PHOTO_MARACANA, PHOTO_WEMBLEY, Ring, RoundStamp, Section, XpPill, mono, teko, ui } from "./LandingUi";

const STEP_ICONS = { trophy: Trophy, photo: ImagePlus, route: Route };

function StepMark({ step, first, size }) {
  const Lucide = STEP_ICONS[step.icon];
  const color = first ? BRAND_DARK : "#fff";
  return (
    <span aria-hidden="true" style={{ position: "relative", width: size, height: size, borderRadius: size, background: first ? BRAND_LIME : BRAND_DARK, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      {Lucide ? <Lucide size={26} color={color} strokeWidth={iconStroke(26)} /> : <Icon name={step.icon} size={26} color={color} />}
    </span>
  );
}

/** Do ingresso ao carimbo: linha do tempo (deitada no computador, em pé no celular e no tablet) e os números. */
export function StepsSection({ bp }) {
  const mobile = bp === "mobile";
  const desktop = bp === "desktop";
  return (
    <Section id="como-funciona" bp={bp} background="#fff" padTop={mobile ? 56 : 60} gap={mobile ? 36 : 64}>
      <Heading bp={bp} tag="O caminho até a arquibancada" title="Do ingresso ao" accent="carimbo." size={92} maxWidth={1000} />
      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: desktop ? "repeat(4, minmax(0, 1fr))" : "minmax(0, 1fr)" }}>
        {STEPS.map((s, i) => {
          const last = i === STEPS.length - 1;
          return (
            <li key={s.n} style={{ position: "relative", display: "flex", flexDirection: desktop ? "column" : "row", gap: desktop ? 18 : 16, padding: desktop ? "0 36px 0 0" : last ? 0 : "0 0 28px" }}>
              {!last && <span aria-hidden="true" style={{ position: "absolute", background: SAGE_LINE, ...(desktop ? { left: 0, right: 0, top: 29, height: 2 } : { left: 23, top: 0, bottom: 0, width: 2 }) }} />}
              <StepMark step={s} first={i === 0} size={desktop ? 60 : 48} />
              <div style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: desktop ? 14 : 5 }}>
                <p style={mono(desktop ? 13 : 11, GREEN, 0)}>{s.n}</p>
                <h3 style={{ ...ui(desktop ? 22 : 20, BRAND_DARK, 800, 1.2), letterSpacing: "-0.01em" }}>{s.title}</h3>
                <p style={ui(mobile ? 15 : 16, "#55647a")}>{s.body}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <div style={{ background: BRAND_DARK, borderRadius: 28, padding: mobile ? 24 : desktop ? "48px 56px" : 36, display: "flex", flexDirection: "column", gap: mobile ? 22 : 32 }}>
        <p style={mono(mobile ? 11 : 12, BRAND_LIME)}>O Vou de Arquibancada em números</p>
        <dl style={{ margin: 0, display: "grid", gridTemplateColumns: desktop ? "repeat(4, minmax(0, 1fr))" : "repeat(2, minmax(0, 1fr))", gap: desktop ? 0 : "24px 16px" }}>
          {STATS.map(([n, label], i) => (
            <div key={label} style={{ display: "flex", flexDirection: "column-reverse", justifyContent: "flex-end", gap: 4, boxSizing: "border-box", paddingLeft: desktop && i ? 32 : 0, borderLeft: desktop && i ? "1px solid rgba(255,255,255,0.15)" : "none" }}>
              <dt style={mono(mobile ? 10 : 12, "rgba(255,255,255,0.75)", "0.06em")}>{label}</dt>
              <dd style={teko(mobile ? "clamp(50px, 16vw, 64px)" : "clamp(80px, 6.7vw, 96px)", BRAND_LIME)}>{n}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}

function StoryCard({ mobile, tablet }) {
  const width = mobile ? "100%" : tablet ? 270 : 330;
  const card = { boxSizing: "border-box", borderRadius: mobile ? 28 : 32, overflow: "hidden", background: BRAND_DARK };
  const photo = (position) => ({ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: position });
  return (
    <div role="img" aria-label="Exemplo de post no feed: check-in no Anfield, com carimbo, números do torcedor e XP" style={{ position: "relative", flexShrink: 0, width: mobile ? "100%" : tablet ? 270 : "min(500px, 42vw)" }}>
      <div aria-hidden="true">
        {!mobile && !tablet && (
          <div style={{ ...card, position: "absolute", right: 0, top: -30, width, aspectRatio: "330 / 587", transform: "rotate(9deg)" }}>
            <img src={PHOTO_WEMBLEY} alt="" loading="lazy" style={photo("50% 50%")} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(rgba(11,61,46,0.35), rgba(11,61,46,0.9))" }} />
          </div>
        )}
        <div style={{ ...card, position: "relative", width, aspectRatio: mobile ? "342 / 460" : "330 / 587", border: mobile ? "none" : "4px solid #fff", transform: mobile ? undefined : "rotate(4deg)" }}>
          <img src={PHOTO_ANFIELD} alt="" loading="lazy" style={photo("50% 50%")} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(rgba(11,61,46,0.55) 0%, rgba(11,61,46,0.2) 40%, rgba(11,61,46,0.95) 100%)" }} />
          <p style={{ ...mono(11, "#fff", "0.06em"), position: "absolute", left: 20, top: 22, display: "flex", gap: 8, alignItems: "center" }}><span style={{ width: 12, height: 12, borderRadius: 6, background: BRAND_LIME }} />@{DEMO_PASSPORT.username} · agora</p>
          <RoundStamp name="ANFIELD" place="LIVERPOOL · ING" date="12 · 03 · 26" color="#ff6b5b" size={tablet ? 110 : 150} style={{ position: "absolute", right: tablet ? 16 : 24, top: tablet ? 60 : mobile ? 84 : 100, transform: "rotate(9deg)" }} />
          <div style={{ position: "absolute", left: 20, right: 20, bottom: 20, display: "flex", flexDirection: "column", gap: mobile ? 8 : 10 }}>
            <p style={mono(11, BRAND_LIME)}>Check-in confirmado</p>
            <p style={{ ...teko(tablet ? 56 : mobile ? 64 : 72, "#fff"), textTransform: "uppercase" }}>Anfield</p>
            <p style={ui(15, "#fff", 500, 1.2)}>Liverpool · Inglaterra</p>
            {!mobile && (
              <div style={{ display: "flex", gap: 8 }}>
                {DEMO_PASSPORT.numbers.map(([n, label]) => <div key={label} style={{ background: "rgba(255,255,255,0.14)", borderRadius: 14, padding: "9px 12px 7px" }}><p style={teko(34, "#fff")}>{n}</p><p style={mono(10, "#fff", "0.04em")}>{label}</p></div>)}
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <XpPill size={13}>+300 XP</XpPill>
              <span style={{ ...mono(13, "#fff", 0), display: "flex", gap: 10, alignItems: "center" }}><Heart size={20} color="#fff" />128<MessageCircle size={20} color="#fff" style={{ marginLeft: 6 }} />14</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FeedSection({ bp, onCreateAccount }) {
  const mobile = bp === "mobile";
  const card = <StoryCard mobile={mobile} tablet={bp === "tablet"} />;
  const art = !mobile && <><Ring size={900} left={-300} top={-200} /><Ring size={700} left="63%" top={300} opacity={0.12} /></>;
  return (
    <Section id="feed" bp={bp} dark art={art} padTop={mobile ? 56 : 100} padBottom={mobile ? 56 : 100}>
      <div style={{ display: "flex", gap: bp === "tablet" ? 48 : 64, alignItems: "center", flexDirection: mobile ? "column" : "row" }}>
        {!mobile && card}
        <div style={{ flex: 1, minWidth: 0, width: "100%", display: "flex", flexDirection: "column", gap: 24, alignItems: "flex-start" }}>
          <Heading bp={bp} dark tag="A rede do estádio" title="Seu jogo no" accent="feed da turma." />
          <p style={ui(mobile ? 16 : 18, ON_DARK)}>Cada check-in vira um post no feed do Vou de Arquibancada, com foto, carimbo, estádio e XP ganho. Seus amigos curtem, comentam e acompanham a sua jornada.</p>
          {mobile && card}
          <CheckList items={FEED_POINTS} dark size={mobile ? 15 : 17} />
          <Cta full={mobile} onClick={onCreateAccount}>Criar minha conta</Cta>
          <p style={mono(10, "rgba(255,255,255,0.7)")}>Exemplo ilustrativo</p>
        </div>
      </div>
    </Section>
  );
}

function Phone({ mobile }) {
  return (
    <div aria-hidden="true" style={{ position: "relative", flexShrink: 0, boxSizing: "border-box", width: mobile ? 230 : 250, height: mobile ? 270 : 500, border: "8px solid #0a1f19", borderBottomWidth: mobile ? 0 : 8, borderRadius: mobile ? "42px 42px 0 0" : 42, overflow: "hidden", background: "#0a1f19", transform: mobile ? undefined : "rotate(-6deg)", alignSelf: "center" }}>
      <img src={PHOTO_MARACANA} alt="" loading="lazy" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 50%" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(rgba(11,61,46,0.4), rgba(11,61,46,0.15) 50%, rgba(11,61,46,0.95))" }} />
      <RoundStamp name="MARACANÃ" place="RIO · BRA" date="12 · 03 · 26" color="#fff" size={mobile ? 104 : 150} style={{ position: "absolute", left: "50%", top: mobile ? 28 : 100, marginLeft: mobile ? -52 : -75, transform: "rotate(10deg)" }} />
      <div style={{ position: "absolute", left: 16, bottom: 20, display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-start" }}>
        <p style={mono(9, BRAND_LIME)}>Check-in confirmado</p>
        <p style={teko(42, "#fff")}>MARACANÃ</p>
        <XpPill size={12}>+300 XP</XpPill>
      </div>
    </div>
  );
}

export function AppSection({ bp }) {
  const mobile = bp === "mobile";
  const desktop = bp === "desktop";
  return (
    <Section bp={bp} background="#fff" padTop={mobile ? 40 : 100} padBottom={mobile ? 40 : 100}>
      <div style={{ background: BRAND_LIME, borderRadius: mobile ? 28 : 36, padding: mobile ? "32px 24px 0" : desktop ? "20px 100px 20px 64px" : "24px 48px 24px 40px", display: "flex", flexDirection: mobile ? "column" : "row", gap: mobile ? 24 : 40, justifyContent: "space-between", alignItems: mobile ? "stretch" : "center" }}>
        <div style={{ minWidth: 0, maxWidth: 560, display: "flex", flexDirection: "column", gap: mobile ? 16 : 22, alignItems: "flex-start" }}>
          <p style={mono(mobile ? 11 : 12, BRAND_DARK)}>Baixe o app</p>
          <h2 style={{ ...teko(mobile ? "clamp(40px, 12vw, 52px)" : desktop ? "clamp(76px, 6.4vw, 92px)" : "clamp(52px, 7vw, 72px)", BRAND_DARK), textTransform: "uppercase" }}>Leve seu passaporte no bolso.</h2>
          <p style={{ ...ui(mobile ? 15 : 18, "#1c4a3b", 500), maxWidth: 500 }}>Check-in no estádio, carimbo na hora e a galera sempre à mão. Em breve para iPhone e Android.</p>
          <StoreBadges noteColor={BRAND_DARK} />
        </div>
        <Phone mobile={mobile} />
      </div>
    </Section>
  );
}

export function FaqSection({ bp }) {
  const [open, setOpen] = useState(0);
  const mobile = bp === "mobile";
  const desktop = bp === "desktop";
  return (
    <Section id="faq" bp={bp} background={SAGE}>
      <div style={{ display: "flex", flexDirection: desktop ? "row" : "column", gap: desktop ? 80 : 28 }}>
        <div style={{ width: desktop ? 380 : undefined, flexShrink: 0 }}><Heading bp={bp} tag="FAQ" title="Tire suas" accent="dúvidas" size={73} /></div>
        <div style={{ flex: 1, minWidth: 0, borderTop: desktop ? "none" : "1px solid #d5ddd0" }}>
          {LANDING_FAQS.map(([q, a], i) => {
            const isOpen = open === i;
            const Sign = isOpen ? Minus : Plus;
            return (
              <div key={q} style={{ borderBottom: "1px solid #d5ddd0" }}>
                <h3 style={{ margin: 0 }}>
                  <button type="button" id={`faq-q${i}`} aria-expanded={isOpen} aria-controls={`faq-${i}`} onClick={() => setOpen(isOpen ? null : i)} style={{ ...ui(mobile ? 16 : 19, BRAND_DARK, 700, 1.3), width: "100%", boxSizing: "border-box", padding: mobile ? "20px 0" : "26px 0", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, background: "none", border: "none", textAlign: "left", cursor: "pointer" }}>
                    {q}<Sign size={20} strokeWidth={3} color={BRAND_DARK} aria-hidden="true" style={{ flexShrink: 0 }} />
                  </button>
                </h3>
                <div id={`faq-${i}`} role="region" aria-labelledby={`faq-q${i}`} hidden={!isOpen} style={{ padding: mobile ? "0 32px 20px 0" : "0 48px 26px 0", marginTop: mobile ? -6 : -12 }}>
                  <p style={ui(mobile ? 15 : 16, "#55647a")}>{a}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Section>
  );
}

export function FinalCta({ bp, onCreateAccount }) {
  const mobile = bp === "mobile";
  return (
    <Section bp={bp} dark padTop={mobile ? 56 : 130} padBottom={0} gap={mobile ? 40 : 80} art={!mobile && <Ring size={900} left="calc(50% - 450px)" top={-430} />}>
      <div style={{ display: "flex", flexDirection: "column", gap: mobile ? 24 : 32, alignItems: mobile ? "stretch" : "center", textAlign: mobile ? "left" : "center" }}>
        <h2 style={{ ...teko(mobile ? "clamp(44px, 12.8vw, 64px)" : bp === "tablet" ? 84 : 104, "#fff"), textTransform: "uppercase" }}>Bora pra<br /><span style={{ color: BRAND_LIME }}>arquibancada?</span></h2>
        <p style={ui(mobile ? 16 : 19, ON_DARK)}>Crie sua conta grátis e ganhe o primeiro carimbo no próximo jogo.</p>
        <Cta full={mobile} onClick={onCreateAccount}>Criar minha conta</Cta>
      </div>
      <div style={{ height: 1, background: "rgba(255,255,255,0.15)" }} />
    </Section>
  );
}
