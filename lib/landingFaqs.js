import { ANNUAL_SAVING_PRICE, PLAN_PRICES, YEAR_OF_MONTHLY_PRICE } from "./plans.js";

// Perguntas frequentes da landing — fonte única (tela e dados estruturados do Google).
export const LANDING_FAQS = [
  ["O app é gratuito?", "Sim. Você pode registrar jogos, ganhar conquistas e montar roteiros sem pagar. O Passaporte libera jogos ilimitados e importação por CSV."],
  ["Como funciona o check-in?", "No estádio, abra o check-in e permita a localização. Se você estiver a até 700 metros de um estádio, o jogo entra no seu Passaporte e você ganha XP."],
  ["Posso adicionar jogos que já fui?", "Sim. Registre jogos antigos um a um, com data, times e estádio. Quem assina o Passaporte também pode importar vários de uma vez por CSV."],
  ["Como cancelo a assinatura?", "Em Minha Assinatura, na sua conta, a qualquer momento e sem multa. Seus jogos, carimbos e conquistas continuam salvos."],
  ["Como funciona o desconto anual?", `No plano anual você paga ${PLAN_PRICES.annual}/ano em vez de ${YEAR_OF_MONTHLY_PRICE} (12x ${PLAN_PRICES.monthly}), economizando ${ANNUAL_SAVING_PRICE}.`],
  ["É só futebol europeu ou inclui jogos no Brasil?", "A plataforma cobre 39 países em seis continentes, das principais ligas europeias e sul-americanas a Ásia, América do Norte, Oceania e África, além das competições de seleções."],
];
