import React, { useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { EmotionId, MemoryOrb } from '../types/memory';
import { EMOTIONS, EMOTION_MAP } from '../data/emotions';
import { getAllDatesOfYear } from '../utils/dates';
import { MemoryOrbVisual } from './MemoryOrbVisual';

interface YearGridViewProps {
  orbs: Record<string, MemoryOrb>;
  onSelectOrb: (orb: MemoryOrb) => void;
  onPaintEmptyDate: (date: string) => void;
}

export const YearGridView: React.FC<YearGridViewProps> = ({
  orbs,
  onSelectOrb,
  onPaintEmptyDate,
}) => {
  const currentYear = new Date().getFullYear();
  const availableYears = useMemo(() => {
    const years = new Set<number>([2026, currentYear]);
    Object.keys(orbs).forEach((k) => {
      const y = Number(k.slice(0, 4));
      if (!Number.isNaN(y)) years.add(y);
    });
    return Array.from(years).sort((a, b) => a - b);
  }, [orbs, currentYear]);

  const [selectedYear, setSelectedYear] = useState<number>(
    availableYears.includes(2026) ? 2026 : currentYear
  );
  const [filterEmotion, setFilterEmotion] = useState<EmotionId | null>(null);

  const allDates = useMemo(() => getAllDatesOfYear(selectedYear), [selectedYear]);

  const yearOrbs = useMemo(() => {
    return allDates.map((d) => orbs[d]).filter((o): o is MemoryOrb => Boolean(o));
  }, [allDates, orbs]);

  const topEmotions = useMemo(() => {
    const counts: Partial<Record<EmotionId, number>> = {};
    for (const orb of yearOrbs) {
      const top = orb.emotions[0];
      if (top) counts[top.id] = (counts[top.id] ?? 0) + 1;
    }
    return (Object.entries(counts) as [EmotionId, number][])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
  }, [yearOrbs]);

  return (
    <div className="relative flex flex-col h-full overflow-hidden">
      {/* Header & Year Switcher */}
      <header className="px-5 pt-4 pb-2 flex items-center justify-between">
        <div>
          <h1 className="font-serif-display text-[30px] leading-none text-white">
            Yıl Küreleri
          </h1>
          <p className="text-xs text-white/50 mt-1">
            {yearOrbs.length} / {allDates.length} gün boyandı
          </p>
        </div>

        <div className="flex items-center p-1 rounded-full bg-white/[0.07] border border-white/10">
          {availableYears.map((y) => (
            <button
              key={y}
              type="button"
              onClick={() => {
                setSelectedYear(y);
                setFilterEmotion(null);
              }}
              className={`px-3.5 py-1 rounded-full text-xs font-semibold transition ${
                selectedYear === y
                  ? 'bg-white text-[#090910] shadow'
                  : 'text-white/55 hover:text-white'
              }`}
            >
              {y}
            </button>
          ))}
        </div>
      </header>

      {/* Emotion Pattern Filter Strip */}
      {yearOrbs.length > 0 && (
        <div className="px-5 pb-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setFilterEmotion(null)}
            className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-medium border transition ${
              filterEmotion === null
                ? 'bg-white/15 border-white/30 text-white'
                : 'bg-white/[0.04] border-white/10 text-white/55'
            }`}
          >
            Tümü ({yearOrbs.length})
          </button>
          {topEmotions.map(([emoId, count]) => {
            const emo = EMOTION_MAP[emoId];
            const active = filterEmotion === emoId;
            return (
              <button
                key={emoId}
                type="button"
                onClick={() => setFilterEmotion(active ? null : emoId)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium border transition ${
                  active
                    ? 'bg-white/18 border-white/40 text-white'
                    : 'bg-white/[0.04] border-white/10 text-white/65 hover:bg-white/[0.08]'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{
                    backgroundColor: emo.color,
                    boxShadow: `0 0 8px ${emo.color}`,
                  }}
                />
                {emo.label} · {count}
              </button>
            );
          })}
          {EMOTIONS.filter((e) => !topEmotions.some(([id]) => id === e.id))
            .slice(0, 4)
            .map((emo) => {
              const active = filterEmotion === emo.id;
              return (
                <button
                  key={emo.id}
                  type="button"
                  onClick={() => setFilterEmotion(active ? null : emo.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium border transition ${
                    active
                      ? 'bg-white/18 border-white/40 text-white'
                      : 'bg-white/[0.03] border-white/[0.08] text-white/50 hover:bg-white/[0.08]'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: emo.color }}
                  />
                  {emo.label}
                </button>
              );
            })}
        </div>
      )}

      {/* 365-Orb Mosaic Widget Card */}
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 pb-6">
        <div className="rounded-[28px] bg-[#0b0a12]/90 border border-white/[0.1] p-3.5 shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
          {yearOrbs.length === 0 && (
            <div className="mb-3 px-3 py-2.5 rounded-2xl bg-violet-500/10 border border-violet-400/20 flex items-center gap-2.5 text-xs text-violet-100/90">
              <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
              <span>
                <strong>{selectedYear}</strong> henüz bomboş! Herhangi bir boş küreye dokunup ilk anını boyayabilirsin.
              </span>
            </div>
          )}

          <div className="grid grid-cols-14 gap-[5px] place-items-center">
            {allDates.map((dateKey) => {
              const orb = orbs[dateKey];
              const matchesFilter =
                !filterEmotion ||
                Boolean(orb?.emotions.some((e) => e.id === filterEmotion));

              return (
                <div
                  key={dateKey}
                  className={`transition-opacity duration-300 ${
                    filterEmotion && !matchesFilter ? 'opacity-15' : 'opacity-100'
                  }`}
                >
                  <MemoryOrbVisual
                    emotions={orb?.emotions}
                    size={21}
                    fastMode
                    interactive
                    emptyLabel={dateKey}
                    onClick={() => {
                      if (orb) onSelectOrb(orb);
                      else onPaintEmptyDate(dateKey);
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <p className="mt-3 text-center text-[11px] text-white/40">
          Herhangi bir küreye dokunarak o günün anısını ve fotoğraflarını açabilirsin.
        </p>
      </div>
    </div>
  );
};
