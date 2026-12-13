-- Leitor estatístico do conector Muse (produção, somente leitura).
--
-- Cria o papel SEM LOGIN sie_cpc_muse_leitor, usado apenas pela Edge Function
-- muse-cpc-estatisticas via SET LOCAL ROLE dentro de transação READ ONLY.
-- O papel recebe somente SELECT nas fontes estatísticas dos dashboards e
-- EXECUTE nas funções de leitura que os dashboards chamam. Nenhum INSERT,
-- UPDATE, DELETE, TRUNCATE, DDL, criação de papel ou acesso a Auth/Storage.
--
-- Escopo de linhas: o mesmo universo do Comando do CPC (árvore ativa de
-- unidades a partir da sigla CPC), conferido ao final desta migração.
--
-- Reversão: ver bloco comentado no fim do arquivo.

set local lock_timeout = '10s';
set local statement_timeout = '5min';

do $$
begin
  if not exists (select 1 from pg_catalog.pg_roles where rolname = 'sie_cpc_muse_leitor') then
    create role sie_cpc_muse_leitor nologin noinherit;
  end if;
  if (select count(*) from public.unidades where sigla = 'CPC' and ativo is true) <> 1 then
    raise exception 'Muse: unidade CPC ativa não encontrada de forma única.';
  end if;
end $$;

-- NOSUPERUSER não é aceito no Supabase (postgres não é superusuário); o papel já nasce
-- sem superusuário e a autoverificação abaixo confere rolsuper = false.
alter role sie_cpc_muse_leitor nologin nocreatedb nocreaterole noreplication nobypassrls noinherit connection limit 0;
comment on role sie_cpc_muse_leitor is 'Leitor estatístico do Muse: sem login, somente SELECT nas fontes dos dashboards; usado via SET LOCAL ROLE em transação READ ONLY pela Edge muse-cpc-estatisticas.';

-- A conexão interna da Edge Function (SUPABASE_DB_URL) entra como postgres e
-- reduz seus privilégios para este papel em cada transação.
grant sie_cpc_muse_leitor to postgres;

grant usage on schema public to sie_cpc_muse_leitor;

-- Fontes lidas pelos dashboards (diretamente ou dentro das RPCs).
do $$
declare
  t text;
  tabelas text[] := array[
    'ocorrencias','tcos','unidades','escolas',
    'territorio_cpc_bairro_aliases','territorio_cpc_bairros','territorio_cpc_setores','territorio_cpc_sisc','territorio_cpc_aisc',
    'cipa_ocorrencias_ambientais','cipa_fauna','cipa_termos_embargo','cipa_autos_infracao',
    'cipg_servicos_guarda','cipg_eventos_guarda',
    'giro_abordagens','cavalaria_servicos_produtividade','ciptur_autos_infracao'
  ];
begin
  foreach t in array tabelas loop
    if to_regclass('public.'||t) is null then
      raise exception 'Muse: tabela public.% não existe.', t;
    end if;
    execute format('revoke all on table public.%I from sie_cpc_muse_leitor', t);
    execute format('grant select on table public.%I to sie_cpc_muse_leitor', t);
    execute format('drop policy if exists muse_leitor_select on public.%I', t);
    if t = 'ocorrencias' then
      -- Mesmo universo do Comando do CPC: árvore ativa a partir da unidade CPC
      -- (equivalente a private.unidades_acessiveis_atual() para o ADMIN do CPC).
      execute $p$
        create policy muse_leitor_select on public.ocorrencias
        for select to sie_cpc_muse_leitor
        using (unidade_id in (
          with recursive arvore as (
            select u.id, array[u.id]::uuid[] as caminho from public.unidades u where u.sigla = 'CPC' and u.ativo is true
            union all
            select u.id, a.caminho || u.id from arvore a join public.unidades u on u.parent_id = a.id
            where u.ativo is true and not u.id = any(a.caminho)
          ) select id from arvore))
      $p$;
    else
      execute format('create policy muse_leitor_select on public.%I for select to sie_cpc_muse_leitor using (true)', t);
    end if;
  end loop;
end $$;

-- Funções de leitura chamadas pelos dashboards e por suas dependências.
do $$
declare
  f regprocedure;
