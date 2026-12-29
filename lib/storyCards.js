"use client";
/**
 * Cartões 9:16 (1080×1920) para os Stories, no site: conquista, check-in, nível, roteiro e Passaporte.
 * Todos têm a mesma estrutura (logo, selo, título, detalhe, @ e endereço) e só usam dados da própria pessoa.
 * São desenhados num canvas para sair com as fontes do site.
 */
import { download } from "./achievementShare";
import { BAND, EDGE, ICON_BOX, LINES, STADIUM, TONES, bandFont } from "./sealShapes";
import { BRAND_DARK, BRAND_LIME, FONT_DISPLAY, FONT_MONO, GOLD_SEAL, PALETTE_GREEN } from "./tokens";
import { SITE_URL } from "./siteUrl";

const W = 1080;
const H = 1920;
const MAX = 920; // largura do texto
const SEAL = 680;
const LINK = `${SITE_URL}/?utm_source=stories&utm_medium=share`;
const n = (value, one, many) => `${Number(value).toLocaleString("pt-BR")} ${value === 1 ? one : many}`;
const list = (parts) => parts.filter(Boolean).join(" · ");

/* --- Os cinco cartões. `kind` entra no nome do arquivo; `text` vai junto no compartilhamento. --- */
export const storyConquista = ({ label, category, icon, tone, sub }) => ({
  kind: "conquista", over: "Conquista desbloqueada", gold: true, tone, icon, band: category, title: label, sub,
  text: `Desbloqueei a conquista "${label}" no Vou de Arquibancada!`,
});
export const storyCheckin = ({ stadium, number, home, away, date, city }) => ({
  kind: "check-in", over: "Check-in", band: number ? `Estádio nº ${number}` : "Check-in", title: stadium,
  sub: list([home && away ? `${home} × ${away}` : city, date]),
  text: `Fiz check-in no ${stadium} com o Vou de Arquibancada!`,
});
export const storyNivel = ({ level, name, xp }) => ({
  kind: "nivel", over: level > 1 ? "Subiu de nível" : "Meu nível", band: `Nível ${level}`, title: name, sub: `Nível ${level} · ${Number(xp).toLocaleString("pt-BR")} XP`,
  text: `Sou ${name}, nível ${level}, no Vou de Arquibancada!`,
});
export const storyRoteiro = ({ title, days, games, stadiums }) => ({
  kind: "roteiro", over: "Meu roteiro de futebol", band: "Roteiro", title,
  sub: list([days && n(days, "dia", "dias"), games && n(games, "jogo", "jogos"), stadiums && n(stadiums, "estádio", "estádios")]),
  text: `Montei meu roteiro de futebol no Vou de Arquibancada: ${title}.`,
});
export const storyPassaporte = ({ stadiums, countries, level, name }) => ({
  kind: "passaporte", over: "Meu Passaporte", band: `Nível ${level}`, title: list([n(stadiums, "estádio", "estádios"), n(countries, "país", "países")]), sub: `Nível ${level} · ${name}`,
  text: `Meu Passaporte de Estádios: ${n(stadiums, "estádio", "estádios")} e ${n(countries, "país", "países")}.`,
});

export const storyText = (card) => `${card.text} ${LINK}`;

let logo = null;
function loadLogo() {
  logo = logo || new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => { logo = null; resolve(null); };
    img.src = "/logo-vou-de-arquibancada-branco.svg";
  });
  return logo;
}

/** Quebra em até `max` linhas; devolve nulo se não couber. */
function breakLines(ctx, text, max) {
  const lines = [""];
  for (const word of String(text).split(/\s+/)) {
    if (ctx.measureText(word).width > MAX) return null;
    const at = lines.length - 1;
    const next = lines[at] ? `${lines[at]} ${word}` : word;
    if (ctx.measureText(next).width <= MAX) lines[at] = next;
    else lines.push(word);
  }
  return lines.length <= max ? lines : null;
}

