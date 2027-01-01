import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import { LumaCat } from './LumaCat';

interface BreathingModalProps {
  onClose: () => void;
}

type Phase = 'inhale' | 'hold' | 'exhale';

const PHASES: { id: Phase; label: string; sub: string; duration: number; scale: number }[] = [
  { id: 'inhale', label: 'Derin nefes al...', sub: '4 saniye boyunca yavaşça', duration: 4, scale: 1.14 },
  { id: 'hold', label: 'Şimdi tut...', sub: 'Omuzlarını serbest bırak', duration: 4, scale: 1.14 },
  { id: 'exhale', label: 'Yavaşça bırak...', sub: '6 saniyede tüm yükü ver', duration: 6, scale: 0.92 },
];

export const BreathingModal: React.FC<BreathingModalProps> = ({ onClose }) => {
  const [running, setRunning] = useState(true);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(PHASES[0].duration);
  const [cycles, setCycles] = useState(0);
  const [soundOn, setSoundOn] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);

  const playSoftChime = (freq: number) => {
    try {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 2.5);
    } catch {
      // AudioContext blocked or unsupported
    }
  };

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        setPhaseIdx((curr) => {
          const next = (curr + 1) % PHASES.length;
          if (next === 0) setCycles((c) => c + 1);
          if (soundOn) {
            const freqs = [396, 432, 320];
            playSoftChime(freqs[next]);
          }
          setSecondsLeft(PHASES[next].duration);
          return next;
        });
        return prev;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [running, soundOn]);

  useEffect(() => {
    return () => {
      audioCtxRef.current?.close().catch(() => {});
    };
  }, []);

  const currentPhase = PHASES[phaseIdx];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-2xl animate-fade-in">
      <div className="relative w-full max-w-[440px] h-[100dvh] sm:h-[92dvh] sm:max-h-[880px] sm:rounded-[38px] bg-[#06060b] border border-white/[0.1] overflow-hidden flex flex-col justify-between px-6 py-7 shadow-2xl">
        {/* Top Bar */}
        <div className="relative z-10 flex items-center justify-between">
          <span className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[11px] text-white/60">
            Döngü · {cycles + 1}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/[0.07] border border-white/10 flex items-center justify-center text-white/75 hover:text-white transition"
            aria-label="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Poetic Prompt */}
        <div className="relative z-10 text-center space-y-2 mt-2">
          <h2 className="font-serif-display text-[32px] leading-tight text-white">
            Nefesini fark et,
            <br />
            acele yok
          </h2>
          <p className="text-sm text-violet-200/80 font-medium">
            {running ? currentPhase.label : 'Duraklatıldı'}
          </p>
        </div>

        {/* Floating Meditating Luma Cat + Concentric Ripple Rings (matches 00:25–00:27!) */}
        <div className="relative flex-1 flex items-center justify-center">
          {/* Concentric cosmic rings */}
          <div className="absolute w-72 h-72 rounded-full border border-white/[0.07] animate-ripple" />
          <div
            className="absolute w-56 h-56 rounded-full border border-violet-300/[0.14] animate-ripple"
            style={{ animationDelay: '1.2s' }}
          />
          <div
            className="absolute w-40 h-40 rounded-full border border-violet-200/[0.22] animate-ripple"
            style={{ animationDelay: '2.4s' }}
          />

          <div
            className="transition-transform duration-[3200ms] ease-in-out"
            style={{
              transform: `scale(${running ? currentPhase.scale : 1})`,
            }}
          >
            <LumaCat variant="meditating" size={172} />
          </div>
        </div>

        {/* Countdown + Controls */}
        <div className="relative z-10 flex flex-col items-center gap-5 pb-3">
          <div className="text-center">
            <span className="text-2xl font-light tracking-widest text-white/90">
              {secondsLeft}s
            </span>
            <p className="text-xs text-white/45 mt-0.5">{currentPhase.sub}</p>
          </div>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => {
                const next = !soundOn;
                setSoundOn(next);
                if (next) playSoftChime(432);
              }}
              className={`w-12 h-12 rounded-full border flex items-center justify-center transition ${
                soundOn
                  ? 'bg-violet-500/25 border-violet-300/40 text-violet-100'
                  : 'bg-white/[0.06] border-white/10 text-white/60 hover:text-white'
              }`}
              title={soundOn ? 'Sesi kapat' : 'Hafif dinginlik tınısını aç'}
              aria-label="Ses"
            >
              {soundOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>

            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="w-16 h-16 rounded-full bg-white text-[#080810] flex items-center justify-center shadow-[0_0_32px_rgba(255,255,255,0.35)] hover:scale-105 active:scale-95 transition"
              aria-label={running ? 'Duraklat' : 'Başlat'}
            >
              {running ? (
                <Pause className="w-6 h-6 fill-current" />
              ) : (
                <Play className="w-6 h-6 fill-current ml-0.5" />
              )}
            </button>

            <div className="w-12 h-12" />
          </div>
        </div>
      </div>
    </div>
  );
};
