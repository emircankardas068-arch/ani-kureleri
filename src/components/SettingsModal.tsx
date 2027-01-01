import React, { useRef, useState } from 'react';
import {
  Check,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  RotateCcw,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { MemoryOrb, UserSettings } from '../types/memory';

interface SettingsModalProps {
  settings: UserSettings;
  orbs: Record<string, MemoryOrb>;
  onSaveSettings: (next: UserSettings) => void;
  onClearDemo: () => Promise<void>;
  onRestoreDemo: () => Promise<void>;
  onImportOrbs: (imported: MemoryOrb[]) => Promise<void>;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  orbs,
  onSaveSettings,
  onClearDemo,
  onRestoreDemo,
  onImportOrbs,
  onClose,
}) => {
  const [name, setName] = useState(settings.name);
  const [partnerName, setPartnerName] = useState(settings.partnerName || 'rivriv <3 emoş');
  const [anniversaryDate, setAnniversaryDate] = useState(
    settings.anniversaryDate || '2026-11-11'
  );
  const [location, setLocation] = useState(settings.defaultLocation);
  const [apiKey, setApiKey] = useState(settings.geminiApiKey);
  const [model, setModel] = useState(settings.geminiModel || 'gemini-2.5-flash');
  const [showKey, setShowKey] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const importRef = useRef<HTMLInputElement>(null);

  const demoCount = Object.values(orbs).filter((o) => o.isDemo).length;
  const userCount = Object.values(orbs).filter((o) => !o.isDemo).length;

  const handleSave = () => {
    onSaveSettings({
      ...settings,
      name: name.trim() || 'Ruveyda',
      partnerName: partnerName.trim() || 'rivriv <3 emoş',
      anniversaryDate: anniversaryDate || '2026-11-11',
      defaultLocation: location.trim() || 'İstanbul',
      geminiApiKey: apiKey.trim(),
      geminiModel: model,
    });
    setStatusMsg('Ayarlar kaydedildi.');
    setTimeout(() => setStatusMsg(null), 2200);
  };

  const handleExport = () => {
    const payload = {
      app: 'Anı Küreleri (Luma)',
      exportedAt: new Date().toISOString(),
      orbs: Object.values(orbs),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ani-kureleri-yedek-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Yedek dosyası indirildi.');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list: MemoryOrb[] = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.orbs)
        ? parsed.orbs
        : [];
      if (!list.length) throw new Error('Geçerli küre bulunamadı');
      await onImportOrbs(list);
      setStatusMsg(`${list.length} anı küresi içe aktarıldı!`);
    } catch {
      setStatusMsg('Dosya okunamadı, geçerli bir JSON yedeği seçin.');
    }
    if (importRef.current) importRef.current.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[440px] max-h-[90dvh] rounded-t-[34px] sm:rounded-[34px] bg-[#0b0a12] border border-white/[0.12] overflow-hidden flex flex-col shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-white/[0.07]">
          <h2 className="font-serif-display text-2xl text-white">Ayarlar</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/[0.08] border border-white/10 flex items-center justify-center text-white/75 hover:text-white transition"
            aria-label="Kapat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto no-scrollbar px-5 py-4 space-y-5">
          {/* Profile basics */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/45">
              Kişisel Bilgiler
            </h3>
            <div className="space-y-2">
              <label className="block">
                <span className="text-xs text-white/65">Adın</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-2xl bg-white/[0.06] border border-white/10 px-3.5 py-2.5 text-sm text-white outline-none focus:border-white/30"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="text-xs text-white/65">Uygulama Başlığı</span>
                  <input
                    type="text"
                    value={partnerName}
                    onChange={(e) => setPartnerName(e.target.value)}
                    className="mt-1 w-full rounded-2xl bg-white/[0.06] border border-white/10 px-3.5 py-2.5 text-sm text-white outline-none focus:border-white/30"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-white/65">Başlangıç Tarihi</span>
                  <input
                    type="date"
                    value={anniversaryDate}
                    onChange={(e) => setAnniversaryDate(e.target.value)}
                    className="mt-1 w-full rounded-2xl bg-white/[0.06] border border-white/10 px-3 py-2.5 text-xs text-white outline-none focus:border-white/30"
                  />
                </label>
              </div>
              <label className="block">
                <span className="text-xs text-white/65">Varsayılan Konum</span>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="mt-1 w-full rounded-2xl bg-white/[0.06] border border-white/10 px-3.5 py-2.5 text-sm text-white outline-none focus:border-white/30"
                />
              </label>
            </div>
          </section>

          {/* Optional Gemini AI */}
          <section className="rounded-3xl bg-white/[0.04] border border-white/[0.09] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-violet-300" />
                <h3 className="text-sm font-semibold text-white">
                  Kurbik AI Asistan (İsteğe Bağlı)
                </h3>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-medium ${
                  apiKey.trim().length > 10
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/25'
                    : 'bg-white/10 text-white/60'
                }`}
              >
                {apiKey.trim().length > 10 ? 'Gemini Aktif' : 'Yerel Mod'}
              </span>
            </div>

            <p className="text-xs text-white/50 leading-relaxed">
              Anahtar girmesen de yerel akıllı asistan anında çalışır. Google AI Studio’dan ücretsiz Gemini API anahtarı eklersen Luma gerçek yapay zeka ile sohbet edip duygularını otomatik analiz eder. Anahtar sadece senin tarayıcında saklanır.
            </p>

            <div className="relative flex items-center">
              <KeyRound className="absolute left-3.5 w-4 h-4 text-white/40" />
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIzaSy... (isteğe bağlı)"
                className="w-full rounded-2xl bg-black/40 border border-white/10 pl-10 pr-10 py-2.5 text-xs text-white placeholder:text-white/30 outline-none focus:border-violet-400/50"
              />
              <button
                type="button"
                onClick={() => setShowKey((s) => !s)}
                className="absolute right-3 text-white/45 hover:text-white"
                aria-label="Anahtarı göster/gizle"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <label className="block">
              <span className="text-[11px] text-white/55">Gemini Modeli</span>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="mt-1 w-full rounded-xl bg-black/40 border border-white/10 px-3 py-2 text-xs text-white outline-none"
              >
                <option value="gemini-2.5-flash">gemini-2.5-flash (Önerilen)</option>
                <option value="gemini-2.0-flash">gemini-2.0-flash</option>
                <option value="gemini-3.5-flash">gemini-3.5-flash</option>
              </select>
            </label>
          </section>

          <button
            type="button"
            onClick={handleSave}
            className="w-full py-3 rounded-2xl bg-white text-[#090910] font-semibold text-sm flex items-center justify-center gap-2 hover:bg-white/90 active:scale-[0.98] transition"
          >
            <Check className="w-4 h-4" />
            Değişiklikleri Kaydet
          </button>

          {statusMsg && (
            <p className="text-center text-xs text-emerald-300 font-medium">
              {statusMsg}
            </p>
          )}

          {/* Demo 2026 Data Management */}
          <section className="space-y-2.5 pt-1 border-t border-white/[0.07]">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/45">
              Veri & Örnek 2026 Arşivi
            </h3>
            <p className="text-xs text-white/50">
              Kendi kürelerin: <strong className="text-white">{userCount}</strong> · Örnek 2026 küreleri: <strong className="text-white">{demoCount}</strong>
            </p>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="flex items-center justify-center gap-1.5 py-2.5 rounded-2xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 text-xs font-medium text-white transition"
              >
                <Download className="w-3.5 h-3.5" />
                Yedek İndir
              </button>

              <button
                type="button"
                onClick={() => importRef.current?.click()}
                className="flex items-center justify-center gap-1.5 py-2.5 rounded-2xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 text-xs font-medium text-white transition"
              >
                <Upload className="w-3.5 h-3.5" />
                Yedek Yükle
              </button>
              <input
                ref={importRef}
                type="file"
                accept="application/json"
                onChange={handleImport}
                className="hidden"
              />
            </div>

            {demoCount > 0 ? (
              <button
                type="button"
                onClick={async () => {
                  await onClearDemo();
                  setStatusMsg('Örnek 2026 küreleri temizlendi.');
                }}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-400/20 text-xs font-medium text-rose-200 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Örnek 2026 Verisini Temizle (Tertemiz Başla)
              </button>
            ) : (
              <button
                type="button"
                onClick={async () => {
                  await onRestoreDemo();
                  setStatusMsg('Örnek 2026 arşivi geri yüklendi.');
                }}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-2xl bg-violet-500/15 hover:bg-violet-500/25 border border-violet-400/25 text-xs font-medium text-violet-200 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Örnek 2026 Kürelerini Geri Yükle
              </button>
            )}
          </section>

          {/* PWA Install Tip */}
          <section className="rounded-2xl bg-white/[0.04] border border-white/[0.08] p-3.5 flex items-start gap-3">
            <Smartphone className="w-5 h-5 text-sky-300 shrink-0 mt-0.5" />
            <div className="text-[11.5px] text-white/60 leading-relaxed">
              <strong className="text-white/90 block mb-0.5">
                Telefonuna Uygulama Gibi Kur (PWA)
              </strong>
              Safari’de <em>Paylaş → Ana Ekrana Ekle</em>, Chrome’da ise menüden <em>Uygulamayı Yükle</em> seçeneğiyle tam ekran uygulama olarak kullanabilirsin.
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
