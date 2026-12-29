import { Auditoria, Configuracoes, Conta, Equipe, Sistema } from "./Sistema";
import { Comunicacao, Suporte } from "./Conversa";
import { Conquistas, Pagamentos, Planos, Receita } from "./Receita";
import { Crescimento, Painel } from "./Visao";
import { EstadioEditar, Estadios, Jogos, Publicacoes, Roteiros } from "./Conteudo";
import { Denuncia, Moderacao, Usuario, Usuarios } from "./Pessoas";

const LIST = { painel: Painel, crescimento: Crescimento, receita: Receita, usuarios: Usuarios, moderacao: Moderacao, suporte: Suporte, estadios: Estadios, jogos: Jogos, publicacoes: Publicacoes, roteiros: Roteiros, conquistas: Conquistas, planos: Planos, pagamentos: Pagamentos, comunicacao: Comunicacao, sistema: Sistema, equipe: Equipe, auditoria: Auditoria, configuracoes: Configuracoes, conta: Conta };
const DETAIL = { usuarios: Usuario, moderacao: Denuncia, estadios: EstadioEditar, suporte: Suporte };
/** Tela de um endereço: /admin/<módulo> ou /admin/<módulo>/<id>. Qualquer outro não existe. */
export function findView(key, parts) {
  const from = parts.length <= 1 ? LIST : parts.length === 2 ? DETAIL : {};
  return Object.hasOwn(from, key) ? from[key] : null;
}
