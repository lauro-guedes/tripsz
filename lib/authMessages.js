export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Mensagens do Supabase em português. `registered`: o que dizer quando o e-mail já tem conta. */
export function authMessage(m = "", { registered = "Este e-mail já tem conta. Entre com ele ou redefina a senha." } = {}) {
  if (/already registered|already been registered/i.test(m)) return registered;
  if (/invalid login credentials/i.test(m)) return "E-mail ou senha incorretos.";
  if (/email not confirmed/i.test(m)) return "Confirme seu e-mail antes de entrar (veja sua caixa de entrada).";
  if (/rate limit|too many|for security purposes/i.test(m)) return "Muitas tentativas. Aguarde um pouco e tente de novo.";
  if (/different from the old/i.test(m)) return "Escolha uma senha diferente da atual.";
  if (/session missing|expired/i.test(m)) return "Este link expirou. Peça um novo.";
  if (/password/i.test(m)) return "A senha precisa ter 8 ou mais caracteres, com maiúscula e minúscula.";
  return "Não foi possível concluir agora. Tente de novo.";
}

/** Com a confirmação de e-mail ligada, o Supabase não dá erro para e-mail repetido: devolve um usuário sem identidades. */
export const isRepeatedSignup = (data) => Array.isArray(data?.user?.identities) && data.user.identities.length === 0;

export const passwordChecks = (p = "") => ({ upper: /[A-Z]/.test(p), lower: /[a-z]/.test(p), len: p.length >= 8 });
export const passwordOk = (p) => Object.values(passwordChecks(p)).every(Boolean);
