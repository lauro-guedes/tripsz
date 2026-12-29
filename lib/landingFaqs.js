import { PLAN_PRICES } from "./plans.js";
import { XP } from "./xpRules.js";

const price = (text) => text.replace(" ", "\u00a0"); // "R$" e o número na mesma linha

// Perguntas frequentes da landing — fonte única (tela e dados estruturados do Google).
export const LANDING_FAQS = [
  ["Preciso pagar para usar?", `Você começa de graça, com até 20 jogos no Passaporte. O Passaporte de Estádios pago é opcional: ${price(PLAN_PRICES.monthly)} por mês ou ${price(PLAN_PRICES.annual)} por ano. Dá para cancelar quando quiser, em Minha Assinatura.`],
  ["Como funciona o XP?", `Cada jogo vale ${XP.game} XP, cada estádio novo vale ${XP.stadium} e cada país novo vale ${XP.country}. As conquistas de 5 estádios, 3 países e Champions League dão mais ${XP.achievement} cada. A soma define o seu nível, do Torcedor de Sofá até a Lenda.`],
  ["Como encontro e sigo meus amigos?", "Na sua conta, abra Encontrar torcedores e procure pelo nome ou pelo @. Você também pode mandar um convite para quem ainda não tem conta."],
  ["Posso compartilhar nos Stories?", "Sim. Check-ins, conquistas, roteiros e o seu perfil viram um cartão vertical (9:16), pronto para os Stories e para as outras redes."],
  ["Funciona para jogos fora do Brasil?", "Sim. A plataforma cobre 39 países em seis continentes, das principais ligas europeias e sul-americanas a Ásia, América do Norte, Oceania e África, além das competições de seleções."],
  ["Meus dados ficam privados?", "Você decide. Em cada post dá para escolher quem vê: todo mundo, só quem segue você ou só você. E o perfil inteiro pode ficar privado, nas Configurações."],
];
