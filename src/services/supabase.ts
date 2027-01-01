import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { loadSettings } from './storage';

let cachedClient: SupabaseClient | null = null;
let cachedKey = '';

export function getSupabaseConfig(): { url: string; anonKey: string; source: 'env' | 'settings' | 'none' } {
  const envUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
  const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';
  if (envUrl && envKey) {
    return { url: envUrl, anonKey: envKey, source: 'env' };
  }
  const settings = loadSettings();
  const sUrl = settings.supabaseUrl?.trim() ?? '';
  const sKey = settings.supabaseAnonKey?.trim() ?? '';
  if (sUrl && sKey) {
    return { url: sUrl, anonKey: sKey, source: 'settings' };
  }
  return { url: '', anonKey: '', source: 'none' };
}

export function isSupabaseConfigured(): boolean {
  const cfg = getSupabaseConfig();
  return Boolean(cfg.url && cfg.anonKey);
}

export function getSupabaseClient(): SupabaseClient | null {
  const cfg = getSupabaseConfig();
  if (!cfg.url || !cfg.anonKey) {
    cachedClient = null;
    cachedKey = '';
    return null;
  }
  const sig = `${cfg.url}|${cfg.anonKey}`;
  if (cachedClient && cachedKey === sig) {
    return cachedClient;
  }
  cachedClient = createClient(cfg.url, cfg.anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
  cachedKey = sig;
  return cachedClient;
}

export function resetSupabaseClient(): void {
  cachedClient = null;
  cachedKey = '';
}
