import React, { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, List } from 'lucide-react';
import { MemoryOrb } from '../types/memory';
import { EMOTION_MAP, getDominantEmotion } from '../data/emotions';
import {
  getMonthCalendarCells,
  getShortWeekdayTr,
  TR_MONTHS,
  TR_WEEKDAYS_SHORT,
} from '../utils/dates';
import { MemoryOrbVisual } from './MemoryOrbVisual';

interface JournalCalendarViewProps {
  orbs: Record<string, MemoryOrb>;
  onSelectOrb: (orb: MemoryOrb) => void;
  onPaintEmptyDate: (date: string) => void;
}

export const JournalCalendarView: React.FC<JournalCalendarViewProps> = ({
  orbs,
  onSelectOrb,
  onPaintEmptyDate,
}) => {
  const [mode, setMode] = useState<'journal' | 'calendar'>('journal');
  // Default to July 2026 or current month if user already has 2027 entries
  const now = new Date();
  const hasCurrentMonthEntries = Object.keys(orbs).some((k) =>
    k.startsWith(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`)
  );
  const [year, setYear] = useState<number>(
    hasCurrentMonthEntries ? now.getFullYear() : 2026
  );
  const [month, setMonth] = useState<number>(
    hasCurrentMonthEntries ? now.getMonth() : 6 // Temmuz 2026 (iconic heavy crimson mood from video!)
  );

  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;

  const monthOrbs = useMemo(() => {
    return Object.values(orbs)
      .filter((o) => o.date.startsWith(monthPrefix))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [orbs, monthPrefix]);

  const monthDominantColor = useMemo(() => {
    if (monthOrbs.length === 0) return '#312e81';
    const counts: Record<string, number> = {};
    for (const o of monthOrbs) {
      const dom = getDominantEmotion(o.emotions);
      if (dom) counts[dom.id] = (counts[dom.id] ?? 0) + 1;
    }
    const topId = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
    return topId ? EMOTION_MAP[topId as keyof typeof EMOTION_MAP].color : '#4f46e5';
  }, [monthOrbs]);

  const calendarCells = useMemo(
    () => getMonthCalendarCells(year, month),
    [year, month]
  );

  const monthPhotos = useMemo(() => {
    const res: { src: string; orb: MemoryOrb }[] = [];
    for (const o of monthOrbs) {
      for (const src of o.photos) {
        res.push({ src, orb: o });
      }
    }
    return res.slice(0, 8);
  }, [monthOrbs]);

  const stepMonth = (delta: number) => {
    const dt = new Date(year, month + delta, 1);
    setYear(dt.getFullYear());
    setMonth(dt.getMonth());
  };

  return (
    <div className="relative flex flex-col h-full overflow-hidden">
      {/* Dynamic Mood-Tinted Ambient Atmosphere (matches 00:20–00:24!) */}
      <div
        className="pointer-events-none absolute -top-28 inset-x-0 h-[380px] blur-[115px] opacity-40 transition-colors duration-700"
        style={{ background: monthDominantColor }}
      />

      {/* Top Controls */}
      <header className="relative z-10 px-5 pt-4 pb-3 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => stepMonth(-1)}
              className="w-8 h-8 rounded-full bg-white/[0.08] border border-white/10 flex items-center justify-center text-white/75 hover:text-white transition"
              aria-label="Önceki ay"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="px-3 py-1 rounded-full bg-white/[0.08] border border-white/12 text-sm font-semibold text-white">
              {TR_MONTHS[month]} {year}
            </div>
            <button
              type="button"
              onClick={() => stepMonth(1)}
              className="w-8 h-8 rounded-full bg-white/[0.08] border border-white/10 flex items-center justify-center text-white/75 hover:text-white transition"
              aria-label="Sonraki ay"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Segmented Journal / Calendar Switch */}
          <div className="flex items-center p-1 rounded-full bg-white/[0.08] border border-white/10">
            <button
              type="button"
              onClick={() => setMode('journal')}
              className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium transition ${
                mode === 'journal'
                  ? 'bg-white text-[#090910]'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              Günlük
            </button>
            <button
              type="button"
              onClick={() => setMode('calendar')}
              className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium transition ${
                mode === 'calendar'
                  ? 'bg-white text-[#090910]'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              Takvim
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="relative z-10 flex-1 min-h-0 overflow-y-auto no-scrollbar px-5 pb-6">
        {mode === 'journal' ? (
          monthOrbs.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center">
              <p className="font-serif-display text-2xl text-white/80">
                {TR_MONTHS[month]} {year} henüz boş
              </p>
              <p className="mt-1.5 text-xs text-white/45 max-w-[240px]">
                Takvim görünümünden herhangi bir güne dokunup ilk anı küreni oluşturabilirsin.
              </p>
            </div>
          ) : (
            <div className="space-y-5 pt-1">
              {monthOrbs.map((orb) => {
                const dayNum = Number(orb.date.slice(8, 10));
                const weekday = getShortWeekdayTr(orb.date);
                return (
                  <button
                    key={orb.date}
                    type="button"
                    onClick={() => onSelectOrb(orb)}
                    className="w-full text-left flex gap-4 group active:scale-[0.99] transition"
                  >
                    {/* Date column like 00:20–00:22 */}
                    <div className="w-11 shrink-0 flex flex-col items-center pt-0.5">
                      <span className="text-xl font-bold leading-none text-white">
                        {dayNum}
                      </span>
                      <span className="text-[11px] text-white/50 mt-0.5">
                        {weekday}
                      </span>
                      <div className="mt-2">
                        <MemoryOrbVisual
                          emotions={orb.emotions}
                          size={18}
                          fastMode
                        />
                      </div>
                    </div>

                    {/* Journal Narrative */}
                    <div className="flex-1 rounded-2xl bg-white/[0.05] group-hover:bg-white/[0.09] border border-white/[0.08] p-3.5 transition">
                      <p className="text-[13.5px] leading-relaxed text-white/85 line-clamp-4">
                        {orb.note}
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        {orb.emotions.map((ew) => {
                          const emo = EMOTION_MAP[ew.id];
                          return (
                            <span
                              key={ew.id}
                              className="inline-flex items-center gap-1 text-[10.5px] text-white/60"
                            >
                              <span
                                className="w-1.5 h-1.5 rounded-full"
                                style={{ backgroundColor: emo.color }}
                              />
                              {emo.label} %{ew.percent}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )
        ) : (
          /* Monthly Orb Calendar View (matches 00:23–00:24!) */
          <div className="space-y-5 pt-1">
            <div className="grid grid-cols-7 gap-y-3 gap-x-1.5 text-center">
              {TR_WEEKDAYS_SHORT.map((wd) => (
                <div
                  key={wd}
                  className="text-[11px] font-medium text-white/45 pb-1"
                >
                  {wd}
                </div>
              ))}

              {calendarCells.map((dateKey, idx) => {
                if (!dateKey) return <div key={`empty-${idx}`} />;
                const orb = orbs[dateKey];
                const dayNum = Number(dateKey.slice(8, 10));
                return (
                  <button
                    key={dateKey}
                    type="button"
                    onClick={() => {
                      if (orb) onSelectOrb(orb);
                      else onPaintEmptyDate(dateKey);
                    }}
                    className="flex flex-col items-center gap-1 group"
                  >
                    {orb ? (
                      <MemoryOrbVisual
                        emotions={orb.emotions}
                        size={38}
                        fastMode
                        interactive
                      />
                    ) : (
                      <div className="w-[38px] h-[38px] rounded-full bg-white/[0.04] border border-white/[0.1] group-hover:border-white/30 flex items-center justify-center text-xs text-white/35 transition shadow-inner">
                        {dayNum}
                      </div>
                    )}
                    <span
                      className={`text-[10.5px] font-medium ${
                        orb ? 'text-white/80' : 'text-white/30'
                      }`}
                    >
                      {dayNum}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Bottom Month Photo Strip / Highlights */}
            <div className="rounded-3xl bg-white/[0.05] border border-white/[0.1] p-4">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold text-white/85">
                  {TR_MONTHS[month]} Özeti
                </span>
                <span className="text-[11px] text-white/45">
                  {monthOrbs.length} küre kaydedildi
                </span>
              </div>

              {monthPhotos.length > 0 ? (
                <div className="flex gap-2 overflow-x-auto no-scrollbar">
                  {monthPhotos.map((item, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => onSelectOrb(item.orb)}
                      className="w-16 h-16 shrink-0 rounded-2xl overflow-hidden border border-white/15 hover:scale-105 transition"
                    >
                      <img
                        src={item.src}
                        alt="Ay fotoğrafı"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-white/45 leading-relaxed">
                  {monthOrbs.length > 0
                    ? 'Bu aya ait anı kürelerinden birine fotoğraf eklediğinde burada albüm şeridi oluşacak.'
                    : 'Bu ay henüz boş. Takvimden bir güne dokunarak anı küresi ekleyebilirsin.'}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
