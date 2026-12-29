/** Como cada conquista é desbloqueada, em uma frase. As regras estão em computeBadgeCategories (components/conta/MinhasConquistas.jsx): se mudar uma, mude a outra. */
import { XP } from "./xpRules";

const estadios = (n) => `Assistir a jogos em ${n} estádios diferentes.`;
const paises = (n) => `Assistir a jogos em ${n} países diferentes.`;
const jogos = (n) => `Registrar ${n} jogos no seu Passaporte.`;
const liga = (nome) => `Assistir a um jogo ${nome} no estádio.`;

const TEXTS = {
  est5: estadios(5), est15: estadios(15), est25: estadios(25), est50: estadios(50), est100: estadios(100),
  pais3: paises(3), pais5: paises(5), pais10: paises(10),
  continentes2: "Assistir a jogos na Europa e na América do Sul.",
  continentes5: "Assistir a jogos em 5 continentes. Esta ainda não pode ser desbloqueada.",
  champions: liga("da Champions League"), worldcup: liga("da Copa do Mundo"), premier: liga("da Premier League"), laliga: liga("da La Liga"),
  seriea: liga("da Serie A, da Itália,"), bundesliga: liga("da Bundesliga"), ligue1: liga("da Ligue 1"), brasileirao: liga("do Brasileirão"),
  libertadores: liga("da Libertadores"), mundialclubes: liga("do Mundial de Clubes"), copafeminina: liga("da Copa do Mundo Feminina"),
  copaamerica: liga("da Copa América"), eurocopa: liga("da Eurocopa"), nationsleague: liga("da UEFA Nations League"), copaouro: liga("da Copa Ouro da CONCACAF"),
  can: liga("do Campeonato Africano das Nações"), copaasia: liga("da Copa da Ásia"), ofc: liga("da Copa das Nações da OFC"),
  futebolfeminino: liga("de futebol feminino"), classico: "Assistir a um grande clássico no estádio.",
  primeiro: "Registrar o primeiro jogo no seu Passaporte.",
  jogos5: jogos(5), jogos10: jogos(10), jogos25: jogos(25), jogos50: jogos(50), jogos100: jogos(100), jogos150: jogos(150), jogos200: jogos(200), jogos250: jogos(250), jogos500: jogos(500),
  maratonista: "Assistir a jogos em 2 países em até 7 dias.",
  torcedorfiel: "Assistir a um jogo de um dos seus times favoritos.",
  selecaonacional: "Assistir a um jogo de uma seleção nacional.",
  multitorcida: "Ter times favoritos de 3 ligas diferentes.",
  rivalhistorico: "Assistir a um clássico de um dos seus times favoritos.",
  coracaodividido: "Ter times favoritos de 2 ligas diferentes.",
  fundador: "Ter criado a conta antes do lançamento da assinatura.",
  detetive: "Registrar à mão um jogo que não veio da busca.",
  perfilcompartilhado: "Gerar o link do seu perfil público.",
  assinante: "Assinar o Passaporte de Estádios.",
  verificado: "Registrar 10 jogos encontrados pela busca.",
  veteranoconta: "Ter a conta há mais de um ano.",
  invernoeuropeu: "Assistir a um jogo na Europa entre dezembro e fevereiro.",
  reveillon: "Assistir a um jogo em 31 de dezembro ou 1º de janeiro.",
  veraosulamericano: "Assistir a um jogo na América do Sul entre dezembro e fevereiro.",
  anodecopa: "Assistir a um jogo enquanto acontecia uma Copa do Mundo.",
};

export const badgeText = (id) => TEXTS[id] || "";

/** XP que a conquista rende: só as três de lib/xpRules.js dão bônus. */
const WITH_XP = new Set(["est5", "pais3", "champions"]);
export const badgeXp = (id) => (WITH_XP.has(id) ? XP.achievement : 0);

/** Cor do selo desbloqueado, por categoria. */
export const badgeTone = (category) => (category === "Competições" ? "green" : "gold");
