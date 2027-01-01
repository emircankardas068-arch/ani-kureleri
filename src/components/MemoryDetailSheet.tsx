import React, { useState } from 'react';
import { Edit3, Lock, MapPin, Star, Trash2, Users, X } from 'lucide-react';
import { MemoryOrb } from '../types/memory';
import { EMOTION_MAP, getDominantEmotion } from '../data/emotions';
import { formatLongDateTr } from '../utils/dates';
import { MemoryOrbVisual } from './MemoryOrbVisual';

interface MemoryDetailSheetProps {
  orb: MemoryOrb;
  onClose: () => void;
  onEdit: (orb: MemoryOrb) => void;
  onDelete: (date: string) => void;
}

export const MemoryDetailSheet: React.FC<MemoryDetailSheetProps> = ({
  orb,
  onClose,
  onEdit,
  onDelete,
}) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [zoomedPhoto, setZoomedPhoto] = useState<string | null>(null);
  const dominant = getDominantEmotion(orb.emotions);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[440px] max-h-[88dvh] rounded-t-[34px] sm:rounded-[34px] bg-[#0b0a12] border border-white/[0.12] overflow-hidden flex flex-col shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Dynamic mood glow */}
        <div
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[340px] h-[260px] rounded-full blur-[95px] opacity-40"
          style={{ background: dominant?.color ?? '#6366f1' }}
        />

        {/* Drag indicator + Close */}
        <div className="relative z-10 flex items-center justify-between px-5 pt-4 pb-1">
          <div className="w-9" />
          <div className="w-10 h-1 rounded-full bg-white/20" />
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/[0.08] border border-white/10 flex items-center justify-center text-white/75 hover:text-white transition"
            aria-label="Kapat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative z-10 overflow-y-auto no-scrollbar px-6 pb-7 pt-2">
          {/* Orb + Fanned Photos Header (matches 00:18-00:19) */}
          <div className="relative flex flex-col items-center py-3">
            {orb.photos.length > 0 && (
              <div className="flex items-center justify-center gap-2 -mb-7 z-0">
                {orb.photos.slice(0, 3).map((src, idx) => {
                  const rot = idx === 0 ? -12 : idx === 2 ? 12 : 0;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setZoomedPhoto(src)}
                      style={{ transform: `rotate(${rot}deg)` }}
                      className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-white/25 shadow-xl hover:scale-105 transition"
                    >
                      <img
                        src={src}
                        alt={`Anı fotoğrafı ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}

            <div className="relative z-10">
              <MemoryOrbVisual
                emotions={orb.emotions}
                size={142}
                isCoreMemory={orb.isCoreMemory}
              />
            </div>

            {orb.isCoreMemory && (
              <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/45 text-xs font-semibold text-amber-200 shadow-[0_0_18px_rgba(250,204,21,0.3)]">
                <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                {orb.coreTitle || 'Altın Çekirdek Anı'}
              </div>
            )}

            <h2 className="mt-4 text-lg font-semibold text-white tracking-tight">
              {formatLongDateTr(orb.date)}
            </h2>

            {orb.location && (
              <p className="mt-0.5 flex items-center gap-1 text-xs text-white/55">
                <MapPin className="w-3.5 h-3.5 text-white/45" />
                {orb.location}
              </p>
            )}

            <span
              className={`mt-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-medium border ${
                orb.visibility === 'friends'
                  ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-200'
                  : 'bg-white/[0.05] border-white/10 text-white/50'
              }`}
            >
              {orb.visibility === 'friends' ? (
                <>
                  <Users className="w-3 h-3" />
                  Arkadaşlarla Paylaşıldı
                </>
              ) : (
                <>
                  <Lock className="w-3 h-3" />
                  Sadece Bana Özel
                </>
              )}
            </span>

            {/* Emotion Badges */}
            <div className="mt-3.5 flex flex-wrap justify-center gap-2">
              {orb.emotions.map((ew) => {
                const emo = EMOTION_MAP[ew.id];
                return (
                  <span
                    key={ew.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white/[0.08] border border-white/15"
                    style={{ boxShadow: `0 0 14px -6px ${emo.color}` }}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: emo.color }}
                    />
                    {emo.label} %{ew.percent}
                  </span>
                );
              })}
            </div>
          </div>

          {/* All Photos Strip if >3 */}
          {orb.photos.length > 0 && (
            <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {orb.photos.map((src, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setZoomedPhoto(src)}
                  className="w-16 h-16 shrink-0 rounded-xl overflow-hidden border border-white/15 hover:border-white/40 transition"
                >
                  <img
                    src={src}
                    alt={`Fotoğraf ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Narrative Journal Entry */}
          <div className="mt-5 rounded-3xl bg-white/[0.04] border border-white/[0.09] p-5">
            <h3 className="font-serif-display italic text-2xl text-white/90 mb-2">
              Bugün
            </h3>
            <p className="text-[14px] leading-relaxed text-white/80 whitespace-pre-line">
              {orb.note}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="mt-5 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onEdit(orb)}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-white text-[#090910] font-semibold text-sm hover:bg-white/90 active:scale-[0.98] transition"
            >
              <Edit3 className="w-4 h-4" />
              Küreye Dokun & Düzenle
            </button>

            {confirmDelete ? (
              <button
                type="button"
                onClick={() => onDelete(orb.date)}
                className="px-4 py-3 rounded-2xl bg-rose-500 text-white font-semibold text-xs hover:bg-rose-600 transition"
              >
                Emin misin?
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="w-12 h-12 rounded-2xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-white/60 hover:text-rose-400 hover:border-rose-400/30 transition"
                aria-label="Küreye Sil"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Lightbox for photo zoom */}
      {zoomedPhoto && (
        <div
          className="fixed inset-0 z-[60] bg-black/92 flex items-center justify-center p-4"
          onClick={(e) => {
            e.stopPropagation();
            setZoomedPhoto(null);
          }}
        >
          <img
            src={zoomedPhoto}
            alt="Büyütülmüş fotoğraf"
            className="max-w-full max-h-[85dvh] rounded-2xl shadow-2xl object-contain"
          />
        </div>
      )}
    </div>
  );
};
