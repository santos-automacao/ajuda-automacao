// Conexão com o banco (Supabase). Endereço e chave pública vêm do arquivo .env.
// Comparando com C#: é como a connection string do appsettings.json, só que a chave aqui é
// PÚBLICA — quem protege os dados são as regras do banco (RLS), não o segredo da chave.
//
// Login (29/11/2026): a sessão fica guardada no aparelho (AsyncStorage; no navegador é o
// localStorage). Assim o eletricista entra uma vez e não precisa digitar a senha toda vez.
// O guia da Expo usa expo-sqlite para isso; o AsyncStorage já estava no projeto e funciona
// igual no celular, no navegador e no Expo Go, sem módulo nativo novo.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const chave = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** null quando o .env não foi configurado: o app segue com o catálogo que vem dentro dele. */
export const supabase: SupabaseClient | null =
  url && chave
    ? createClient(url, chave, {
        auth: {
          storage: AsyncStorage,
          persistSession: true,
          autoRefreshToken: true,
          // No navegador, o link do e-mail ("confirmar conta", "trocar senha") volta com a sessão
          // no endereço. No celular não há endereço para ler.
          detectSessionInUrl: Platform.OS === 'web',
        },
      })
    : null;

// No celular, só renova a sessão com o app aberto na tela (recomendação do Supabase e da Expo).
if (supabase && Platform.OS !== 'web') {
  AppState.addEventListener('change', (estado) => {
    if (estado === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
