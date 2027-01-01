import React, { useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Lock,
  MapPin,
  NotebookPen,
  Palette,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { ChatMessage, EmotionId, EmotionWeight, MemoryOrb, OrbVisibility } from '../types/memory';
import { EMOTIONS, EMOTION_MAP, getDominantEmotion, normalizeWeights } from '../data/emotions';
import { formatLongDateTr } from '../utils/dates';
import { compressImageFile } from '../services/storage';
import { MemoryOrbVisual } from './MemoryOrbVisual';
import { LumaCat } from './LumaCat';

interface OrbCreatorModalProps {
  date: string;
  existingOrb?: MemoryOrb;
  defaultLocation: string;
  prefill?: {
    emotions?: EmotionWeight[];
    note?: string;
    chat?: ChatMessage[];
  };
  onClose: () => void;
  onSave: (orb: MemoryOrb) => void;
}

type CreatorStep = 'emotions' | 'photos' | 'note';

export const OrbCreatorModal: React.FC<OrbCreatorModalProps> = ({
  date,
  existingOrb,
  defaultLocation,
  prefill,
  onClose,
  onSave,
}) => {
  const initialWeights: EmotionWeight[] =
    existingOrb?.emotions?.length
      ? existingOrb.emotions
      : prefill?.emotions?.length
      ? prefill.emotions
      : [];

  const [step, setStep] = useState<CreatorStep>('emotions');
  const [rawScores, setRawScores] = useState<Partial<Record<EmotionId, number>>>(() => {
    const map: Partial<Record<EmotionId, number>> = {};
    for (const w of initialWeights) {
      map[w.id] = w.percent;
    }
    return map;
  });
  const [photos, setPhotos] = useState<string[]>(existingOrb?.photos ?? []);
  const [note, setNote] = useState<string>(existingOrb?.note ?? prefill?.note ?? '');
  const [location, setLocation] = useState<string>(
    existingOrb?.location ?? defaultLocation
  );
  const [visibility, setVisibility] = useState<OrbVisibility>(
    existingOrb?.visibility ?? 'friends'
  );
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const normalizedEmotions: EmotionWeight[] = useMemo(() => {
    const entries = Object.entries(rawScores)
      .filter(([, val]) => (val ?? 0) > 0)
      .map(([id, percent]) => ({ id: id as EmotionId, percent: percent as number }));
    return normalizeWeights(entries);
  }, [rawScores]);

  const dominant = getDominantEmotion(normalizedEmotions);

  const toggleEmotion = (id: EmotionId) => {
    setRawScores((prev) => {
      const next = { ...prev };
      if (next[id]) {
        delete next[id];
      } else {
        const activeKeys = Object.keys(next) as EmotionId[];
        if (activeKeys.length >= 3) {
          // Replace the smallest weight when 3 emotions are already picked
          const smallest = activeKeys.sort((a, b) => (next[a] ?? 0) - (next[b] ?? 0))[0];
          delete next[smallest];
        }
        next[id] = 50;
      }
      return next;
    });
  };

  const updateIntensity = (id: EmotionId, value: number) => {
    setRawScores((prev) => ({ ...prev, [id]: value }));
  };

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setUploading(true);
    try {
      const remainingSlots = Math.max(0, 5 - photos.length);
      const selected = files.slice(0, remainingSlots);
      const compressed = await Promise.all(selected.map((f) => compressImageFile(f)));
      setPhotos((prev) => [...prev, ...compressed].slice(0, 5));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    if (normalizedEmotions.length === 0) return;
    const now = Date.now();
    const orb: MemoryOrb = {
      date,
      emotions: normalizedEmotions,
      note:
        note.trim() ||
        `${normalizedEmotions
          .map((e) => `${EMOTION_MAP[e.id].label} (%${e.percent})`)
          .join(' ve ')} duygularıyla geçen bir gün.`,
      location: location.trim() || undefined,
      photos,
      chat: existingOrb?.chat ?? prefill?.chat ?? [],
      visibility,
      createdAt: existingOrb?.createdAt ?? now,
      updatedAt: now,
      isDemo: false,
    };
    onSave(orb);
  };

  const lumaWhisper = (() => {
    if (step === 'photos') {
      return photos.length > 0
        ? 'Buna da bayıldım! Fotoğraflar kürene çok yakıştı.'
        : 'Bugünden bir fotoğraf koyalım mı? (En fazla 5 fotoğraf)';
    }
    if (step === 'note') {
      return 'Aylar sonra bu küreyi açtığında kendine ne söylemek istersin?';
    }
    if (dominant) return dominant.whisper;
    return 'Bugün ne hissettiysen birkaç duygu seçip küreni boya.';
  })();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-[440px] h-[100dvh] sm:h-[92dvh] sm:max-h-[860px] sm:rounded-[34px] bg-[#07070d] border border-white/[0.1] overflow-hidden flex flex-col shadow-2xl animate-sheet-up">
        {/* Ambient mood backdrop */}
        <div
          className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-[380px] h-[340px] rounded-full blur-[110px] opacity-35 transition-colors duration-700"
          style={{ background: dominant ? dominant.color : '#4c1d95' }}
        />

        {/* Top Bar */}
        <div className="relative z-10 flex items-center justify-between px-5 pt-5 pb-3">
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/[0.08] border border-white/10 flex items-center justify-center text-white/80 hover:text-white active:scale-95 transition"
            aria-label="Kapat"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="px-4 py-1.5 rounded-full bg-white/[0.07] border border-white/10 text-xs font-medium text-white/90">
            {formatLongDateTr(date)}
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={normalizedEmotions.length === 0}
            className="w-10 h-10 rounded-full flex items-center justify-center transition active:scale-95 disabled:opacity-25 disabled:bg-white/10 bg-lime-400 text-[#071105] shadow-[0_0_20px_rgba(163,230,53,0.55)]"
            aria-label="Küreye Kaydet"
          >
            <Check className="w-5 h-5 stroke-[2.6]" />
          </button>
        </div>

        {/* Hero Orb + Fanned Photos Preview */}
        <div className="relative z-10 flex flex-col items-center justify-center pt-3 pb-2 shrink-0">
          <MemoryOrbVisual emotions={normalizedEmotions} size={190} />

          {/* Fanned photos underneath orb (just like 00:16–00:17 in video!) */}
          {photos.length > 0 && (
            <div className="flex items-center justify-center -mt-4 mb-1">
              {photos.slice(0, 5).map((src, idx) => {
                const mid = (Math.min(photos.length, 5) - 1) / 2;
                const angle = (idx - mid) * 10;
                const yOff = Math.abs(idx - mid) * 4;
                return (
                  <div
                    key={idx}
                    style={{
                      transform: `rotate(${angle}deg) translateY(${yOff}px)`,
                    }}
                    className="w-12 h-14 -mx-1.5 rounded-xl overflow-hidden border-2 border-white/30 shadow-lg bg-zinc-900"
                  >
                    <img
                      src={src}
                      alt={`Anı ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                );
              })}
            </div>
          )}

          {/* Selected Emotions Summary */}
          <div className="min-h-[26px] mt-2 flex flex-wrap justify-center gap-1.5 px-4">
            {normalizedEmotions.map((ew) => {
              const emo = EMOTION_MAP[ew.id];
              return (
                <span
                  key={ew.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/[0.08] border border-white/15"
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: emo.color }}
                  />
                  {emo.label} %{ew.percent}
                </span>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() =>
              setVisibility((v) => (v === 'friends' ? 'private' : 'friends'))
            }
            className={`mt-2 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-medium border transition active:scale-95 ${
              visibility === 'friends'
                ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                : 'bg-white/[0.06] border-white/15 text-white/65'
            }`}
          >
            {visibility === 'friends' ? (
              <>
                <Users className="w-3.5 h-3.5" />
                Arkadaşlarla Paylaş
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5" />
                Sadece Bana Özel
              </>
            )}
          </button>
        </div>

        {/* Step Switcher Tabs */}
        <div className="relative z-10 px-5 pt-2 pb-2">
          <div className="grid grid-cols-3 p-1 rounded-full bg-white/[0.06] border border-white/10">
            {[
              { id: 'emotions' as const, label: 'Duygular', icon: Palette },
              {
                id: 'photos' as const,
                label: `Fotoğraf${photos.length ? ` (${photos.length})` : ''}`,
                icon: Camera,
              },
              { id: 'note' as const, label: 'Günlük', icon: NotebookPen },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = step === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStep(tab.id)}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-medium transition ${
                    active
                      ? 'bg-white text-[#090910] shadow'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step Content Area */}
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto no-scrollbar px-5 pb-4">
          {step === 'emotions' && (
            <div className="space-y-4 pt-1">
              {/* Emotion Color Grid / Wheel */}
              <div className="grid grid-cols-3 gap-2">
                {EMOTIONS.map((emo) => {
                  const isPicked = Boolean(rawScores[emo.id]);
                  return (
                    <button
                      key={emo.id}
                      type="button"
                      onClick={() => toggleEmotion(emo.id)}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-2xl border text-left transition active:scale-95 ${
                        isPicked
                          ? 'bg-white/[0.14] border-white/40 text-white shadow-lg'
                          : 'bg-white/[0.04] border-white/[0.08] text-white/70 hover:bg-white/[0.08]'
                      }`}
                      style={
                        isPicked
                          ? { boxShadow: `0 0 18px -6px ${emo.color}` }
                          : undefined
                      }
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0"
                        style={{
                          background: `radial-gradient(circle at 35% 30%, #fff 0%, ${emo.color} 55%, ${emo.secondaryColor} 100%)`,
                          boxShadow: `0 0 10px ${emo.glow}`,
                        }}
                      />
                      <span className="text-xs font-medium truncate">
                        {emo.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Mix Ratio Sliders */}
              {normalizedEmotions.length > 1 && (
                <div className="rounded-2xl bg-white/[0.05] border border-white/[0.09] p-3.5 space-y-2.5">
                  <p className="text-[11px] text-white/50 font-medium">
                    Duygu yoğunluklarını ayarla (en fazla 3 duygu)
                  </p>
                  {normalizedEmotions.map((ew) => {
                    const emo = EMOTION_MAP[ew.id];
                    return (
                      <div key={ew.id} className="flex items-center gap-3">
                        <span className="w-20 text-xs text-white/85 truncate">
                          {emo.label}
                        </span>
                        <input
                          type="range"
                          min={10}
                          max={100}
                          value={rawScores[ew.id] ?? 50}
                          onChange={(e) =>
                            updateIntensity(ew.id, Number(e.target.value))
                          }
                          style={{ accentColor: emo.color }}
                          className="flex-1 h-1.5 cursor-pointer"
                        />
                        <span className="w-9 text-right text-xs font-semibold text-white/80">
                          %{ew.percent}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {step === 'photos' && (
            <div className="pt-2 space-y-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoSelect}
                className="hidden"
              />

              {/* Fanned placeholder / uploader card like 00:14–00:16 */}
              <button
                type="button"
                disabled={photos.length >= 5 || uploading}
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-7 rounded-3xl border border-dashed border-white/25 bg-white/[0.04] hover:bg-white/[0.08] flex flex-col items-center justify-center gap-2 transition disabled:opacity-40"
              >
                <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center">
                  <Plus className="w-6 h-6 text-white" />
                </div>
                <span className="text-sm font-medium text-white/90">
                  {uploading
                    ? 'Fotoğraflar hazırlanıyor...'
                    : photos.length >= 5
                    ? 'Maksimum 5 fotoğraf eklendi'
                    : 'Galeriden Fotoğraf Seç'}
                </span>
                <span className="text-[11px] text-white/45">
                  Cihazında yerel olarak güvenle saklanır
                </span>
              </button>

              {photos.length > 0 && (
                <div className="grid grid-cols-3 gap-2.5">
                  {photos.map((src, idx) => (
                    <div
                      key={idx}
                      className="relative aspect-square rounded-2xl overflow-hidden border border-white/15 group"
                    >
                      <img
                        src={src}
                        alt={`Seçilen ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(idx)}
                        className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-rose-500 transition"
                        aria-label="Fotoğrafı kaldır"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {step === 'note' && (
            <div className="pt-2 space-y-3">
              <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-white/[0.05] border border-white/10">
                <MapPin className="w-4 h-4 text-white/45 shrink-0" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Konum (ör. Kadıköy, İstanbul)"
                  className="flex-1 bg-transparent text-xs text-white placeholder:text-white/35 outline-none"
                />
              </div>

              <textarea
                rows={6}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Bugün nasıl geçti? Seni gülümseten ya da yoran ne oldu..."
                className="w-full rounded-2xl bg-white/[0.05] border border-white/10 focus:border-white/30 p-4 text-sm leading-relaxed text-white placeholder:text-white/35 outline-none resize-none"
              />
            </div>
          )}
        </div>

        {/* Luma Cat Bottom Whisper */}
        <div className="relative z-10 px-5 pb-5 pt-2 flex flex-col items-center gap-2 bg-gradient-to-t from-[#07070d] via-[#07070d]/95 to-transparent">
          <LumaCat size={46} mood={dominant ? 'happy' : 'peaceful'} />
          <div className="px-4 py-2 rounded-2xl bg-white/[0.08] border border-white/12 text-xs text-white/85 text-center max-w-[320px]">
            {lumaWhisper}
          </div>
        </div>
      </div>
    </div>
  );
};
