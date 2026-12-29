-- Painel administrativo, Lotes 3, 4 e 6: notas, exclusão de conta, suporte, segunda opinião, estádios e campanhas.
-- NÃO APLICAR sem autorização. Aplicar DEPOIS de supabase-admin-equipe-auditoria.sql.
-- Só cria coisas novas; não altera nem apaga nada do que já existe. Só o servidor (service_role) usa: RLS ligado e SEM política.

-- 1) Notas internas sobre um torcedor (visíveis só para a equipe).
create table if not exists public.admin_notes (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  author_id uuid not null,
  author_name text not null,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index if not exists admin_notes_user on public.admin_notes (user_id, created_at desc);

-- 2) Pedidos de exclusão de conta (LGPD): um Admin pede, OUTRO aprova. Sem chave estrangeira: o pedido continua existindo depois.
create table if not exists public.admin_erasures (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  user_label text not null,
  reason text not null check (char_length(reason) between 3 and 500),
  status text not null default 'pending' check (status in ('pending', 'done', 'cancelled')),
  requested_by uuid not null,
  requested_name text not null,
  created_at timestamptz not null default now(),
  decided_by uuid,
  decided_at timestamptz,
  constraint admin_erasures_two_people check (status <> 'done' or (decided_by is not null and decided_by <> requested_by))
);
create unique index if not exists admin_erasures_one_open on public.admin_erasures (user_id) where status = 'pending';

-- 3) Suporte: tickets e mensagens.
create table if not exists public.support_tickets (
  id bigint generated always as identity (start with 301) primary key,
  user_id uuid references auth.users(id) on delete cascade,
  subject text not null check (char_length(subject) between 3 and 140),
  area text not null default 'suporte' check (area in ('suporte', 'financeiro')),
  status text not null default 'open' check (status in ('open', 'review', 'resolved')),
  urgent boolean not null default false,
  created_at timestamptz not null default now(),
  first_reply_at timestamptz,
  resolved_at timestamptz
);
create index if not exists support_tickets_queue on public.support_tickets (status, created_at desc);
create index if not exists support_tickets_user on public.support_tickets (user_id);
create table if not exists public.support_messages (
  id bigint generated always as identity primary key,
  ticket_id bigint not null references public.support_tickets(id) on delete cascade,
  from_team boolean not null,
  author_name text not null,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists support_messages_ticket on public.support_messages (ticket_id, created_at);

-- 4) Denúncias "em análise": alguém pediu segunda opinião. A tabela de denúncias do app não muda.
create table if not exists public.moderation_reviews (
  target_type text not null check (target_type in ('profile', 'post', 'comment')),
  target_id text not null,
  asked_by uuid not null,
  asked_name text not null,
  reason text not null check (char_length(reason) between 3 and 500),
  created_at timestamptz not null default now(),
  primary key (target_type, target_id)
);

-- 5) Correções do catálogo de estádios. A chave é a mesma das avaliações: "<nome>|<país>".
create table if not exists public.stadium_edits (
  stadium_key text primary key check (char_length(stadium_key) between 3 and 240),
  name text not null check (char_length(name) between 2 and 160),
  nickname text check (char_length(nickname) <= 160),
  city text check (char_length(city) <= 120),
  country text check (char_length(country) <= 80),
  capacity integer check (capacity between 0 and 300000),
  clubs text check (char_length(clubs) <= 300),
  opened smallint check (opened between 1800 and 2100),
  lat double precision check (lat between -90 and 90),
  lon double precision check (lon between -180 and 180),
  source text check (char_length(source) <= 80),
  status text not null default 'published' check (status in ('published', 'pending')),
  updated_by uuid,
  updated_at timestamptz not null default now()
);
-- Pares que alguém já olhou e disse: não é o mesmo estádio. (a sempre menor que b)
create table if not exists public.stadium_distinct (
  key_a text not null,
  key_b text not null,
  created_at timestamptz not null default now(),
  primary key (key_a, key_b),
  check (key_a < key_b)
);

