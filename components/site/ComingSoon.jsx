"use client";
import { BRAND_DARK, BRAND_LIME, FONT_DISPLAY, FONT_MONO, MUTED, RADIUS } from "../../lib/tokens";

/* O app ainda não está nas lojas: tudo aqui aparece como no layout, mas não é clicável e avisa "Em breve".
   Quando houver links, troque o <span> por <a href>. */

/** `look`: tamanhos da landing ("nav" e "hero"), em caixa normal e com o aviso claro, para fundo escuro. */
const LANDING_LOOKS = { nav: { minHeight: 44, padding: "0 22px", borderRadius: 12, fontSize: 15 }, hero: { minHeight: 58, padding: "0 30px", borderRadius: 16, fontSize: 17 } };

export function DownloadButton({ label = "Baixar o app", small, fullWidth, look }) {
  if (look) {
    const { fontSize, ...box } = LANDING_LOOKS[look];
    return (
      <span className="vda-download" style={{ position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", width: fullWidth ? "100%" : undefined, background: BRAND_LIME, cursor: "default", ...box }}>
        <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize, lineHeight: 1.2, color: BRAND_DARK, whiteSpace: "nowrap" }}>{label}</span>
        <span style={{ position: "absolute", top: -9, right: 10, background: "#fff", color: BRAND_DARK, borderRadius: RADIUS.full, padding: "3px 7px", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 9, lineHeight: 1.2, textTransform: "uppercase", whiteSpace: "nowrap" }}>Em breve</span>
      </span>
    );
  }
  return (
    <span className="vda-download" style={{ position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", minHeight: small ? 36 : 45, width: fullWidth ? "100%" : undefined, padding: small ? "10px 20px" : "14px 24px", borderRadius: RADIUS.md, background: BRAND_LIME, cursor: "default" }}>
      <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: small ? 13 : 14, lineHeight: 1.2, color: BRAND_DARK, textTransform: "uppercase", whiteSpace: "nowrap" }}>{label}</span>
      <span style={{ position: "absolute", top: -9, right: small ? -6 : 10, background: BRAND_DARK, color: BRAND_LIME, borderRadius: RADIUS.full, padding: "3px 7px", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 9, lineHeight: 1.2, textTransform: "uppercase", whiteSpace: "nowrap" }}>Em breve</span>
    </span>
  );
}

const APPLE = "M12.152 6.896C11.204 6.896 9.737 5.818 8.192 5.856C6.152 5.883 4.282 7.039 3.231 8.87C1.114 12.545 2.685 17.973 4.75 20.96C5.763 22.414 6.958 24.05 8.542 23.999C10.062 23.934 10.632 23.012 12.477 23.012C14.308 23.012 14.827 23.999 16.437 23.96C18.074 23.934 19.113 22.48 20.113 21.012C21.269 19.324 21.749 17.687 21.775 17.597C21.736 17.584 18.593 16.376 18.555 12.74C18.529 9.7 21.035 8.246 21.152 8.181C19.723 6.091 17.529 5.857 16.762 5.805C14.762 5.649 13.087 6.896 12.152 6.896ZM15.53 3.83C16.373 2.818 16.93 1.403 16.775 0C15.568 0.052 14.113 0.805 13.243 1.818C12.463 2.714 11.789 4.156 11.97 5.532C13.308 5.636 14.685 4.844 15.529 3.831";
const PLAY = [["M4 2L13 12L4 22V2Z", "#00C3FF"], ["M4 2L16.5 9.35L13 12L4 2Z", "#00F076"], ["M16.5 9.35L21 12L16.5 14.65L13 12L16.5 9.35Z", "#FFCE00"], ["M16.5 14.65L4 22L13 12L16.5 14.65Z", "#FF3A44"]];

function StoreBadge({ paths, top, topSize, name }) {
  return (
    <span style={{ background: "#000", border: "1px solid #a6a6a6", borderRadius: 9, boxSizing: "border-box", height: 46, width: 148, flexShrink: 1, minWidth: 0, padding: "0 12px", display: "flex", gap: 8, alignItems: "center", overflow: "hidden" }}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>{paths.map(([d, fill]) => <path key={d} d={d} fill={fill} />)}</svg>
      <span style={{ display: "flex", flexDirection: "column", fontFamily: FONT_DISPLAY, whiteSpace: "nowrap", lineHeight: 1.2 }}>
        <span style={{ fontWeight: 500, fontSize: topSize, color: "rgba(255,255,255,0.9)" }}>{top}</span>
        <span style={{ fontWeight: 600, fontSize: 16, color: "#fff" }}>{name}</span>
      </span>
    </span>
  );
}

export function StoreBadges({ center, noteColor = MUTED }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: center ? "center" : "flex-start", maxWidth: "100%" }}>
      <div style={{ display: "flex", gap: 10, maxWidth: "100%" }}>
        <StoreBadge paths={[[APPLE, "#fff"]]} top="Baixar na" topSize={9} name="App Store" />
        <StoreBadge paths={PLAY} top="DISPONÍVEL NO" topSize={8} name="Google Play" />
      </div>
      <p style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, color: noteColor, textTransform: "uppercase", margin: 0 }}>Em breve nas lojas</p>
    </div>
  );
}
