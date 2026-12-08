-- Login e orçamentos na nuvem (decisões do dono, 29/11/2026).
--  * Número do orçamento: sequência por eletricista (nº 1, 2, 3...), dada pelo banco na primeira
--    vez que o orçamento chega à nuvem. Nunca muda depois.
--  * pdf_html: cópia exata da proposta enviada. "Meus orçamentos" abre o PDF a partir dela, então
--    o PDF sai igual ao que o cliente recebeu, mesmo que o catálogo mude depois.
--  * O app grava tudo por duas funções (salvar_orcamento e salvar_perfil). Elas rodam com a
--    permissão de quem está logado (security invoker), então as regras "dono" (RLS) continuam valendo.
-- Comparando com C#: as funções fazem o papel de um método de serviço com [Authorize] e uma
-- transação (TransactionScope) — ou grava tudo, ou não grava nada.

-------------------------------------------------------------------------------
-- 1) Projetos: número, cópia do PDF e dono preenchido sozinho
-------------------------------------------------------------------------------

alter table public.projetos
  add column numero   int,
  add column pdf_html text,
  alter column eletricista_id set default auth.uid();

create unique index projetos_numero_por_eletricista on public.projetos (eletricista_id, numero);

-- Dá o próximo número ao inserir; no update, número e dono não mudam.
create function public.numerar_projeto() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    -- Trava por eletricista: dois aparelhos enviando ao mesmo tempo não pegam o mesmo número.
    perform pg_advisory_xact_lock(hashtext(new.eletricista_id::text));
    select coalesce(max(p.numero), 0) + 1 into new.numero
      from public.projetos p where p.eletricista_id = new.eletricista_id;
  else
    new.numero := old.numero;
    new.eletricista_id := old.eletricista_id;
  end if;
  return new;
end $$;

create trigger numerar before insert or update on public.projetos
  for each row execute function public.numerar_projeto();

-------------------------------------------------------------------------------
-- 2) Salvar orçamento (insere ou atualiza) + itens de cada orçamento
-------------------------------------------------------------------------------

-- p_itens: [{ "codigo": "P001", "registro": 12, "comodo": "quarto-2", "quantidade": 2, "trocado": false }]
--   registro = id do registro do produto que o app tinha (pode faltar: aí usa o registro atual).
-- Devolve o número do orçamento.
create function public.salvar_orcamento(
  p_id               uuid,
  p_cliente_nome     text,
  p_cliente_telefone text,
  p_total            numeric,
  p_enviado          boolean,
  p_dados            jsonb,
  p_pdf_html         text,
  p_itens            jsonb
) returns int
language plpgsql security invoker set search_path = '' as $$
declare
  v_numero int;
begin
  if auth.uid() is null then
    raise exception 'É preciso entrar na conta para salvar o orçamento.';
  end if;

  insert into public.projetos as p
    (id, eletricista_id, cliente_nome, cliente_telefone, total, status, dados, pdf_html)
  values
    (p_id, auth.uid(), nullif(p_cliente_nome, ''), nullif(p_cliente_telefone, ''), p_total,
     case when p_enviado then 'enviado' else 'rascunho' end, p_dados, p_pdf_html)
  on conflict (id) do update set
    cliente_nome     = excluded.cliente_nome,
    cliente_telefone = excluded.cliente_telefone,
    total            = excluded.total,
    dados            = excluded.dados,
    pdf_html         = excluded.pdf_html,
    -- Depois de enviado, nunca volta para rascunho.
    status = case when p.status = 'rascunho' and excluded.status = 'enviado' then 'enviado' else p.status end
  returning numero into v_numero;

  delete from public.itens_projeto where projeto_id = p_id;

  insert into public.itens_projeto (projeto_id, produto_codigo, produto_id, comodo, quantidade, trocado)
  select p_id, i.codigo, coalesce(r.id, atual.id), coalesce(i.comodo, ''), i.quantidade, coalesce(i.trocado, false)
  from jsonb_to_recordset(coalesce(p_itens, '[]'::jsonb))
       as i(codigo text, registro bigint, comodo text, quantidade int, trocado boolean)
  left join public.produtos r     on r.id = i.registro and r.codigo = i.codigo
  left join public.produtos atual on atual.codigo = i.codigo and atual.stareg = 'A'
  where i.quantidade > 0 and coalesce(r.id, atual.id) is not null;

  return v_numero;
end $$;

revoke execute on function public.salvar_orcamento(uuid, text, text, numeric, boolean, jsonb, text, jsonb) from public, anon;
grant execute on function public.salvar_orcamento(uuid, text, text, numeric, boolean, jsonb, text, jsonb) to authenticated;

-------------------------------------------------------------------------------
-- 3) Salvar perfil (nome, telefone e valores de mão de obra)
-------------------------------------------------------------------------------

-- p_valores: { "S01": 80, "S05": 150 } — o que não vier é apagado (o eletricista limpou o valor).
create function public.salvar_perfil(p_nome text, p_telefone text, p_valores jsonb)
returns void
language plpgsql security invoker set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'É preciso entrar na conta para salvar o perfil.';
  end if;

  insert into public.perfis as p (id, nome, telefone)
  values (auth.uid(), nullif(p_nome, ''), nullif(p_telefone, ''))
  on conflict (id) do update set nome = excluded.nome, telefone = excluded.telefone;

  delete from public.valores_mao_de_obra v
  where v.eletricista_id = auth.uid()
    and not (coalesce(p_valores, '{}'::jsonb) ? v.servico_codigo);

  insert into public.valores_mao_de_obra (eletricista_id, servico_codigo, valor)
  select auth.uid(), chave, (valor #>> '{}')::numeric
  from jsonb_each(coalesce(p_valores, '{}'::jsonb)) as e(chave, valor)
  where jsonb_typeof(valor) = 'number' and (valor #>> '{}')::numeric >= 0
  on conflict (eletricista_id, servico_codigo) do update set valor = excluded.valor;
end $$;

revoke execute on function public.salvar_perfil(text, text, jsonb) from public, anon;
grant execute on function public.salvar_perfil(text, text, jsonb) to authenticated;
