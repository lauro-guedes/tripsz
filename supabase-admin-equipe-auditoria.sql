-- Painel administrativo, Lote 1: equipe (papéis) e auditoria.
-- NÃO APLICAR sem autorização. Só cria coisas novas; não altera nem apaga nada do que já existe.
-- Só o SERVIDOR (chave service_role) lê e grava: RLS ligado e SEM política, como as outras tabelas internas.

-- 1) Equipe: quem entra no painel e com qual papel.
-- Os e-mails de ADMIN_EMAILS (Vercel) continuam sendo Admin mesmo sem linha aqui, para ninguém ficar trancado do lado de fora.
create table if not exists public.admin_team (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'moderador', 'financeiro', 'suporte', 'conteudo')),
  status text not null default 'active' check (status in ('active', 'disabled')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.admin_team enable row level security;
revoke all on public.admin_team from anon, authenticated;
grant select, insert, update, delete on public.admin_team to service_role;

-- 2) Auditoria: registro permanente. Sem chave estrangeira de propósito: a linha continua existindo se a conta for apagada.
create table if not exists public.admin_audit (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  actor_id uuid not null,
  actor_name text not null,                       -- nome curto na hora da ação ("Ana P.")
  actor_role text not null,
  category text not null check (category in ('usuarios', 'moderacao', 'suporte', 'estadios', 'jogos', 'publicacoes', 'roteiros', 'conquistas', 'planos', 'comunicacao', 'sistema', 'equipe', 'exportacoes')),
  action text not null check (char_length(action) between 1 and 120),
  target_type text,
  target_id text,
  target_label text check (target_label is null or char_length(target_label) <= 160),
  reason text check (reason is null or char_length(reason) <= 500),
  ip inet,
  details jsonb
);
create index if not exists admin_audit_recent on public.admin_audit (created_at desc, id desc);
create index if not exists admin_audit_category on public.admin_audit (category, created_at desc);
alter table public.admin_audit enable row level security;
revoke all on public.admin_audit from anon, authenticated, service_role;
grant select, insert on public.admin_audit to service_role;

-- Nem o servidor altera ou apaga: além da permissão retirada acima, o próprio banco recusa.
create or replace function public.admin_audit_locked() returns trigger
language plpgsql set search_path = '' as $$
begin
  raise exception 'A auditoria é somente de inserção';
end $$;
revoke all on function public.admin_audit_locked() from public, anon, authenticated;
drop trigger if exists admin_audit_no_change on public.admin_audit;
create trigger admin_audit_no_change before update or delete on public.admin_audit
  for each row execute function public.admin_audit_locked();
drop trigger if exists admin_audit_no_truncate on public.admin_audit;
create trigger admin_audit_no_truncate before truncate on public.admin_audit
  for each statement execute function public.admin_audit_locked();
