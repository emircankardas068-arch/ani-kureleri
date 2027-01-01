import React from 'react';

interface LumaCatProps {
  variant?: 'face' | 'meditating';
  size?: number;
  mood?: 'happy' | 'peaceful' | 'listening';
  className?: string;
}

export const LumaCat: React.FC<LumaCatProps> = ({
  variant = 'face',
  size = 56,
  mood = 'happy',
  className = '',
}) => {
  if (variant === 'meditating') {
    return (
      <div
        style={{ width: size, height: size }}
        className={`relative flex items-center justify-center animate-cat-float ${className}`}
      >
        {/* Cosmic soft outer aura */}
        <div
          className="absolute inset-0 rounded-full blur-2xl opacity-75"
          style={{
            background:
              'radial-gradient(circle, rgba(233,213,255,0.75) 0%, rgba(167,139,250,0.35) 48%, transparent 72%)',
          }}
        />
        <svg viewBox="0 0 200 200" className="relative w-full h-full drop-shadow-[0_0_24px_rgba(233,213,255,0.8)]">
          <defs>
            <radialGradient id="catGlowBody" cx="50%" cy="38%" r="60%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="72%" stopColor="#f3e8ff" />
              <stop offset="100%" stopColor="#d8b4fe" />
            </radialGradient>
          </defs>
          {/* Floating tail */}
          <path
            d="M138 142 C164 138, 174 114, 158 106 C148 101, 144 114, 152 119"
            fill="none"
            stroke="url(#catGlowBody)"
            strokeWidth="10"
            strokeLinecap="round"
            opacity="0.9"
          />
          {/* Meditating body */}
          <ellipse cx="100" cy="134" rx="38" ry="30" fill="url(#catGlowBody)" />
          {/* Crossed little legs */}
          <ellipse cx="74" cy="154" rx="19" ry="10" fill="#f5ebff" transform="rotate(-10 74 154)" />
          <ellipse cx="126" cy="154" rx="19" ry="10" fill="#f5ebff" transform="rotate(10 126 154)" />
          {/* Paws resting peacefully */}
          <circle cx="80" cy="136" r="8" fill="#ffffff" />
          <circle cx="120" cy="136" r="8" fill="#ffffff" />

          {/* Cat ears */}
          <path d="M64 74 L56 36 L88 58 Z" fill="url(#catGlowBody)" stroke="#ffffff" strokeWidth="3" strokeLinejoin="round" />
          <path d="M136 74 L144 36 L112 58 Z" fill="url(#catGlowBody)" stroke="#ffffff" strokeWidth="3" strokeLinejoin="round" />
          <path d="M66 68 L62 47 L81 60 Z" fill="#fbcfe8" opacity="0.55" />
          <path d="M134 68 L138 47 L119 60 Z" fill="#fbcfe8" opacity="0.55" />

          {/* Fluffy head */}
          <ellipse cx="100" cy="84" rx="44" ry="35" fill="url(#catGlowBody)" />

          {/* Closed peaceful eyes */}
          <path d="M77 84 Q85 90 93 84" fill="none" stroke="#4c1d95" strokeWidth="3" strokeLinecap="round" />
          <path d="M107 84 Q115 90 123 84" fill="none" stroke="#4c1d95" strokeWidth="3" strokeLinecap="round" />
          {/* Rosy cheeks */}
          <ellipse cx="71" cy="92" rx="6" ry="3.5" fill="#f472b6" opacity="0.4" />
          <ellipse cx="129" cy="92" rx="6" ry="3.5" fill="#f472b6" opacity="0.4" />
          {/* Tiny nose & serene smile */}
          <path d="M97 92 Q100 96 103 92" fill="none" stroke="#5b21b6" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative flex items-center justify-center shrink-0 ${className}`}
    >
      <div
        className="absolute inset-0 rounded-full blur-md opacity-70"
        style={{
          background: 'radial-gradient(circle, rgba(255,255,255,0.75) 0%, rgba(196,181,253,0.3) 60%, transparent 80%)',
        }}
      />
      <svg viewBox="0 0 120 120" className="relative w-full h-full drop-shadow-[0_0_12px_rgba(255,255,255,0.75)]">
        <defs>
          <radialGradient id="lumaHeadGrad" cx="48%" cy="38%" r="60%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="76%" stopColor="#f8f5ff" />
            <stop offset="100%" stopColor="#e2d9f3" />
          </radialGradient>
        </defs>
        {/* Ears */}
        <path d="M28 54 L22 18 L52 38 Z" fill="url(#lumaHeadGrad)" stroke="#ffffff" strokeWidth="3" strokeLinejoin="round" />
        <path d="M92 54 L98 18 L68 38 Z" fill="url(#lumaHeadGrad)" stroke="#ffffff" strokeWidth="3" strokeLinejoin="round" />
        <path d="M31 48 L28 28 L45 40 Z" fill="#fbcfe8" opacity="0.65" />
        <path d="M89 48 L92 28 L75 40 Z" fill="#fbcfe8" opacity="0.65" />
        {/* Round head */}
        <ellipse cx="60" cy="67" rx="40" ry="33" fill="url(#lumaHeadGrad)" />
        {/* Eyes */}
        {mood === 'peaceful' ? (
          <>
            <path d="M39 65 Q45 70 51 65" fill="none" stroke="#1e1b4b" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M69 65 Q75 70 81 65" fill="none" stroke="#1e1b4b" strokeWidth="3.2" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="44" cy="64" r="5.4" fill="#181529" />
            <circle cx="76" cy="64" r="5.4" fill="#181529" />
            <circle cx="42.4" cy="62" r="2" fill="#ffffff" />
            <circle cx="74.4" cy="62" r="2" fill="#ffffff" />
          </>
        )}
        {/* Cheeks */}
        <ellipse cx="33" cy="73" rx="5.5" ry="3" fill="#fb7185" opacity="0.4" />
        <ellipse cx="87" cy="73" rx="5.5" ry="3" fill="#fb7185" opacity="0.4" />
        {/* Cute little cat mouth */}
        <path d="M54 73 Q57 77 60 73 Q63 77 66 73" fill="none" stroke="#312e81" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    </div>
  );
};
