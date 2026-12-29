/** Textos e números da landing (só conteúdo; o desenho fica em components/landing). */

export const STEPS = [
  { n: "01", icon: "stadium", title: "Registre seus jogos", body: "Faça check-in no estádio ou adicione jogos que você já viu. Cada estádio novo vira um carimbo no seu Passaporte." },
  { n: "02", icon: "trophy", title: "Ganhe XP e conquistas", body: "Pontos por jogo, estádio novo e país novo. Suba do Torcedor de Sofá até a Lenda e desbloqueie selos." },
  { n: "03", icon: "route", title: "Monte e compartilhe", body: "Planeje roteiros em torno dos jogos e compartilhe conquistas e check-ins em Stories e nas redes." },
];

export const STATS = [["450+", "Estádios mapeados"], ["1.2k+", "Jogos por temporada"], ["39", "Países cobertos"], ["5", "Níveis de torcedor"]];

export const DIFFS = [
  ["Passaporte que vira história", "Cada estádio visitado ganha um carimbo com data, jogo e companhia."],
  ["Pronto para Stories", "Conquistas, check-ins e roteiros geram cards em 9:16 para o Instagram."],
  ["Roteiros em torno dos jogos", "Escolha países, datas e times e veja os jogos possíveis e a melhor sequência de cidades."],
];

export const PROFILES = [
  { icon: "binoculars", title: "Groundhopper", body: "Seu objetivo é colecionar estádios. Quanto mais bizarro, antigo ou tradicional o campo, melhor." },
  { icon: "flame", title: "Fanático", body: "Segue o time do coração nas glórias e tragédias. Prioriza clássicos monumentais e ingressos disputados." },
  { icon: "compass", title: "Explorador", body: "Une futebol com gastronomia local, museus e noites de cerveja pré-jogo com os locais." },
];

// Passaporte de demonstração: pessoa e números fictícios.
export const DEMO_PASSPORT = { name: "Marina Costa", username: "marina.costa", initials: "MC", level: "Nível 3 · Groundhopper", numbers: [["8", "estádios"], ["12", "jogos"], ["2", "países"]], footer: "ID #0042 · Ativação 28/12/2026" };
export const DEMO_TOTALS = [["109", "Estádios"], ["10", "Conquistas"], ["158", "Jogos"]];
export const DEMO_STAMPS = [
  { name: "Maracanã", short: "Maracanã", date: "12 mar" },
  { name: "Allianz Parque", short: "Allianz", date: "03 ago" },
  { name: "La Bombonera", short: "Bombonera", date: "19 out" },
  { name: "Camp Nou", short: "Camp Nou", date: "02 nov" },
  { name: "Wembley", short: "Wembley", date: "14 dez" },
  { name: "San Siro", short: "San Siro" },
  { name: "Bernabéu", short: "Bernabéu" },
  { name: "Anfield", short: "Anfield" },
];

// Os limites vêm de lib/passportAccess.js (20 jogos no gratuito; importação em massa só no pago).
export const PLAN_FREE = [["Check-in, feed e perfil público", true], ["Roteiros ilimitados", true], ["Passaporte de Estádios (até 20 jogos)", true], ["Conquistas, níveis e ranking", true], ["Mais de 20 jogos registrados", false], ["Importação de jogos por CSV", false]];
export const PLAN_PAID = ["Tudo do plano gratuito", "Jogos ilimitados no Passaporte", "Importação de jogos por CSV", "Histórico completo de jogos", "Alertas personalizados de jogos"];

// TODO: substituir por dado real. Nada daqui aparece na tela: são os textos do layout, guardados para quando houver número e depoimentos verdadeiros.
export const SOCIAL_PROOF = {
  title: "Mais de 12 mil torcedores já carimbaram seus estádios",
  subtitle: "Gente de todas as torcidas contando a própria história, jogo a jogo.",
  quotes: [
    { text: "Comecei a anotar para não esquecer e hoje tenho 41 estádios. Minha prateleira digital favorita.", name: "Marcos R." },
    { text: "O card de conquista no Stories virou assunto no grupo da família. Todo mundo quer o seu.", name: "Júlia P." },
    { text: "Importei meus jogos antigos e vi quantos países eu já tinha pisado. Quase chorei.", name: "Carlos A." },
  ],
};
