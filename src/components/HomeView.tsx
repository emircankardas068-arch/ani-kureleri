import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Heart,
  Image as ImageIcon,
  Palette,
  Settings,
  Sparkles,
  Star,
  Wind,
} from 'lucide-react';
import { ChatMessage, EmotionWeight, MemoryOrb, UserSettings } from '../types/memory';
import { EMOTION_MAP, getDominantEmotion } from '../data/emotions';
import {
  formatLongDateTr,
  getRelationshipStats,
  getShortWeekdayTr,
  getTodayKey,
  getWeekDatesAround,
  parseDateKey,
  toDateKey,
} from '../utils/dates';
import { askLumaCompanion } from '../services/companion';
import { MemoryOrbVisual } from './MemoryOrbVisual';
import { KurbikFrog } from './LumaCat';

interface HomeViewProps {
  selectedDate: string;
  onSelectDate: (date: string) => void;
  orbs: Record<string, MemoryOrb>;
  settings: UserSettings;
  onOpenCreator: (
    date: string,
    prefill?: { emotions?: EmotionWeight[]; note?: string; chat?: ChatMessage[]; isCoreMemory?: boolean }
  ) => void;
  onOpenDetail: (orb: MemoryOrb) => void;
  onOpenBreathing: () => void;
  onOpenSettings: () => void;
  onUpdateChatForDate: (date: string, chat: ChatMessage[]) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  selectedDate,
  onSelectDate,
  orbs,
  settings,
  onOpenCreator,
  onOpenDetail,
  onOpenBreathing,
  onOpenSettings,
  onUpdateChatForDate,
}) => {
  const todayKey = getTodayKey();
  const currentOrb = orbs[selectedDate];
  const weekDates = getWeekDatesAround(selectedDate);

  const relStats = useMemo(
    () => getRelationshipStats(settings.anniversaryDate || '2026-11-11', todayKey),
    [settings.anniversaryDate, todayKey]
  );

  const [showCounterDetail, setShowCounterDetail] = useState(false);
  const [draftChat, setDraftChat] = useState<Record<string, ChatMessage[]>>({});
  const [suggestedByDate, setSuggestedByDate] = useState<Record<string, EmotionWeight[]>>({});
  const [inputText, setInputText] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const activeMessages: ChatMessage[] = (() => {
    const saved = currentOrb?.chat;
    const local = draftChat[selectedDate];
    if (local && local.length > 0) return local;
    if (saved && saved.length > 0) return saved;
    return [
      {
        id: `welcome-${selectedDate}`,
        sender: 'luma',
        text:
          selectedDate === todayKey
            ? `Vrak! Bugünün boş küresini senin için hazırladım ${settings.partnerName || 'Ruveyda'}. Bugün neler hissettin, anlatmak ister misin?`
            : `${formatLongDateTr(selectedDate)} gününden aklında kalanları Kurbik'le paylaşabilirsin.`,
        timestamp: Date.now() - 2000,
      },
      {
        id: `remind-${selectedDate}`,
        sender: 'luma',
        text: 'Su içmeyi ve gülümsemeyi unutmaman için arada sana hatırlatmamı ister misin? 🐸',
        timestamp: Date.now() - 1000,
      },
    ];
  })();

  const activeEmotions =
    currentOrb?.emotions && currentOrb.emotions.length > 0
      ? currentOrb.emotions
      : suggestedByDate[selectedDate] ?? [];

  const dominant = getDominantEmotion(activeEmotions);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [activeMessages.length, isThinking, selectedDate]);

  const shiftWeek = (days: number) => {
    const d = parseDateKey(selectedDate);
    d.setDate(d.getDate() + days);
    onSelectDate(toDateKey(d));
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = inputText.trim();
    if (!text || isThinking) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: Date.now(),
    };
    const nextHistory = [...activeMessages, userMsg];
    setDraftChat((prev) => ({ ...prev, [selectedDate]: nextHistory }));
    setInputText('');
    setIsThinking(true);
    setNotice(null);

    try {
      const res = await askLumaCompanion(
        text,
        activeMessages,
        settings.geminiApiKey,
        settings.geminiModel
      );
      const kurbikMsg: ChatMessage = {
        id: `l-${Date.now()}`,
        sender: 'luma',
        text: res.reply,
        timestamp: Date.now(),
      };
      const updated = [...nextHistory, kurbikMsg];
      setDraftChat((prev) => ({ ...prev, [selectedDate]: updated }));
      if (currentOrb) {
        onUpdateChatForDate(selectedDate, updated);
      }
      if (res.suggestedEmotions.length > 0) {
        setSuggestedByDate((prev) => ({
          ...prev,
          [selectedDate]: res.suggestedEmotions,
        }));
      }
      if (res.errorNotice) {
        setNotice(res.errorNotice);
      }
    } finally {
      setIsThinking(false);
    }
  };

  const handleOpenPaint = () => {
    const userLines = activeMessages
      .filter((m) => m.sender === 'user')
      .map((m) => m.text)
      .join(' ');
    onOpenCreator(selectedDate, {
      emotions: currentOrb?.emotions ?? suggestedByDate[selectedDate],
      note: currentOrb?.note || userLines,
      chat: activeMessages,
    });
  };

  return (
    <div className="relative flex flex-col h-full overflow-hidden">
      {/* Subtle dynamic top ambient glow */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[360px] h-[280px] rounded-full blur-[95px] opacity-35 transition-colors duration-700"
        style={{ background: dominant ? dominant.color : '#ec4899' }}
      />

      {/* Top Header with Ruveyda Title & 11.11.2026 Relationship Counter */}
      <header className="relative z-20 flex items-center justify-between px-5 pt-3.5 pb-1.5">
        <button
          type="button"
          onClick={onOpenBreathing}
          className="w-10 h-10 rounded-full bg-white/[0.06] border border-white/[0.1] flex items-center justify-center text-white/80 hover:text-white hover:bg-white/[0.12] transition active:scale-95"
          title="Kurbik ile Nefes Modu"
          aria-label="Nefes Modu"
        >
          <Wind className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center">
          <h1 className="font-serif-display text-[30px] leading-none tracking-wide text-white drop-shadow">
            {settings.partnerName || 'Ruveyda'}
          </h1>
          <button
            type="button"
            onClick={() => setShowCounterDetail((v) => !v)}
            className="mt-1 inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-gradient-to-r from-rose-500/20 via-fuchsia-500/15 to-amber-400/20 border border-rose-300/25 text-[10.5px] font-medium text-rose-100 hover:border-rose-300/45 transition active:scale-95"
            title="Birliktelik sayacı detayları"
          >
            <Heart className="w-3 h-3 text-rose-400 fill-rose-400" />
            <span>{relStats.daysTogether}. Günümüz</span>
            <span className="text-white/40">·</span>
            <span className="text-amber-200/90">{relStats.formattedStartShort}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          className="w-10 h-10 rounded-full bg-white/[0.06] border border-white/[0.1] flex items-center justify-center text-white/80 hover:text-white hover:bg-white/[0.12] transition active:scale-95"
          title="Ayarlar"
          aria-label="Ayarlar"
        >
          <Settings className="w-4 h-4" />
        </button>
      </header>

      {/* Expandable Relationship Counter Popover */}
      {showCounterDetail && (
        <div className="relative z-30 mx-5 mb-1.5 rounded-2xl bg-[#120e1c]/95 border border-rose-300/25 p-3.5 shadow-2xl backdrop-blur-xl animate-sheet-up">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-200 flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
              Bizim Zamanımız ({relStats.formattedStartShort})
            </span>
            <button
              type="button"
              onClick={() => setShowCounterDetail(false)}
              className="text-[11px] text-white/45 hover:text-white"
            >
              Kapat
            </button>
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-white/[0.05] py-2 px-1">
              <p className="text-base font-bold text-white">{relStats.daysTogether}</p>
              <p className="text-[10px] text-white/50">Toplam Gün</p>
            </div>
            <div className="rounded-xl bg-white/[0.05] py-2 px-1">
              <p className="text-base font-bold text-rose-200">
                {relStats.monthsTogether > 0
                  ? `${relStats.monthsTogether}a ${relStats.extraDays}g`
                  : `${relStats.extraDays}g`}
              </p>
              <p className="text-[10px] text-white/50">Birlikte</p>
            </div>
            <div className="rounded-xl bg-white/[0.05] py-2 px-1">
              <p className="text-base font-bold text-amber-200">
                {relStats.daysUntilNextMonthiversary}g
              </p>
              <p className="text-[10px] text-white/50">Ay Dönümü</p>
            </div>
          </div>
        </div>
      )}

      {/* Weekly Orb Strip */}
      <section className="relative z-10 px-3 pt-1.5 pb-1">
        <div className="flex items-center justify-between gap-1">
          <button
            type="button"
            onClick={() => shiftWeek(-7)}
            className="p-1 text-white/40 hover:text-white/80 transition"
            aria-label="Önceki hafta"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="grid grid-cols-7 flex-1 gap-1">
            {weekDates.map((dKey) => {
              const orb = orbs[dKey];
              const isSelected = dKey === selectedDate;
              const isToday = dKey === todayKey;
              const dayNum = Number(dKey.slice(8, 10));
              const weekday = getShortWeekdayTr(dKey);

              return (
                <button
                  key={dKey}
                  type="button"
                  onClick={() => onSelectDate(dKey)}
                  className={`flex flex-col items-center py-1.5 rounded-2xl transition ${
                    isSelected ? 'bg-white/[0.09] ring-1 ring-white/25' : 'hover:bg-white/[0.04]'
                  }`}
                >
                  <span
                    className={`text-[10px] font-medium mb-1.5 ${
                      isSelected ? 'text-white' : 'text-white/45'
                    }`}
                  >
                    {weekday}
                  </span>
                  <div className="relative">
                    {orb ? (
                      <MemoryOrbVisual
                        emotions={orb.emotions}
                        size={30}
                        fastMode
                        isCoreMemory={orb.isCoreMemory}
                      />
                    ) : (
                      <div
                        className={`w-[30px] h-[30px] rounded-full border border-dashed flex items-center justify-center ${
                          isSelected
                            ? 'border-white/55 bg-white/[0.07]'
                            : 'border-white/20 bg-white/[0.02]'
                        }`}
                      >
                        <div className="w-1 h-1 rounded-full bg-white/30" />
                      </div>
                    )}
                    {isToday && (
                      <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-amber-300 shadow-[0_0_6px_#fde047]" />
                    )}
                  </div>
                  <span
                    className={`text-[11px] mt-1.5 font-medium ${
                      isSelected ? 'text-white' : 'text-white/50'
                    }`}
                  >
                    {dayNum}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => shiftWeek(7)}
            className="p-1 text-white/40 hover:text-white/80 transition"
            aria-label="Sonraki hafta"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Hero Centerpiece Orb */}
      <section className="relative z-10 flex flex-col items-center justify-center py-2.5 px-4 shrink-0">
        <div className="relative flex items-center justify-center">
          <MemoryOrbVisual
            emotions={activeEmotions}
            size={168}
            interactive
            isCoreMemory={currentOrb?.isCoreMemory}
            onClick={() => {
              if (currentOrb) {
                onOpenDetail(currentOrb);
              } else {
                handleOpenPaint();
              }
            }}
          />

          {/* Floating badge on orb */}
          {!currentOrb && (
            <button
              type="button"
              onClick={handleOpenPaint}
              className="absolute -bottom-2.5 flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-xl border border-white/25 text-xs font-medium text-white shadow-lg hover:bg-white/22 active:scale-95 transition"
            >
              <Palette className="w-3.5 h-3.5 text-amber-200" />
              {suggestedByDate[selectedDate]?.length
                ? 'Önerilen Renklerle Boya'
                : 'Küreni Boya'}
            </button>
          )}
        </div>

        {/* Saved Orb Emotion Pills & Quick Actions */}
        {currentOrb ? (
          <div className="mt-3.5 flex flex-col items-center gap-2">
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {currentOrb.isCoreMemory && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-400/20 border border-amber-300/45 text-amber-200">
                  <Star className="w-3 h-3 fill-amber-300 text-amber-300" />
                  {currentOrb.coreTitle || 'Çekirdek Anı'}
                </span>
              )}
              {currentOrb.emotions.map((ew) => {
                const emo = EMOTION_MAP[ew.id];
                if (!emo) return null;
                return (
                  <span
                    key={ew.id}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/[0.08] border border-white/15 backdrop-blur-md"
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{
                        backgroundColor: emo.color,
                        boxShadow: `0 0 8px ${emo.color}`,
                      }}
                    />
                    {emo.label} %{ew.percent}
                  </span>
                );
              })}
              {currentOrb.photos.length > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] bg-white/[0.07] border border-white/10 text-white/75">
                  <ImageIcon className="w-3 h-3" />
                  {currentOrb.photos.length}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenDetail(currentOrb)}
                className="px-3.5 py-1 rounded-full text-[11px] font-medium bg-white/10 hover:bg-white/16 border border-white/15 text-white/90 transition"
              >
                Anıyı Aç
              </button>
              <button
                type="button"
                onClick={handleOpenPaint}
                className="px-3.5 py-1 rounded-full text-[11px] font-medium bg-white/[0.05] hover:bg-white/12 border border-white/10 text-white/75 transition"
              >
                Düzenle
              </button>
            </div>
          </div>
        ) : (
          <p className="mt-3.5 text-xs text-white/45 text-center">
            {suggestedByDate[selectedDate]?.length
              ? 'Kurbik sohbetinden bugünün renklerini yakaladı — dokunup kaydedebilirsin.'
              : 'Kurbik ile konuşarak veya küreye dokunarak bugünü boya.'}
          </p>
        )}
      </section>

      {/* Companion Chat Bubbles */}
      <section className="relative z-10 flex-1 min-h-0 flex flex-col px-4 pb-2">
        <div className="flex-1 overflow-y-auto no-scrollbar space-y-2 pr-0.5 pb-2">
          {activeMessages.slice(-6).map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[84%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed backdrop-blur-xl ${
                  msg.sender === 'user'
                    ? 'bg-fuchsia-500/25 border border-fuchsia-300/25 text-white rounded-br-sm'
                    : 'bg-white/[0.07] border border-white/[0.11] text-white/90 rounded-bl-sm'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {isThinking && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-bl-sm px-3.5 py-2.5 bg-white/[0.07] border border-white/[0.1] text-xs text-white/60 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 animate-pulse text-lime-300" />
                Kurbik düşünüyor...
              </div>
            </div>
          )}

          {notice && (
            <p className="text-[11px] text-amber-300/80 px-1">{notice}</p>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input Bar with Kurbik Frog Mascot */}
        <form onSubmit={handleSend} className="pt-1.5 flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleOpenPaint}
            className="shrink-0 hover:scale-105 active:scale-95 transition"
            title="Kurbik ile küreni boya"
          >
            <KurbikFrog size={48} mood={isThinking ? 'listening' : 'happy'} />
          </button>

          <div className="flex-1 flex items-center gap-2 rounded-full bg-white/[0.08] border border-white/[0.14] focus-within:border-lime-300/45 px-4 py-2 backdrop-blur-xl transition">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Kurbik'e yaz..."
              className="flex-1 bg-transparent text-[13.5px] text-white placeholder:text-white/40 outline-none"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isThinking}
              className="w-7 h-7 rounded-full bg-lime-400 text-[#071105] flex items-center justify-center disabled:opacity-30 hover:scale-105 active:scale-95 transition shadow-[0_0_12px_rgba(163,230,53,0.45)]"
              aria-label="Gönder"
            >
              <ArrowUp className="w-4 h-4 stroke-[2.6]" />
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};
