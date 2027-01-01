import React from 'react';
import { EmotionWeight } from '../types/memory';
import { EMOTION_MAP, getDominantEmotion } from '../data/emotions';

interface MemoryOrbVisualProps {
  emotions?: EmotionWeight[];
  size?: number;
  interactive?: boolean;
  emptyLabel?: string;
  onClick?: () => void;
  className?: string;
  fastMode?: boolean; // optimized for 365-day grid
  showConstellation?: boolean;
  isCoreMemory?: boolean;
}

export const MemoryOrbVisual: React.FC<MemoryOrbVisualProps> = ({
  emotions = [],
  size = 200,
  interactive = false,
  emptyLabel,
  onClick,
  className = '',
  fastMode = false,
  showConstellation = true,
  isCoreMemory = false,
}) => {
  const hasEmotions = emotions.length > 0;
  const sorted = [...emotions].sort((a, b) => b.percent - a.percent);
  const dominant = getDominantEmotion(sorted);

  const primary = sorted[0] ? EMOTION_MAP[sorted[0].id] : null;
  const secondary = sorted[1] ? EMOTION_MAP[sorted[1].id] : null;
  const tertiary = sorted[2] ? EMOTION_MAP[sorted[2].id] : null;

  // Ultra-lightweight pure CSS sphere for dense grids (365 orbs!)
  if (fastMode) {
    const c1 = primary?.color ?? '#1e1b2e';
    const c2 = secondary?.color ?? primary?.secondaryColor ?? '#12101d';
    const c3 = tertiary?.color ?? secondary?.secondaryColor ?? '#0d0b14';

    const bg = hasEmotions
      ? `radial-gradient(circle at 30% 24%, rgba(255,255,255,0.68) 0%, rgba(255,255,255,0.08) 22%, transparent 40%),
         radial-gradient(circle at 34% 38%, ${c1} 0%, transparent 62%),
         radial-gradient(circle at 72% 66%, ${c2} 0%, transparent 65%),
         radial-gradient(circle at 50% 85%, ${c3} 0%, #0d0c16 90%)`
      : `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.02) 45%, rgba(12,12,22,0.9) 100%)`;

    const FastTag = onClick ? 'button' : 'div';

    return (
      <FastTag
        {...(onClick ? { type: 'button' as const, onClick } : {})}
        style={{
          width: size,
          height: size,
          background: bg,
          boxShadow: hasEmotions
            ? isCoreMemory
              ? `0 0 ${Math.max(8, Math.round(size * 0.45))}px rgba(250, 204, 21, 0.8), 0 0 0 1.5px #fde047, inset 0 1px 1px rgba(255,255,255,0.5)`
              : `0 0 ${Math.max(4, Math.round(size * 0.35))}px ${primary?.glow ?? 'rgba(255,255,255,0.15)'}, inset 0 1px 1px rgba(255,255,255,0.38)`
            : 'inset 0 0 0 1px rgba(255,255,255,0.09)',
        }}
        className={`relative rounded-full transition-transform duration-200 ${
          interactive ? 'cursor-pointer hover:scale-125 active:scale-95' : ''
        } ${className}`}
        aria-label={onClick ? (emptyLabel || (dominant ? dominant.label : 'Boş anı küresi')) : undefined}
      />
    );
  }

  const c1 = primary?.color ?? '#312e81';
  const c1s = primary?.secondaryColor ?? '#4f46e5';
  const c2 = secondary?.color ?? c1s;
  const c3 = tertiary?.color ?? secondary?.secondaryColor ?? '#1e1b4b';

  const glowColor = hasEmotions
    ? dominant?.glow ?? 'rgba(139, 92, 246, 0.45)'
    : 'rgba(167, 139, 250, 0.16)';

  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      {...(onClick ? { type: 'button' as const, onClick } : {})}
      style={{
        width: size,
        height: size,
        boxShadow: hasEmotions
          ? `0 0 ${Math.round(size * 0.32)}px -${Math.round(size * 0.04)}px ${glowColor}, 0 18px 40px -12px rgba(0,0,0,0.8)`
          : `0 0 ${Math.round(size * 0.24)}px -4px rgba(148, 163, 184, 0.16), 0 18px 36px -12px rgba(0,0,0,0.85)`,
      }}
      className={`relative rounded-full select-none flex items-center justify-center transition-all duration-500 ${
        interactive ? 'cursor-pointer active:scale-[0.96] hover:scale-[1.03]' : ''
      } ${size >= 140 ? 'animate-orb-breathe' : ''} ${className}`}
    >
      {/* Glass interior container */}
      <div
        className="absolute inset-0 rounded-full overflow-hidden"
        style={{
          background: hasEmotions
            ? `radial-gradient(circle at 50% 50%, #141222 0%, #090812 100%)`
            : `radial-gradient(circle at 40% 30%, rgba(76, 62, 108, 0.45) 0%, rgba(22, 18, 36, 0.82) 58%, rgba(8, 8, 16, 0.96) 100%)`,
        }}
      >
        {hasEmotions ? (
          <>
            {/* Swirling luminous emotion clouds */}
            <div
              className="absolute -inset-[22%] rounded-full blur-2xl opacity-95 animate-orb-a"
              style={{
                background: `radial-gradient(circle at 38% 36%, ${c1} 0%, ${c1s}88 45%, transparent 72%)`,
              }}
            />
            <div
              className="absolute -inset-[22%] rounded-full blur-2xl opacity-90 animate-orb-b mix-blend-screen"
              style={{
                background: `radial-gradient(circle at 68% 64%, ${c2} 0%, ${c2}66 42%, transparent 70%)`,
              }}
            />
            <div
              className="absolute -inset-[22%] rounded-full blur-xl opacity-80 animate-orb-c mix-blend-screen"
              style={{
                background: `radial-gradient(circle at 42% 76%, ${c3} 0%, transparent 62%)`,
              }}
            />
            {/* Soft inner luminous core */}
            <div
              className="absolute inset-[14%] rounded-full blur-xl opacity-55"
              style={{
                background: `radial-gradient(circle at 44% 40%, #ffffff99 0%, ${c1}55 48%, transparent 78%)`,
              }}
            />
          </>
        ) : (
          <>
            {/* Empty cosmic mist & star constellation like in the video */}
            <div
              className="absolute inset-0 opacity-70 animate-orb-a"
              style={{
                background:
                  'radial-gradient(circle at 32% 68%, rgba(167,139,250,0.32) 0%, transparent 55%), radial-gradient(circle at 72% 30%, rgba(244,180,212,0.22) 0%, transparent 52%)',
              }}
            />
            {showConstellation && size >= 90 && (
              <svg
                viewBox="0 0 200 200"
                className="absolute inset-0 w-full h-full opacity-85"
                aria-hidden="true"
              >
                <g stroke="rgba(255,255,255,0.22)" strokeWidth="0.9" fill="none">
                  <path d="M58 68 L98 54 L134 78 L118 122 L72 132 Z" />
                  <path d="M98 54 L118 122" strokeDasharray="2 3" />
                  <path d="M134 78 L156 98" strokeOpacity="0.45" />
                </g>
                {[
                  { cx: 58, cy: 68, r: 2.2, delay: '0s' },
                  { cx: 98, cy: 54, r: 2.6, delay: '0.6s' },
                  { cx: 134, cy: 78, r: 2.1, delay: '1.2s' },
                  { cx: 118, cy: 122, r: 2.5, delay: '1.8s' },
                  { cx: 72, cy: 132, r: 1.9, delay: '2.3s' },
                  { cx: 156, cy: 98, r: 1.6, delay: '0.9s' },
                  { cx: 46, cy: 108, r: 1.2, delay: '1.5s' },
                ].map((star, i) => (
                  <g key={i} className="animate-twinkle" style={{ animationDelay: star.delay, transformOrigin: `${star.cx}px ${star.cy}px` }}>
                    <circle cx={star.cx} cy={star.cy} r={star.r * 2.4} fill="rgba(255,255,255,0.18)" />
                    <circle cx={star.cx} cy={star.cy} r={star.r} fill="#ffffff" />
                  </g>
                ))}
              </svg>
            )}
          </>
        )}

        {/* Spherical 3D glass shading & depth vignette */}
        <div
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, transparent 56%, rgba(4, 4, 12, 0.58) 92%, rgba(0, 0, 0, 0.8) 100%)',
          }}
        />

        {/* Top-left glossy specular highlight */}
        <div
          className="absolute pointer-events-none rounded-full"
          style={{
            top: '7%',
            left: '14%',
            width: '52%',
            height: '30%',
            transform: 'rotate(-24deg)',
            background:
              'radial-gradient(ellipse at 50% 35%, rgba(255,255,255,0.62) 0%, rgba(255,255,255,0.14) 55%, transparent 80%)',
          }}
        />

        {/* Crisp tiny glint */}
        <div
          className="absolute pointer-events-none rounded-full"
          style={{
            top: '16%',
            left: '21%',
            width: '12%',
            height: '7%',
            transform: 'rotate(-28deg)',
            background: 'rgba(255,255,255,0.82)',
            filter: 'blur(1px)',
          }}
        />

        {/* Bottom caustic rim glow */}
        <div
          className="absolute pointer-events-none inset-x-[18%] bottom-[4%] h-[16%] rounded-full blur-md opacity-55"
          style={{
            background: hasEmotions ? c2 : 'rgba(196, 181, 253, 0.35)',
          }}
        />
      </div>

      {/* Outer razor-thin crystal glass rim (or radiant golden Core Memory ring) */}
      <div
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          boxShadow: isCoreMemory
            ? 'inset 0 2px 4px rgba(254,240,138,0.8), inset 0 -2px 6px rgba(245,158,11,0.45), 0 0 0 2px rgba(253,224,71,0.85), 0 0 28px rgba(250,204,21,0.48)'
            : 'inset 0 1.5px 2px rgba(255,255,255,0.42), inset 0 -2px 5px rgba(255,255,255,0.12), 0 0 0 1px rgba(255,255,255,0.16)',
        }}
      />

      {!hasEmotions && emptyLabel && (
        <span className="relative z-10 text-xs font-medium tracking-wide text-white/75 drop-shadow">
          {emptyLabel}
        </span>
      )}
    </Tag>
  );
};
