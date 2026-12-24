export default function manifest() {
  return {
    name: "Vou de Arquibancada — roteiros de futebol",
    short_name: "Vou de Arquibancada",
    description: "Monte roteiros de viagem pra jogos de futebol e acompanhe seu Passaporte de Estádios.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#0B3D2E",
    icons: [
      {
        src: "/icon.png",
        sizes: "any",
        type: "image/png",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
