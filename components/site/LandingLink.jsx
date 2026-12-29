"use client";
import { rememberTarget } from "./scrollTarget";

/** Link para a landing já na ação certa: id de uma seção, "entrar" (login) ou "roteiro" (começar um roteiro). */
export function LandingLink({ target, children, ...props }) {
  return <a href="/" onClick={() => rememberTarget(target)} {...props}>{children}</a>;
}