begin
  for f in
    select p.oid::regprocedure from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname in (
      'obter_dados_dashboard','obter_dados_dashboard_territorial',
      'obter_tcos_dashboard','obter_tcos_dashboard_territorial',
      'conducoes_estatisticas','normalizar_bairro_sisc')
  loop
    execute format('grant execute on function %s to sie_cpc_muse_leitor', f);
  end loop;
end $$;

-- Autoverificação: aborta a migração se algo divergir.
do $$
declare
  n_leitor bigint;
  n_cpc bigint;
  n_todas bigint;
  ini date := current_date - 31;
begin
  if exists (
    select 1 from pg_catalog.pg_class c, aclexplode(c.relacl) a
    where a.grantee = 'sie_cpc_muse_leitor'::regrole and a.privilege_type <> 'SELECT'
  ) or exists (
    select 1 from pg_catalog.pg_attribute t, aclexplode(t.attacl) a
    where a.grantee = 'sie_cpc_muse_leitor'::regrole and a.privilege_type <> 'SELECT'
  ) or exists (
    select 1 from pg_catalog.pg_namespace n, aclexplode(n.nspacl) a
    where a.grantee = 'sie_cpc_muse_leitor'::regrole and a.privilege_type <> 'USAGE'
  ) then
    raise exception 'Muse: leitor possui privilégio diferente de SELECT.';
  end if;
  if exists (
    select 1 from pg_catalog.pg_roles r
    where r.rolname = 'sie_cpc_muse_leitor'
      and (r.rolsuper or r.rolbypassrls or r.rolcreaterole or r.rolcreatedb or r.rolcanlogin or r.rolreplication)
  ) then
    raise exception 'Muse: atributos do leitor não são restritos.';
  end if;

  set local role sie_cpc_muse_leitor;
  select count(*) into n_leitor from public.ocorrencias;
  -- As mesmas chamadas da Edge Function precisam funcionar com o papel restrito.
  perform jsonb_array_length(public.obter_dados_dashboard_territorial(ini, current_date));
  perform jsonb_array_length(public.obter_tcos_dashboard_territorial(ini, current_date));
  perform 1 from public.giro_abordagens limit 1;
  perform 1 from public.cavalaria_servicos_produtividade limit 1;
  perform 1 from public.ciptur_autos_infracao limit 1;
  perform 1 from public.cipa_fauna limit 1;
  perform 1 from public.cipa_termos_embargo limit 1;
  perform 1 from public.cipa_autos_infracao limit 1;
  perform 1 from public.cipg_servicos_guarda limit 1;
  perform 1 from public.cipg_eventos_guarda limit 1;
  reset role;

  with recursive arvore as (
    select u.id, array[u.id]::uuid[] as caminho from public.unidades u where u.sigla = 'CPC' and u.ativo is true
    union all
    select u.id, a.caminho || u.id from arvore a join public.unidades u on u.parent_id = a.id
    where u.ativo is true and not u.id = any(a.caminho)
  )
  select count(*) into n_cpc from public.ocorrencias where unidade_id in (select id from arvore);
  select count(*) into n_todas from public.ocorrencias;

  if n_leitor <> n_cpc then
    raise exception 'Muse: leitor vê % ocorrências; o universo do CPC tem %.', n_leitor, n_cpc;
  end if;
  raise notice 'Muse: leitor vê % ocorrências (universo CPC). Fora da árvore ativa do CPC: %.', n_leitor, n_todas - n_cpc;
end $$;

-- Reversão (executar somente se for desativar o conector):
-- do $$ declare t text; begin
--   for t in select tablename from pg_policies where policyname = 'muse_leitor_select' and schemaname = 'public' loop
--     execute format('drop policy muse_leitor_select on public.%I', t);
--   end loop; end $$;
-- revoke all on all tables in schema public from sie_cpc_muse_leitor;
-- revoke all on all functions in schema public from sie_cpc_muse_leitor;
-- revoke usage on schema public from sie_cpc_muse_leitor;
-- revoke sie_cpc_muse_leitor from postgres;
-- drop role sie_cpc_muse_leitor;
