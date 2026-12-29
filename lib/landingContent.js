/** Textos e números da landing (só conteúdo; o desenho fica em components/landing). */

export const STEPS = [
  { n: "01", icon: "stadium", title: "Registre seus jogos", body: "Faça check-in no estádio ou adicione jogos que você já viu. Cada estádio novo vira um carimbo no seu Passaporte." },
  { n: "02", icon: "trophy", title: "Ganhe XP e conquistas", body: "Pontos por jogo, estádio novo e país novo. Suba do Torcedor de Sofá até a Lenda e desbloqueie selos." },
  { n: "03", icon: "photo", title: "Poste para a turma", body: "Compartilhe check-ins, fotos e conquistas no feed do Vou de Arquibancada e veja quem curtiu." },
  { n: "04", icon: "route", title: "Planeje a próxima", body: "Monte roteiros em torno dos jogos e combine com os amigos quem vai junto." },
];

export const STATS = [["450+", "Estádios mapeados"], ["1.2k+", "Jogos por temporada"], ["39", "Países cobertos"], ["5", "Níveis de torcedor"]];

export const STRIP_STADIUMS = ["Anfield", "Wembley", "San Siro", "Maracanã", "La Bombonera", "Camp Nou", "Olímpico", "Morumbis"];

// Nome, ícone e XP de cada nível vêm de lib/fanLevels.js; aqui, só a frase da landing.
export const LEVEL_LINES = [
  "Acompanha tudo pela TV. O primeiro passo é o primeiro carimbo.",
  "Já pisou em alguns estádios e pegou o gosto pela coisa.",
  "Colecionar estádios virou projeto: quanto mais diferente, melhor.",
  "Passaporte cheio, histórias de sobra e mais de um país.",
  "Referência na arquibancada. O seu histórico fala por você.",
];

export const PASSPORT_POINTS = ["Mural com todos os seus carimbos", "Níveis, XP e conquistas", "Cartão de compartilhamento do jogo"];
export const FEED_POINTS = ["Feed da turma dentro do app", "Carimbo, nível e XP em cada post", "Curtidas e comentários dos amigos"];

// Passaporte de demonstração: pessoa e números fictícios.
export const DEMO_PASSPORT = { name: "Marina Costa", username: "marina.costa", initials: "MC", level: "Nível 3 · Groundhopper", numbers: [["8", "estádios"], ["12", "jogos"], ["2", "países"]] };
export const DEMO_STAMPS = [
  { name: "Maracanã", country: "Brasil", visited: true },
  { name: "Mineirão", country: "Brasil", visited: true },
  { name: "La Bombonera", short: "Bombonera", country: "Argentina", visited: true },
  { name: "Camp Nou", country: "Espanha", visited: true },
  { name: "Wembley", country: "Inglaterra", visited: true },
  { name: "San Siro", country: "Itália" },
  { name: "Bernabéu", country: "Espanha" },
  { name: "Anfield", country: "Inglaterra" },
];

// Os limites vêm de lib/passportAccess.js (20 jogos no gratuito; importação só no pago).
export const PLAN_FREE = ["Passaporte de Estádios (até 20 jogos)", "Categorias, conquistas e ranking", "Perfil público compartilhável", "Busca por jogos em 39 países", "Criação de roteiros ilimitados"];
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
