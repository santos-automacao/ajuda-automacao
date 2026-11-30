// Edge Function "admin-eletricistas": só o ADMINISTRADOR usa (decisão do dono, 29/11/2026).
//   listar           → eletricistas cadastrados
//   criar            → cria a conta com senha provisória (troca obrigatória no primeiro acesso)
//   senhaProvisoria  → dá uma senha provisória nova para quem esqueceu a senha
//
// Roda no servidor do Supabase (Deno), com a chave SECRETA — ela nunca vai dentro do app.
// Comparando com C#: é um controller de API com [Authorize(Roles = "Admin")]. A conferência do
// papel é feita aqui no código (verify_jwt desligado, como pede a documentação das chaves novas).
//
// Publicar: pelo Claude (ferramenta deploy_edge_function do Supabase) ou
//   npx supabase functions deploy admin-eletricistas --no-verify-jwt
import { createClient } from 'npm:@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

/** Sempre responde 200 com { ok, ... } — o app só precisa olhar o "ok". */
const responder = (corpo: Record<string, unknown>) =>
  new Response(JSON.stringify(corpo), { headers: { ...CORS, 'Content-Type': 'application/json' } });
const falha = (erro: string) => responder({ ok: false, erro });

function chaveSecreta(): string {
  const novas = Deno.env.get('SUPABASE_SECRET_KEYS');
  if (novas) {
    try {
      const chave = JSON.parse(novas)?.default;
      if (chave) return chave;
    } catch {
      // segue para a chave antiga
    }
  }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
}

const admin = createClient(Deno.env.get('SUPABASE_URL')!, chaveSecreta(), {
  auth: { persistSession: false, autoRefreshToken: false },
});

const emailValido = (e: string) => /^\S+@\S+\.\S+$/.test(e);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return falha('Use POST.');

  // 1) Quem está chamando? (token do login, enviado pelo app)
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!token) return falha('É preciso entrar na conta.');
  const { data: quem, error: erroQuem } = await admin.auth.getUser(token);
  if (erroQuem || !quem.user) return falha('Sessão vencida. Saia e entre de novo.');

  // 2) É administrador?
  const { data: perfil } = await admin.from('perfis').select('papel').eq('id', quem.user.id).maybeSingle();
  if (perfil?.papel !== 'admin') return falha('Só o administrador pode fazer isso.');

  let corpo: Record<string, unknown>;
  try {
    corpo = await req.json();
  } catch {
    return falha('Pedido inválido.');
  }

  // ------------------------------------------------------------ listar
  if (corpo.acao === 'listar') {
    const [{ data: perfis, error: e1 }, { data: usuarios, error: e2 }, { data: projetos, error: e3 }] = await Promise.all([
      admin.from('perfis').select('id, nome, telefone, papel, trocar_senha, criado_em'),
      admin.auth.admin.listUsers({ perPage: 1000 }),
      admin.from('projetos').select('eletricista_id'),
    ]);
    if (e1 || e2 || e3) return falha('Não foi possível carregar a lista. Tente de novo.');
    const contagem = new Map<string, number>();
    for (const p of projetos ?? []) contagem.set(p.eletricista_id, (contagem.get(p.eletricista_id) ?? 0) + 1);
    const eletricistas = (perfis ?? [])
      .map((p) => {
        const u = usuarios.users.find((x) => x.id === p.id);
        return {
          id: p.id,
          nome: p.nome ?? '',
          telefone: p.telefone ?? '',
          email: u?.email ?? '',
          papel: p.papel,
          trocarSenha: p.trocar_senha,
          criadoEm: p.criado_em,
          ultimoAcesso: u?.last_sign_in_at ?? null,
          orcamentos: contagem.get(p.id) ?? 0,
        };
      })
      .sort((a, b) => (a.nome || a.email).localeCompare(b.nome || b.email, 'pt-BR'));
    return responder({ ok: true, eletricistas });
  }

  // ------------------------------------------------------------ criar
  if (corpo.acao === 'criar') {
    const nome = String(corpo.nome ?? '').trim();
    const telefone = String(corpo.telefone ?? '').trim();
    const email = String(corpo.email ?? '').trim().toLowerCase();
    const senha = String(corpo.senha ?? '');
    if (!nome) return falha('Digite o nome do eletricista.');
    if (!emailValido(email)) return falha('O e-mail não parece certo. Confira se tem @.');
    if (senha.length < 6) return falha('A senha provisória precisa ter pelo menos 6 letras ou números.');

    const { data, error } = await admin.auth.admin.createUser({
      email,
      password: senha,
      email_confirm: true, // conta criada pelo administrador: não precisa confirmar e-mail
      user_metadata: { nome },
    });
    if (error || !data.user) {
      const texto = (error?.message ?? '').toLowerCase();
      if (texto.includes('already') || texto.includes('registered') || error?.code === 'email_exists')
        return falha('Este e-mail já tem conta.');
      if (error?.code === 'weak_password' || texto.includes('password'))
        return falha('Senha provisória fraca demais. Use pelo menos 6 letras ou números.');
      return falha('Não foi possível criar a conta. Tente de novo.');
    }

    // O perfil é criado sozinho pelo banco (gatilho ao_cadastrar); aqui completa os dados.
    const { error: erroPerfil } = await admin
      .from('perfis')
      .upsert({ id: data.user.id, nome, telefone: telefone || null, trocar_senha: true });
    if (erroPerfil) return falha('A conta foi criada, mas o nome não foi salvo. Confira na lista.');
    return responder({ ok: true, id: data.user.id });
  }

  // ------------------------------------------------------------ senha provisória nova
  if (corpo.acao === 'senhaProvisoria') {
    const id = String(corpo.id ?? '');
    const senha = String(corpo.senha ?? '');
    if (!id) return falha('Escolha o eletricista.');
    if (id === quem.user.id) return falha('Para trocar a sua própria senha, use "Esqueci a senha".');
    if (senha.length < 6) return falha('A senha provisória precisa ter pelo menos 6 letras ou números.');
    const { error } = await admin.auth.admin.updateUserById(id, { password: senha });
    if (error) return falha('Não foi possível trocar a senha. Tente de novo.');
    await admin.from('perfis').update({ trocar_senha: true }).eq('id', id);
    return responder({ ok: true });
  }

  return falha('Ação desconhecida.');
});