/** Escreve centralizado, diminuindo a letra até caber. Devolve o y depois do texto. */
function write(ctx, text, { y, size, weight, family = FONT_DISPLAY, color, max = 1, gap = 1.2 }) {
  let px = size;
  let lines = null;
  for (; px >= 24 && !lines; px -= 4) {
    ctx.font = `${weight} ${px}px ${family}`;
    lines = breakLines(ctx, text, max);
  }
  px += 4;
  ctx.fillStyle = color;
  (lines || [String(text)]).forEach((line, i) => ctx.fillText(line, W / 2, y + px * gap * (i + 0.5), MAX));
  return y + px * gap * (lines ? lines.length : 1);
}

function drawSeal(ctx, { tone, icon, band }, top) {
  const c = TONES[tone] || TONES.gold;
  const text = String(band).toUpperCase();
  const circle = (r) => { ctx.beginPath(); ctx.arc(80, 80, r, 0, Math.PI * 2); };
  ctx.save();
  ctx.translate((W - SEAL) / 2, top);
  ctx.scale(SEAL / 160, SEAL / 160);
  ctx.fillStyle = c.edge; ctx.fill(new Path2D(EDGE));
  ctx.lineWidth = 2; ctx.strokeStyle = c.line; circle(67.8); ctx.stroke();
  ctx.fillStyle = c.core; circle(60.8); ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = c.inner; circle(52.05); ctx.stroke();
  ctx.save();
  ctx.translate(80 - ICON_BOX / 2, 80 - ICON_BOX / 2);
  if (LINES[icon]) {
    ctx.lineWidth = 3.6; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = c.icon;
    LINES[icon].forEach((d) => ctx.stroke(new Path2D(d)));
  } else { ctx.fillStyle = c.icon; ctx.fill(new Path2D(STADIUM)); }
  ctx.restore();
  ctx.beginPath(); ctx.roundRect(80 - BAND / 2 + 1, 134.7, BAND - 2, 25, 3);
  ctx.fillStyle = c.edge; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = c.line; ctx.stroke();
  ctx.font = `700 ${bandFont(text)}px ${FONT_MONO}`; ctx.fillStyle = c.text; ctx.fillText(text, 80, 147.6);
  ctx.restore();
}

/** Desenha o cartão e devolve o PNG (Blob). */
export async function drawStory(card, username) {
  const words = `${card.title} ${card.sub} @${username || ""}`;
  const [mark] = await Promise.all([
    loadLogo(),
    document.fonts.load("800 80px Inter", words), document.fonts.load("500 40px Inter", words), document.fonts.load("700 40px Inter", words),
    document.fonts.load("700 40px 'JetBrains Mono'", `${card.over} ${card.band}`),
  ].map((p) => Promise.resolve(p).catch(() => null)));
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, PALETTE_GREEN[800]); bg.addColorStop(0.55, BRAND_DARK); bg.addColorStop(1, BRAND_DARK);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  if (mark) ctx.drawImage(mark, (W - 400) / 2, 130, 400, (400 * 613) / 1355);
  write(ctx, card.over.toUpperCase(), { y: 400, size: 36, weight: 700, family: FONT_MONO, color: card.gold ? GOLD_SEAL : BRAND_LIME });
  drawSeal(ctx, card, 490);
  const y = write(ctx, card.title, { y: 1240, size: 88, weight: 800, color: "#fff", max: 2, gap: 1.15 });
  if (card.sub) write(ctx, card.sub, { y: y + 24, size: 42, weight: 500, color: PALETTE_GREEN[200], max: 2, gap: 1.35 });
  if (username) write(ctx, `@${username}`, { y: 1670, size: 42, weight: 700, color: "#fff" });
  write(ctx, "VOUDEARQUIBANCADA.COM", { y: 1730, size: 36, weight: 700, family: FONT_MONO, color: BRAND_LIME });
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("png"))), "image/png"));
}

const fileName = (card) => `vou-de-arquibancada-${card.kind}.png`;
export const saveStory = (blob, card) => download(blob, fileName(card));

/** Abre o menu de compartilhar do aparelho com a imagem. Devolve "shared" | "cancelled" | "failed". */
export async function shareStory(blob, card) {
  try {
    await navigator.share({ files: [new File([blob], fileName(card), { type: "image/png" })], text: storyText(card), title: "Vou de Arquibancada" });
    return "shared";
  } catch (e) {
    return e && e.name === "AbortError" ? "cancelled" : "failed";
  }
}
