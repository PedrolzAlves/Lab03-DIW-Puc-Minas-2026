create table cursos (
  id        bigint generated always as identity primary key,
  nome      text not null,
  creditos  int  not null default 0
);

create table perfis (
  id        uuid primary key references auth.users(id) on delete cascade,
  nome      text not null,
  email     text not null,
  tipo      text not null default 'aluno' check (tipo in ('aluno','professor','secretaria')),
  curso_id  bigint references cursos(id) on delete set null
);

create table disciplinas (
  id            bigint generated always as identity primary key,
  nome          text not null,
  semestre      text not null,                       
  curso_id      bigint references cursos(id) on delete cascade,
  professor_id  uuid references perfis(id) on delete set null,
  status        text not null default 'aberta' check (status in ('aberta','ativa','cancelada'))
);

create table periodos_matricula (
  id          bigint generated always as identity primary key,
  semestre    text not null,
  data_inicio date not null,
  data_fim    date not null,
  encerrado   boolean not null default false
);

create table matriculas (
  id             bigint generated always as identity primary key,
  aluno_id       uuid   not null references perfis(id) on delete cascade,
  disciplina_id  bigint not null references disciplinas(id) on delete cascade,
  tipo           text   not null check (tipo in ('obrigatoria','optativa')),
  criado_em      timestamptz not null default now(),
  unique (aluno_id, disciplina_id)
);

create table cobrancas (
  id                bigint generated always as identity primary key,
  aluno_id          uuid not null references perfis(id) on delete cascade,
  semestre          text not null,
  qtd_disciplinas   int  not null,
  valor             numeric(10,2) not null,
  notificado_em     timestamptz not null default now(),
  unique (aluno_id, semestre)
);

-- 2) CRIA O PERFIL AUTOMATICAMENTE QUANDO UM USUÁRIO É CRIADO NO AUTH ----

create or replace function criar_perfil()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into perfis (id, nome, email, tipo, curso_id)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nome', new.email),
    new.email,
    coalesce(new.raw_user_meta_data->>'tipo', 'aluno'),
    nullif(new.raw_user_meta_data->>'curso_id', '')::bigint
  );
  return new;
end;
$$;

create trigger ao_criar_usuario
after insert on auth.users
for each row execute function criar_perfil();

alter table cursos             enable row level security;
alter table perfis             enable row level security;
alter table disciplinas        enable row level security;
alter table periodos_matricula enable row level security;
alter table matriculas         enable row level security;
alter table cobrancas          enable row level security;

create policy "logados" on cursos             for all to authenticated using (true) with check (true);
create policy "logados" on perfis             for all to authenticated using (true) with check (true);
create policy "logados" on disciplinas        for all to authenticated using (true) with check (true);
create policy "logados" on periodos_matricula for all to authenticated using (true) with check (true);
create policy "logados" on matriculas         for all to authenticated using (true) with check (true);
create policy "logados" on cobrancas          for all to authenticated using (true) with check (true);

-- Permissões da API para usuários logados (projetos novos do Supabase
-- não concedem isso automaticamente -> erro "permission denied for table")
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;



insert into cursos (nome, creditos) values
  ('Engenharia de Software', 240),
  ('Ciência da Computação', 260);

insert into disciplinas (nome, semestre, curso_id) values
  ('Algoritmos e Estruturas de Dados', '2027/1', 1),
  ('Banco de Dados',                   '2027/1', 1),
  ('Desenvolvimento de Interfaces Web','2027/1', 1),
  ('Engenharia de Requisitos',         '2027/1', 1),
  ('Cálculo I',                        '2027/1', 2),
  ('Inteligência Artificial',          '2027/1', 2),
  ('Computação Gráfica',               '2027/1', 2);

insert into periodos_matricula (semestre, data_inicio, data_fim) values
  ('2027/1', current_date - 1, current_date + 30);  -- -1 evita problema de fuso horário (UTC x Brasil)

-- 5) PRIMEIRA SECRETARIA -------------------------------------------------
-- a) Supabase > Authentication > Users > Add user > Create new user
--    (marque "Auto Confirm User")
-- b) Rode o comando abaixo trocando o e-mail:
-- update perfis set tipo = 'secretaria', nome = 'Secretaria' where email = 'secretaria@email.com';
