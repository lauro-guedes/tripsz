/** Espessura do traço (em px na tela) proporcional ao tamanho do ícone: nunca fina demais nem grossa demais. */
export const strokePx = (size) => Math.min(4, Math.max(1.5, (2 * size) / 24));

/** Para os ícones do lucide-react: strokeWidth={iconStroke(size)} (o lucide desenha numa grade de 24 e depois escala). */
export const iconStroke = (size) => (strokePx(size) * 24) / size;
