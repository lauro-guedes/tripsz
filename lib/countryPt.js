import { COUNTRY_CODES } from "./data/geoExtras";

const CODES = new Map(Object.entries(COUNTRY_CODES).map(([name, iso]) => [name.toLowerCase(), iso]));
const HOME_NATIONS = { England: "Inglaterra", Scotland: "Escócia", Wales: "País de Gales", "Northern-Ireland": "Irlanda do Norte", "Northern Ireland": "Irlanda do Norte" };

/** País como a API escreve ("Brazil", "Czech-Republic") em português, para mostrar na tela. Sem tradução, devolve o texto original. */
export function countryPt(name) {
  if (!name) return "";
  if (HOME_NATIONS[name]) return HOME_NATIONS[name];
  const iso = CODES.get(name.toLowerCase()) || CODES.get(name.toLowerCase().replaceAll("-", " "));
  try {
    return (iso && new Intl.DisplayNames(["pt-BR"], { type: "region", fallback: "none" }).of(iso)) || name;
  } catch {
    return name; // código que não é de país
  }
}
