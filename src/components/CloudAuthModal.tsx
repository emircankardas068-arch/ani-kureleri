import React, { useState } from 'react';
import {
  Check,
  Cloud,
  Copy,
  Database,
  LogIn,
  LogOut,
  Mail,
  UserPlus,
  X,
} from 'lucide-react';
import { CloudProfile, UserSettings } from '../types/memory';
import { getSupabaseConfig, resetSupabaseClient } from '../services/supabase';
import { signInCloud, signOutCloud, signUpCloud } from '../services/social';

interface CloudAuthModalProps {
  settings: UserSettings;
  cloudProfile: CloudProfile | null;
  onUpdateSettings: (next: UserSettings) => void;
  onAuthSuccess: (profile: CloudProfile) => Promise<void>;
  onSignedOut: () => void;
  onClose: () => void;
}

export const CloudAuthModal: React.FC<CloudAuthModalProps> = ({
  settings,
  cloudProfile,
  onUpdateSettings,
  onAuthSuccess,
  onSignedOut,
  onClose,
}) => {
  const cfg = getSupabaseConfig();
  const [tab, setTab] = useState<'account' | 'setup'>(
    cfg.source === 'none' ? 'setup' : 'account'
  );
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signup');

  const [sbUrl, setSbUrl] = useState(settings.supabaseUrl ?? '');
  const [sbKey, setSbKey] = useState(settings.supabaseAnonKey ?? '');

  const [displayName, setDisplayName] = useState(
    settings.name === 'Senin Adın' ? '' : settings.name
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const isConfigured = Boolean(cfg.url && cfg.anonKey);

  const handleSaveSupabase = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUrl = sbUrl.trim().replace(/\/$/, '');
    const cleanKey = sbKey.trim();
    if (!cleanUrl.startsWith('https://') || cleanKey.length < 20) {
      setMessage({
        type: 'err',
        text: 'Geçerli bir Supabase Project URL (https://...) ve Anon Public Key gir.',
      });
      return;
    }
    onUpdateSettings({
      ...settings,
      supabaseUrl: cleanUrl,
      supabaseAnonKey: cleanKey,
    });
    resetSupabaseClient();
    setMessage({ type: 'ok', text: 'Supabase bağlantısı kaydedildi! Şimdi hesabına giriş yapabilirsin.' });
    setTab('account');
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setMessage({ type: 'err', text: 'E-posta ve şifre gerekli.' });
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      if (authMode === 'signup') {
        const res = await signUpCloud(email, password, displayName || settings.name);
        if (res.error) {
          setMessage({ type: 'err', text: res.error });
        } else if (res.needsEmailConfirm) {
          setMessage({
            type: 'ok',
            text: 'Hesabın oluşturuldu! Gelen kutundaki doğrulama linkine tıklayıp giriş yapabilirsin.',
          });
          setAuthMode('signin');
        } else if (res.profile) {
          await onAuthSuccess(res.profile);
          onClose();
        }
      } else {
        const res = await signInCloud(email, password);
        if (res.error) {
          setMessage({ type: 'err', text: res.error });
        } else if (res.profile) {
          await onAuthSuccess(res.profile);
          onClose();
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await signOutCloud();
      onSignedOut();
      setMessage({ type: 'ok', text: 'Çıkış yapıldı.' });
    } finally {
      setBusy(false);
    }
  };

  const copyCode = async () => {
    if (!cloudProfile?.friend_code) return;
    try {
      await navigator.clipboard.writeText(cloudProfile.friend_code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[440px] max-h-[90dvh] rounded-t-[34px] sm:rounded-[34px] bg-[#0b0a12] border border-white/[0.12] overflow-hidden flex flex-col shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-white/[0.07]">
          <div className="flex items-center gap-2">
            <Cloud className="w-5 h-5 text-violet-300" />
            <h2 className="font-serif-display text-2xl text-white">
              Bulut & Arkadaşlar
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/[0.08] border border-white/10 flex items-center justify-center text-white/75 hover:text-white"
            aria-label="Kapat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-5 pt-3">
          <div className="grid grid-cols-2 p-1 rounded-full bg-white/[0.06] border border-white/10">
            <button
              type="button"
              onClick={() => setTab('account')}
              className={`py-2 rounded-full text-xs font-semibold transition ${
                tab === 'account'
                  ? 'bg-white text-[#090910]'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              Hesabım
            </button>
            <button
              type="button"
              onClick={() => setTab('setup')}
              className={`py-2 rounded-full text-xs font-semibold transition ${
                tab === 'setup'
                  ? 'bg-white text-[#090910]'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              Supabase Kurulumu
            </button>
          </div>
        </div>

        <div className="overflow-y-auto no-scrollbar px-5 py-4 space-y-4">
          {message && (
            <div
              className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed border ${
                message.type === 'ok'
                  ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-200'
                  : 'bg-rose-500/15 border-rose-400/30 text-rose-200'
              }`}
            >
              {message.text}
            </div>
          )}

          {tab === 'account' ? (
            !isConfigured ? (
              <div className="rounded-3xl bg-white/[0.04] border border-white/10 p-5 text-center space-y-3">
                <Database className="w-8 h-8 text-violet-300 mx-auto" />
                <p className="text-sm font-semibold text-white">
                  Önce Bulut Bağlantısı Gerekli
                </p>
                <p className="text-xs text-white/55 leading-relaxed">
                  Arkadaşlarınla fotoğraf ve anı küresi paylaşmak için önce <strong>Supabase Kurulumu</strong> sekmesinden ücretsiz projeni bağla.
                </p>
                <button
                  type="button"
                  onClick={() => setTab('setup')}
                  className="px-5 py-2.5 rounded-full bg-white text-[#090910] text-xs font-semibold"
                >
                  Kuruluma Geç
                </button>
              </div>
            ) : cloudProfile ? (
              <div className="space-y-4">
                <div className="rounded-3xl bg-white/[0.05] border border-white/12 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-base font-semibold text-white">
                        {cloudProfile.display_name}
                      </p>
                      <p className="text-xs text-white/45">
                        @{cloudProfile.username}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[11px] font-medium text-emerald-200">
                      Bulut Aktif
                    </span>
                  </div>

                  <div className="rounded-2xl bg-black/35 border border-white/10 p-3 flex items-center justify-between">
                    <div>
                      <span className="text-[10.5px] text-white/45 block">
                        Arkadaş Davet Kodun
                      </span>
                      <span className="text-sm font-bold tracking-wider text-white">
                        {cloudProfile.friend_code}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={copyCode}
                      className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs text-white inline-flex items-center gap-1"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-300" />
                          Kopyalandı
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Kopyala
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-[11.5px] text-white/50 leading-relaxed">
                    Kaydettiğin tüm anı küreleri bulutla senkronize edilir. “Arkadaşlarla Paylaş” açık olan kürelerin ve fotoğrafların ekli arkadaşlarının akışına anında düşer.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={handleSignOut}
                  className="w-full py-3 rounded-2xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/25 text-rose-200 text-xs font-semibold flex items-center justify-center gap-2 transition"
                >
                  <LogOut className="w-4 h-4" />
                  Hesaptan Çıkış Yap
                </button>
              </div>
            ) : (
              <form onSubmit={handleAuthSubmit} className="space-y-3">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setAuthMode('signup')}
                    className={`flex-1 py-2 rounded-2xl text-xs font-semibold border transition flex items-center justify-center gap-1.5 ${
                      authMode === 'signup'
                        ? 'bg-white/15 border-white/30 text-white'
                        : 'bg-white/[0.03] border-white/10 text-white/55'
                    }`}
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    Yeni Hesap
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthMode('signin')}
                    className={`flex-1 py-2 rounded-2xl text-xs font-semibold border transition flex items-center justify-center gap-1.5 ${
                      authMode === 'signin'
                        ? 'bg-white/15 border-white/30 text-white'
                        : 'bg-white/[0.03] border-white/10 text-white/55'
                    }`}
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    Giriş Yap
                  </button>
                </div>

                {authMode === 'signup' && (
                  <label className="block">
                    <span className="text-xs text-white/65">Görünen Adın</span>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Örn. Deniz"
                      className="mt-1 w-full rounded-2xl bg-white/[0.06] border border-white/10 px-3.5 py-2.5 text-sm text-white outline-none focus:border-white/30"
                    />
                  </label>
                )}

                <label className="block">
                  <span className="text-xs text-white/65">E-posta</span>
                  <div className="relative mt-1">
                    <Mail className="w-4 h-4 text-white/35 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ornek@mail.com"
                      className="w-full rounded-2xl bg-white/[0.06] border border-white/10 pl-10 pr-3.5 py-2.5 text-sm text-white outline-none focus:border-white/30"
                    />
                  </div>
                </label>

                <label className="block">
                  <span className="text-xs text-white/65">Şifre</span>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="En az 6 karakter"
                    className="mt-1 w-full rounded-2xl bg-white/[0.06] border border-white/10 px-3.5 py-2.5 text-sm text-white outline-none focus:border-white/30"
                  />
                </label>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-3 rounded-2xl bg-white text-[#090910] text-sm font-semibold hover:bg-white/90 disabled:opacity-50 transition"
                >
                  {busy
                    ? 'Bekleniyor...'
                    : authMode === 'signup'
                    ? 'Hesap Oluştur ve Bağlan'
                    : 'Giriş Yap'}
                </button>
              </form>
            )
          ) : (
            /* Supabase Setup Guide + Direct Form */
            <div className="space-y-4">
              {cfg.source === 'env' ? (
                <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/30 p-3.5 text-xs text-emerald-200">
                  Supabase ortam değişkenleri (`.env` / Vercel) üzerinden otomatik olarak bağlı! Doğrudan <strong>Hesabım</strong> sekmesinden giriş yapabilirsin.
                </div>
              ) : (
                <form onSubmit={handleSaveSupabase} className="space-y-3">
                  <ol className="rounded-2xl bg-white/[0.04] border border-white/[0.09] p-3.5 space-y-1.5 text-[11.5px] text-white/70 list-decimal list-inside leading-relaxed">
                    <li>
                      <strong>supabase.com</strong> üzerinden ücretsiz proje aç.
                    </li>
                    <li>
                      <em>SQL Editor</em> bölümüne projedeki{' '}
                      <code className="text-violet-200">supabase/schema.sql</code>{' '}
                      dosyasını yapıştırıp <strong>Run</strong> de.
                    </li>
                    <li>
                      <em>Project Settings → API</em> sayfasındaki Project URL ve{' '}
                      <code className="text-violet-200">anon public</code> anahtarını aşağıya yapıştır.
                    </li>
                  </ol>

                  <label className="block">
                    <span className="text-xs text-white/65">Supabase Project URL</span>
                    <input
                      type="url"
                      value={sbUrl}
                      onChange={(e) => setSbUrl(e.target.value)}
                      placeholder="https://xxxxx.supabase.co"
                      className="mt-1 w-full rounded-2xl bg-black/40 border border-white/10 px-3.5 py-2.5 text-xs text-white placeholder:text-white/30 outline-none focus:border-violet-400/50"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs text-white/65">Anon Public Key</span>
                    <input
                      type="password"
                      value={sbKey}
                      onChange={(e) => setSbKey(e.target.value)}
                      placeholder="eyJhbGciOiJIUzI1NiIs..."
                      className="mt-1 w-full rounded-2xl bg-black/40 border border-white/10 px-3.5 py-2.5 text-xs text-white placeholder:text-white/30 outline-none focus:border-violet-400/50"
                    />
                  </label>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-2xl bg-white text-[#090910] text-xs font-semibold hover:bg-white/90 transition"
                  >
                    Supabase Bağlantısını Kaydet
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
