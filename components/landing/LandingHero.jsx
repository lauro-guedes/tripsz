"use client";
import { Fragment } from "react";
import { STRIP_STADIUMS } from "../../lib/landingContent";
import { BRAND_DARK, BRAND_LIME } from "../../lib/tokens";
import { DownloadButton, StoreBadges } from "../site/ComingSoon";
import { Cta, ON_DARK, PHOTO_ANFIELD, Ring, RoundStamp, STAR, Section, XpPill, mono, teko, ui } from "./LandingUi";

function CheckinPhoto({ bp }) {
  const mobile = bp === "mobile";
  return (
    <div style={{ position: "relative", flexShrink: 0, width: mobile ? "100%" : bp === "tablet" ? "38%" : "min(470px, 36vw)", transform: mobile ? undefined : "rotate(-3deg)" }}>
      <div style={{ position: "relative", boxSizing: "border-box", width: "100%", aspectRatio: mobile ? "342 / 400" : "470 / 610", borderRadius: mobile ? 28 : 34, border: mobile ? "none" : "10px solid #f7f3e6", overflow: "hidden", background: BRAND_DARK }}>
        <img src={PHOTO_ANFIELD} alt="Imagem ilustrativa do Anfield lotado no fim da tarde, visto da arquibancada" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(rgba(11,61,46,0) 0%, rgba(11,61,46,0.15) 45%, rgba(11,61,46,0.94) 100%)" }} />
        <div style={{ position: "absolute", left: mobile ? 20 : "6%", right: 12, bottom: mobile ? 20 : "5%", display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-start" }}>
          <p style={mono(11, BRAND_LIME)}>Check-in confirmado</p>
          <p style={teko(bp === "tablet" ? 28 : 36, "#fff")}>Anfield · Liverpool</p>
          <XpPill>+300 XP</XpPill>
        </div>
      </div>
      {!mobile && <RoundStamp name="ANFIELD" place="LIVERPOOL · ING" date="12 · 03 · 26" style={{ position: "absolute", left: "-8%", top: "-9%", width: "43%", height: "auto", transform: "rotate(-9deg)" }} />}
    </div>
  );
}

export function LandingHero({ bp, onHow }) {
  const mobile = bp === "mobile";
  const desktop = bp === "desktop";
  const art = desktop && <><Ring size={900} left="50%" top={-60} /><Ring size={620} left="60%" top={80} opacity={0.12} /></>;
  return (
    <Section bp={bp} dark art={art} padTop={mobile ? 12 : 148} padBottom={mobile ? 40 : desktop ? 100 : 72}>
      <div style={{ display: "flex", flexDirection: mobile ? "column" : "row", gap: mobile ? 24 : desktop ? 72 : 40, alignItems: mobile ? "stretch" : "center" }}>
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: mobile ? 22 : 26, alignItems: "flex-start" }}>
          <p style={{ ...mono(mobile ? 11 : 12, "#fff", "0.06em"), display: "flex", gap: 10, alignItems: "center", background: "rgba(255,255,255,0.1)", borderRadius: 999, padding: "8px 14px" }}>
            <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: 4, background: BRAND_LIME }} />A arquibancada é sua
          </p>
          <h1 style={{ ...teko(mobile ? "clamp(44px, 12.4vw, 60px)" : desktop ? "clamp(76px, 6.4vw, 92px)" : "clamp(54px, 7vw, 76px)", "#fff"), textTransform: "uppercase" }}>
            Colecione<br />estádios.<br /><span style={{ color: BRAND_LIME }}>Compartilhe<br />cada jogo.</span>
          </h1>
          <p style={{ ...ui(mobile ? 16 : desktop ? 20 : 17, ON_DARK), maxWidth: 580 }}>Registre os jogos que você viu, ganhe XP e conquistas, monte roteiros em torno das partidas e mostre sua jornada para os amigos, no app e nas redes sociais.</p>
          <div style={{ display: "flex", flexDirection: mobile ? "column" : "row", flexWrap: "wrap", gap: mobile ? 16 : 14, width: "100%" }}>
            <DownloadButton look="hero" fullWidth={mobile} />
            <Cta look="outlineLight" full={mobile} onClick={onHow}>Ver como funciona</Cta>
          </div>
          <StoreBadges noteColor="rgba(255,255,255,0.75)" />
        </div>
        <CheckinPhoto bp={bp} />
      </div>
    </Section>
  );
}

/** Faixa limão com nomes de estádios (decorativa): inclinada no computador, reta no celular. */
export function StadiumStrip({ bp }) {
  const mobile = bp === "mobile";
  const names = [...STRIP_STADIUMS, ...STRIP_STADIUMS];
  return (
    <div aria-hidden="true" style={{ overflow: "hidden", height: mobile ? 50 : 120, background: mobile ? BRAND_LIME : `linear-gradient(${BRAND_DARK} 50%, #fff 50%)`, display: "flex", alignItems: "center" }}>
      <div style={{ flexShrink: 0, marginLeft: mobile ? 0 : -40, height: mobile ? 50 : 64, paddingLeft: mobile ? 0 : 30, background: BRAND_LIME, display: "flex", alignItems: "center", gap: mobile ? 18 : 30, transform: mobile ? undefined : "rotate(1.6deg)", transformOrigin: "50vw 50%" }}>
        {names.map((name, i) => (
          <Fragment key={i}>
            <span style={{ ...teko(mobile ? 30 : 36, BRAND_DARK), textTransform: "uppercase", whiteSpace: "nowrap", paddingTop: 5 }}>{name}</span>
            <svg width="20" height="19" viewBox="0 0 20 19" style={{ flexShrink: 0 }}><path d={STAR} fill={BRAND_DARK} /></svg>
          </Fragment>
        ))}
      </div>
    </div>
  );
}
