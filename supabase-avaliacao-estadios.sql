-- Avaliação de estádios pelos torcedores: cinco itens, de 1 a 5 estrelas. É grátis para todo mundo.
-- Rode UMA vez no SQL Editor do Supabase. Só cria coisas novas (não muda nenhuma tabela que já existe) e é seguro rodar de novo.
-- A tabela fica com RLS LIGADO e SEM política: só o servidor (service_role) lê e grava. Ele confere, antes de gravar,
-- se a pessoa tem um jogo ou check-in naquele estádio.

-- ---------- 1) uma avaliação por pessoa em cada estádio (avaliar de novo atualiza a mesma linha) ----------
create table if not exists public.stadium_ratings (
  user_id uuid not null references auth.users(id) on delete cascade,
  stadium_key text not null check (char_length(stadium_key) between 3 and 240),    -- "<nome normalizado>|<país normalizado>": junta apelidos e separa estádios de mesmo nome
  stadium_name text not null check (char_length(stadium_name) between 1 and 160),  -- como a pessoa viu na tela
  -- vazio (null) = sem nota; nunca zero
  location smallint check (location between 1 and 5),   -- Localização
  comfort smallint check (comfort between 1 and 5),     -- Conforto
  pitch_view smallint check (pitch_view between 1 and 5), -- Visão do gramado
  value smallint check (value between 1 and 5),         -- Custo-benefício
  atmosphere smallint check (atmosphere between 1 and 5), -- Clima
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, stadium_key),
  constraint stadium_ratings_has_score check (num_nonnulls(location, comfort, pitch_view, value, atmosphere) > 0)
);
create index if not exists stadium_ratings_stadium_idx on public.stadium_ratings (stadium_key);
alter table public.stadium_ratings enable row level security;

-- ---------- 2) médias de um estádio: só números, nunca quem avaliou ----------
-- Com menos de 5 avaliações devolve só a quantidade; cada item também precisa de 5 notas para mostrar a média.
-- A nota geral é a média das notas de cada pessoa (quem avaliou só um item pesa igual a quem avaliou os cinco).
create or replace function public.stadium_rating_summary(p_key text)
returns table (ratings bigint, overall numeric, location numeric, comfort numeric, pitch_view numeric, value numeric, atmosphere numeric)
language sql
stable
set search_path = ''
as $$
  select
    count(*),
    case when count(*) >= 5 then round(avg(
      (coalesce(r.location, 0) + coalesce(r.comfort, 0) + coalesce(r.pitch_view, 0) + coalesce(r.value, 0) + coalesce(r.atmosphere, 0))::numeric
      / num_nonnulls(r.location, r.comfort, r.pitch_view, r.value, r.atmosphere)
    ), 1) end,
    case when count(r.location) >= 5 then round(avg(r.location), 1) end,
    case when count(r.comfort) >= 5 then round(avg(r.comfort), 1) end,
    case when count(r.pitch_view) >= 5 then round(avg(r.pitch_view), 1) end,
    case when count(r.value) >= 5 then round(avg(r.value), 1) end,
    case when count(r.atmosphere) >= 5 then round(avg(r.atmosphere), 1) end
  from public.stadium_ratings r
  where r.stadium_key = p_key;
$$;
revoke all on function public.stadium_rating_summary(text) from public, anon, authenticated;
grant execute on function public.stadium_rating_summary(text) to service_role;

-- Para desfazer: drop function public.stadium_rating_summary(text); drop table public.stadium_ratings;
