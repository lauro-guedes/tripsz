/** Deixa um elemento que não é botão clicável também pelo teclado (Tab, Enter e espaço). */
export const press = (onClick, extra) => ({
  role: "button",
  tabIndex: 0,
  onClick,
  onKeyDown: (e) => {
    if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      onClick?.(e);
    }
  },
  ...extra,
});
