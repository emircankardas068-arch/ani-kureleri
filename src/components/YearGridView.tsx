import React, { useMemo, useState } from 'react';
import { Plus, Sparkles, Star } from 'lucide-react';
import { EmotionId, MemoryOrb } from '../types/memory';
import { EMOTIONS, EMOTION_MAP } from '../data/emotions';
import { formatLongDateTr, getAllDatesOfYear } from '../utils/dates';
import { MemoryOrbVisual } from './MemoryOrbVisual';

interface YearGridViewProps {
  orbs: Record<string, MemoryOrb>;
  onSelectOrb: (orb: MemoryOrb) => void;
  onPaintEmptyDate: (date: string) => void;
  onAddCoreMemory: () => void;
}

export const YearGridView: React.FC<YearGridViewProps> = ({
  orbs,
  onSelectOrb,
  onPaintEmptyDate,
  onAddCoreMemory,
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

  const coreMemories = useMemo(() => {
    return Object.values(orbs)
      .filter((o) => o.isCoreMemory)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [orbs]);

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

      {/* Main Scrollable Area: Core Memories Golden Shelf + 365-Orb Mosaic */}
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 pb-6 space-y-3.5">
        {/* Inside Out Style Golden Core Memories Shelf */}
        <section className="rounded-[26px] bg-gradient-to-br from-amber-500/[0.14] via-[#13101d] to-rose-500/[0.1] border border-amber-300/25 p-3.5 shadow-[0_14px_34px_rgba(0,0,0,0.5)]">
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-1.5">
              <Star className="w-4 h-4 text-amber-300 fill-amber-300" />
              <h2 className="text-xs font-semibold tracking-wide text-amber-100">
                Altın Çekirdek Anılarımız
              </h2>
            </div>
            <button
              type="button"
              onClick={onAddCoreMemory}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/40 text-[10.5px] font-semibold text-amber-100 active:scale-95 transition"
            >
              <Plus className="w-3 h-3" />
              Ekle
            </button>
          </div>

          {coreMemories.length === 0 ? (
            <button
              type="button"
              onClick={onAddCoreMemory}
              className="w-full py-3.5 px-3 rounded-2xl bg-black/25 border border-dashed border-amber-300/25 hover:border-amber-300/50 flex items-center justify-between gap-3 transition group"
            >
              <div className="flex items-center gap-2">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-9 h-9 rounded-full border border-dashed border-amber-300/30 bg-amber-400/[0.06] flex items-center justify-center"
                  >
                    <Star className="w-3.5 h-3.5 text-amber-300/35" />
                  </div>
                ))}
              </div>
              <div className="text-right">
                <p className="text-xs font-medium text-amber-100/90 group-hover:text-amber-100">
                  Rafınız hazır ✨
                </p>
                <p className="text-[10.5px] text-white/45">
                  En özel günlerinizi buraya sabitleyin
                </p>
              </div>
            </button>
          ) : (
            <div className="flex items-start gap-3 overflow-x-auto no-scrollbar pb-1">
              {coreMemories.map((orb) => (
                <button
                  key={orb.date}
                  type="button"
                  onClick={() => onSelectOrb(orb)}
                  className="flex flex-col items-center gap-1.5 w-[74px] shrink-0 group active:scale-95 transition"
                >
                  <div className="p-1 rounded-full bg-amber-400/10 ring-1 ring-amber-300/45 shadow-[0_0_20px_rgba(250,204,21,0.28)]">
                    <MemoryOrbVisual
                      emotions={orb.emotions}
                      size={48}
                      fastMode
                      isCoreMemory
                    />
                  </div>
                  <span className="text-[10.5px] font-semibold text-amber-100 truncate w-full text-center">
                    {orb.coreTitle || formatLongDateTr(orb.date).slice(0, 10)}
                  </span>
                  <span className="text-[9.5px] text-white/45 -mt-1">
                    {orb.date.slice(8, 10)}.{orb.date.slice(5, 7)}.{orb.date.slice(0, 4)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Emotion Pattern Filter Strip */}
        {yearOrbs.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar px-0.5">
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
              if (!emo) return null;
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

        {/* 365-Orb Mosaic Card */}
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
                    isCoreMemory={orb?.isCoreMemory}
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

        <p className="text-center text-[11px] text-white/40">
          Herhangi bir küreye dokunarak o günün anısını ve fotoğraflarını açabilirsin.
        </p>
      </div>
    </div>
  );
};
