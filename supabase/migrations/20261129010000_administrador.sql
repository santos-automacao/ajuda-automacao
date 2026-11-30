-- Administrador e cadastro de eletricistas (decisões do dono, 29/11/2026).
--  * Só o administrador cria contas (o cadastro aberto fica desligado no painel do Supabase).
--  * O administrador cria o eletricista com uma senha provisória; no primeiro acesso, o app
--    obriga a criar uma senha nova (perfis.trocar_senha).
--  * Quem cria a conta é a Edge Function "admin-eletricistas" (supabase/functions/), que usa a
--    chave secreta — ela nunca vai dentro do app.
-- Comparando com C#: "papel" é o Role do ASP.NET Identity ([Authorize(Roles = "Admin")]).

alter table public.perfis
  add column papel        text    not null default 'eletricista' check (papel in ('eletricista', 'admin')),
  add column trocar_senha boolean not null default false;

-- Proteção: pelo app, ninguém se promove a administrador nem cria a marca "trocar senha".
-- O eletricista só pode DESMARCAR "trocar senha" (depois de criar a senha nova).
-- Quem pode mudar tudo: a chave secreta (Edge Function) e o administrador do banco (painel/SQL).
create function public.proteger_perfil() returns trigger
language plpgsql set search_path = '' as $$
declare
  privilegiado boolean := coalesce(auth.role(), '') = 'service_role'
                          or current_user in ('postgres', 'supabase_admin');
begin
  if privilegiado then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.papel := 'eletricista';
    new.trocar_senha := false;
  else
    new.papel := old.papel;
    new.trocar_senha := old.trocar_senha and new.trocar_senha;  -- só pode ir de true para false
  end if;
  return new;
end $$;

create trigger proteger before insert or update on public.perfis
  for each row execute function public.proteger_perfil();

-- O eletricista não apaga o próprio perfil pelo app (apagar a conta é com o administrador).
drop policy "dono" on public.perfis;
create policy "dono le" on public.perfis for select to authenticated
  using (id = (select auth.uid()));
create policy "dono grava" on public.perfis for insert to authenticated
  with check (id = (select auth.uid()));
create policy "dono altera" on public.perfis for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