-- 6) Campanhas: só rascunhos. Não existe envio enquanto não houver provedor.
create table if not exists public.admin_campaigns (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 2 and 80),
  channel text not null check (channel in ('push', 'email', 'app')),
  title text not null check (char_length(title) between 2 and 80),
  body text not null check (char_length(body) between 2 and 500),
  audience text not null default 'all' check (audience in ('all', 'subscribers', 'free', 'inactive')),
  status text not null default 'draft' check (status = 'draft'),
  created_by uuid not null,
  created_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['admin_notes', 'admin_erasures', 'support_tickets', 'support_messages', 'moderation_reviews', 'stadium_edits', 'stadium_distinct', 'admin_campaigns'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to service_role', t);
  end loop;
end $$;

-- 7) Mesclar estádios, tudo ou nada: os registros, os check-ins e as avaliações do duplicado passam para o principal.
-- p_from: [{"stadium": "nome como está gravado", "country": "país como está gravado"}]. NÃO DÁ PARA DESFAZER.
create or replace function public.admin_merge_stadiums(p_from jsonb, p_to_name text, p_to_city text, p_to_country text, p_from_key text, p_to_key text)
returns jsonb
language plpgsql set search_path = '' as $$
declare v_games int := 0; v_posts int := 0; v_ratings int := 0; v_dropped int := 0;
begin
  if coalesce(trim(p_to_name), '') = '' or coalesce(p_to_key, '') = '' or jsonb_typeof(p_from) is distinct from 'array' or jsonb_array_length(p_from) = 0 then
    raise exception 'Dados da mesclagem incompletos';
  end if;
  update public.attended_games g
     set stadium = p_to_name, city = coalesce(p_to_city, g.city), country = coalesce(p_to_country, g.country)
    from jsonb_to_recordset(p_from) as f(stadium text, country text)
   where g.stadium = f.stadium and g.country is not distinct from f.country;
  get diagnostics v_games = row_count;
  update public.posts p
     set stadium_name = p_to_name, stadium_city = coalesce(p_to_city, p.stadium_city), stadium_country = coalesce(p_to_country, p.stadium_country)
    from jsonb_to_recordset(p_from) as f(stadium text, country text)
   where p.stadium_name = f.stadium and p.stadium_country is not distinct from f.country;
  get diagnostics v_posts = row_count;
  if p_from_key <> p_to_key then
    -- Quem avaliou os dois fica com a avaliação do principal.
    delete from public.stadium_ratings r where r.stadium_key = p_from_key
      and exists (select 1 from public.stadium_ratings k where k.user_id = r.user_id and k.stadium_key = p_to_key);
    get diagnostics v_dropped = row_count;
    update public.stadium_ratings set stadium_key = p_to_key, stadium_name = p_to_name where stadium_key = p_from_key;
    get diagnostics v_ratings = row_count;
    delete from public.stadium_edits where stadium_key = p_from_key;
  end if;
  return jsonb_build_object('games', v_games, 'posts', v_posts, 'ratings', v_ratings, 'ratings_dropped', v_dropped);
end $$;
revoke all on function public.admin_merge_stadiums(jsonb, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.admin_merge_stadiums(jsonb, text, text, text, text, text) to service_role;

-- 8) Excluir uma conta e os dados dela, tudo ou nada. Só com pedido aberto e aprovado por OUTRA pessoa.
-- Recusa quem tem assinatura em vigor ou pagamento registrado (esse histórico precisa ser tratado antes, fora daqui).
-- security definer: o servidor não tem permissão direta sobre auth.users.
create or replace function public.admin_erase_user(p_erasure bigint, p_by uuid)
returns void
language plpgsql security definer set search_path = '' as $$
declare v_user uuid; v_asked uuid;
begin
  select user_id, requested_by into v_user, v_asked from public.admin_erasures where id = p_erasure and status = 'pending' for update;
  if v_user is null then raise exception 'Pedido não encontrado ou já decidido'; end if;
  if v_asked = p_by then raise exception 'Quem pediu não pode aprovar'; end if;
  if exists (select 1 from public.admin_team where user_id = v_user) then raise exception 'Conta da equipe não é excluída por aqui'; end if;
  if exists (select 1 from public.subscriptions where user_id = v_user and status <> 'pending')
     or exists (select 1 from public.orders where user_id = v_user and status = 'paid') then
    raise exception 'Conta com histórico de pagamento não é excluída por aqui';
  end if;
  delete from public.orders where user_id = v_user;
  delete from public.subscriptions where user_id = v_user;
  delete from public.trip_answers where user_id = v_user;
  delete from public.attended_games where user_id = v_user;
  delete from auth.users where id = v_user; -- o resto (perfil, publicações, avaliações, seguidores...) sai junto, em cascata
  update public.admin_erasures set status = 'done', decided_by = p_by, decided_at = now() where id = p_erasure;
end $$;
revoke all on function public.admin_erase_user(bigint, uuid) from public, anon, authenticated;
grant execute on function public.admin_erase_user(bigint, uuid) to service_role;
