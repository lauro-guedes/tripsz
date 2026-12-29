"use client";
import { BRAND_NAME, LOGO_SRC, LOGO_SRC_WHITE, LOGO_RATIO } from "../../lib/brand";

// A logo é um ARQUIVO (public/logo-vou-de-arquibancada.svg): pra trocar a logo
// no site inteiro, é só trocar esse arquivo e a proporção em lib/brand.js.
// `height` é a altura de referência dos menus; a logo nova é mais "quadrada" e precisa de um pouco mais de altura para ler bem.
export function Wordmark({ onClick, height = 34, white = false, className }) {
  const h = Math.round(height * 1.3);
  return (
    <img
      src={white ? LOGO_SRC_WHITE : LOGO_SRC}
      alt={BRAND_NAME}
      width={Math.round(LOGO_RATIO * h)}
      height={h}
      className={className}
      onClick={onClick}
      style={{ cursor: onClick ? "pointer" : undefined, flexShrink: 0 }}
    />
  );
}
