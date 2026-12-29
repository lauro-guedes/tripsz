/**
 * Mapa do painel administrativo: módulos, rotas e o que cada papel pode fazer em cada um.
 * Puro (roda no navegador e no servidor). O navegador usa só para montar o menu; quem decide o acesso é lib/adminAuth.js.
 */
export const ROLES = { admin: "Admin", moderador: "Moderador", financeiro: "Financeiro", suporte: "Suporte", conteudo: "Conteúdo" };
const ORDER = Object.keys(ROLES);

// T = Total (ler e alterar), L = Ler, - = sem acesso. Na ordem: admin, moderador, financeiro, suporte, conteúdo.
const m = (key, group, label, title, icon, access) => ({ key, group, label, title, icon, access, path: key === "painel" ? "/admin" : `/admin/${key}` });
export const MODULES = [
  m("painel", "Visão geral", "Painel", "Painel", "house", "TLLLL"),
  m("crescimento", "Visão geral", "Crescimento", "Crescimento", "compass", "TLLLL"),
  m("receita", "Visão geral", "Receita", "Receita e projeção", "crown", "T-T--"),
  m("usuarios", "Pessoas", "Usuários", "Usuários", "user", "TL-T-"),
  m("moderacao", "Pessoas", "Moderação", "Moderação", "flag", "TT-L-"),
  m("suporte", "Pessoas", "Suporte", "Suporte", "comment", "T--T-"),
  m("estadios", "Conteúdo", "Estádios", "Estádios", "stadium", "T---T"),
  m("jogos", "Conteúdo", "Jogos", "Jogos e importação", "soccerBall", "T---T"),
  m("publicacoes", "Conteúdo", "Publicações", "Publicações e fotos", "camera", "TT--L"),
  m("roteiros", "Conteúdo", "Roteiros", "Roteiros", "route", "T---T"),
  m("conquistas", "Gamificação e receita", "Conquistas", "Conquistas e níveis", "trophy", "T---L"),
  m("planos", "Gamificação e receita", "Planos", "Planos e assinaturas", "crown", "L-LL-"),
  m("pagamentos", "Gamificação e receita", "Pagamentos", "Pagamentos e falhas", "check", "L-T--"),
  m("comunicacao", "Gamificação e receita", "Comunicação", "Comunicação", "megaphone", "T---T"),
  m("sistema", "Sistema", "Integrações", "Integrações e saúde", "globe", "T-L--"),
  m("equipe", "Sistema", "Equipe", "Equipe e permissões", "users", "T----"),
  m("auditoria", "Sistema", "Auditoria", "Auditoria", "shieldCheck", "L----"),
  m("configuracoes", "Sistema", "Configurações", "Configurações", "lock", "T----"),
];
export const moduleByKey = (key) => MODULES.find((x) => x.key === key) || null;

/** "write" (Total), "read" (Ler) ou null (sem acesso). Papel ou módulo desconhecido: sem acesso. */
export function accessOf(role, key) {
  const mod = moduleByKey(key);
  const at = ORDER.indexOf(role);
  if (!mod || at < 0) return null;
  return { T: "write", L: "read" }[mod.access[at]] || null;
}
export const can = (role, key, level = "read") => { const a = accessOf(role, key); return a === "write" || (a === "read" && level === "read"); };

/** E-mail de torcedor: só para quem atende ou cuida da conta (a moderação vê apenas o @). */
export const seesEmail = (role) => ["admin", "financeiro", "suporte"].includes(role);

// Filtros da tela de Auditoria e as categorias que cada um junta.
export const AUDIT_FILTERS = [["todas", "Todas", null], ["usuarios", "Usuários", ["usuarios"]], ["moderacao", "Moderação", ["moderacao", "publicacoes"]], ["estadios", "Estádios", ["estadios"]], ["planos", "Planos", ["planos"]], ["equipe", "Equipe", ["equipe"]], ["exportacoes", "Exportações", ["exportacoes"]]];
