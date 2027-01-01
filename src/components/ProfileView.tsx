import React, { useMemo, useRef, useState } from 'react';
import { Camera, Check, Edit2, Flame, Heart, Snowflake } from 'lucide-react';
import { MemoryOrb, UserSettings } from '../types/memory';
import { computeStreak, getRelationshipStats, getTodayKey } from '../utils/dates';
import { compressImageFile } from '../services/storage';
import { OrbPhysicsPit } from './OrbPhysicsPit';
import { KurbikFrog } from './LumaCat';

interface ProfileViewProps {
  orbs: Record<string, MemoryOrb>;
  settings: UserSettings;
  onUpdateSettings: (next: UserSettings) => void;
  onSelectOrb: (orb: MemoryOrb) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  orbs,
  settings,
  onUpdateSettings,
  onSelectOrb,
}) => {
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(settings.name);
  const fileRef = useRef<HTMLInputElement>(null);

  const todayKey = getTodayKey();
  const allOrbsList = useMemo(
    () => Object.values(orbs).sort((a, b) => a.date.localeCompare(b.date)),
    [orbs]
  );

  const streak = useMemo(
    () => computeStreak(Object.keys(orbs), todayKey),
    [orbs, todayKey]
  );
  const relStats = useMemo(
    () => getRelationshipStats(settings.anniversaryDate || '2026-11-11', todayKey),
    [settings.anniversaryDate, todayKey]
  );
  const todaySaved = Boolean(orbs[todayKey]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await compressImageFile(file, 256, 0.85);
    onUpdateSettings({ ...settings, avatarUrl: dataUrl });
  };

  const commitName = () => {
    const clean = nameDraft.trim() || 'Senin Adın';
    onUpdateSettings({ ...settings, name: clean });
    setEditingName(false);
  };

  return (
    <div className="relative flex flex-col h-full overflow-hidden">
      {/* Subtle violet top glow */}
      <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-[320px] h-[220px] rounded-full blur-[95px] bg-violet-600/25" />

      {/* Header */}
      <header className="relative z-10 pt-4 pb-2 text-center">
        <h1 className="font-serif-display text-[30px] leading-none text-white">
          Profil
        </h1>
      </header>

      {/* Avatar & Name */}
      <section className="relative z-10 flex flex-col items-center px-5 pb-3">
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleAvatarUpload}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="relative group w-20 h-20 rounded-full p-0.5 bg-gradient-to-tr from-amber-300/70 via-rose-400/70 to-violet-500/70 shadow-[0_0_28px_rgba(167,139,250,0.35)]"
          title="Profil fotoğrafını değiştir"
        >
          <div className="w-full h-full rounded-full overflow-hidden bg-[#12101e] flex items-center justify-center">
            {settings.avatarUrl ? (
              <img
                src={settings.avatarUrl}
                alt={settings.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <KurbikFrog size={58} mood="happy" />
            )}
          </div>
          <span className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-white text-[#090910] flex items-center justify-center shadow-md group-hover:scale-105 transition">
            <Camera className="w-3.5 h-3.5" />
          </span>
        </button>

        <div className="mt-2.5 flex items-center gap-1.5">
          {editingName ? (
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && commitName()}
                autoFocus
                className="w-36 px-3 py-1 rounded-full bg-white/10 border border-white/25 text-center text-sm font-semibold text-white outline-none"
              />
              <button
                type="button"
                onClick={commitName}
                className="w-7 h-7 rounded-full bg-lime-400 text-[#071105] flex items-center justify-center"
                aria-label="Kaydet"
              >
                <Check className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setNameDraft(settings.name);
                setEditingName(true);
              }}
              className="inline-flex items-center gap-1.5 text-lg font-semibold text-white hover:text-white/85 transition"
            >
              {settings.name}
              <Edit2 className="w-3.5 h-3.5 text-white/40" />
            </button>
          )}
        </div>

        {/* Relationship + Streak & Freeze Glass Cards */}
        <div className="mt-3 w-full grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-gradient-to-br from-rose-500/15 to-amber-500/10 border border-rose-300/25 backdrop-blur-xl py-2.5 px-2 flex flex-col items-center">
            <div className="flex items-center gap-1 text-base font-bold text-white">
              <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
              <span>{relStats.daysTogether}</span>
            </div>
            <span className="text-[10px] text-rose-100/75 mt-0.5">Günümüz</span>
          </div>

          <div className="rounded-2xl bg-white/[0.06] border border-white/[0.1] backdrop-blur-xl py-2.5 px-2 flex flex-col items-center">
            <div className="flex items-center gap-1 text-base font-bold text-white">
              <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span>{streak}</span>
            </div>
            <span className="text-[10px] text-white/50 mt-0.5">Günlük Seri</span>
          </div>

          <div className="rounded-2xl bg-white/[0.06] border border-white/[0.1] backdrop-blur-xl py-2.5 px-2 flex flex-col items-center">
            <div className="flex items-center gap-1 text-base font-bold text-white">
              <Snowflake className="w-3.5 h-3.5 text-sky-300" />
              <span>{settings.freezes}</span>
            </div>
            <span className="text-[10px] text-white/50 mt-0.5">Seri Koruma</span>
          </div>
        </div>

        <p className="mt-2.5 text-[11px] text-white/55">
          {todaySaved
            ? `Bugünün ruh hali kaydedildi · Toplam ${allOrbsList.length} anı küresi`
            : `Bugünün küresi henüz boyanmadı · Toplam ${allOrbsList.length} anı küresi`}
        </p>
      </section>

      {/* Interactive 2D Physics Orb Pit */}
      <OrbPhysicsPit orbs={allOrbsList} onSelectOrb={onSelectOrb} />
    </div>
  );
};
