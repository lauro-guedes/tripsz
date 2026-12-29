/** Links do menu e do rodapé para uma seção da landing. A landing lê o alvo ao abrir ("entrar" abre o login). */
export const SCROLL_TARGET_KEY = "tripsz_scroll_target";

export function rememberTarget(id) {
  try { sessionStorage.setItem(SCROLL_TARGET_KEY, id); } catch { /* sem armazenamento: só abre a landing no topo */ }
}
