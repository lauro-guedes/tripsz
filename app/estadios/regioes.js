import { continentOf, countryKey } from "../../lib/countries";

const BRAZIL = countryKey("Brasil");

/** Filtros da lista: valor de ?pais= -> nome e quais países entram. */
export const REGIOES = {
  brasil: { label: "Brasil", inclui: (pais) => !!pais && countryKey(pais) === BRAZIL },
  europa: { label: "Europa", inclui: (pais) => continentOf(pais) === "eu" },
  "america-do-sul": { label: "América do Sul", inclui: (pais) => continentOf(pais) === "sa" },
};

/** Valor desconhecido, repetido ou ausente = null (Todos). */
export const regiaoValida = (valor) => (typeof valor === "string" && Object.hasOwn(REGIOES, valor) ? valor : null);
