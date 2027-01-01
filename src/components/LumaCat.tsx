import React from 'react';

interface KurbikFrogProps {
  variant?: 'face' | 'meditating';
  size?: number;
  mood?: 'happy' | 'peaceful' | 'listening';
  className?: string;
}

/**
 * Kazandibi'ndeki Kurbik — neon zümrüt-limon yeşili, parlayan sarı gözlü,
 * mor şortlu ve tatlı pembe yanaklı kurbağa maskot.
 */
export const KurbikFrog: React.FC<KurbikFrogProps> = ({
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
        {/* Kazandibi neon emerald + magenta-violet aura */}
        <div
          className="absolute inset-0 rounded-full blur-2xl opacity-75"
          style={{
            background:
              'radial-gradient(circle, rgba(92,230,46,0.55) 0%, rgba(168,85,247,0.38) 52%, transparent 74%)',
          }}
        />
        <svg
          viewBox="0 0 200 200"
          className="relative w-full h-full drop-shadow-[0_0_22px_rgba(92,230,46,0.55)]"
        >
          <defs>
            <radialGradient id="kurbikSkinMed" cx="45%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#bef264" />
              <stop offset="52%" stopColor="#4ade26" />
              <stop offset="100%" stopColor="#15803d" />
            </radialGradient>
            <linearGradient id="kurbikShorts" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#c026d3" />
              <stop offset="55%" stopColor="#9333ea" />
              <stop offset="100%" stopColor="#581c87" />
            </linearGradient>
          </defs>

          {/* Meditating body + iconic Kazandibi purple shorts */}
          <ellipse cx="100" cy="128" rx="34" ry="26" fill="url(#kurbikSkinMed)" stroke="#09120b" strokeWidth="3.2" />
          <path
            d="M68 128 Q100 136 132 128 L128 153 Q100 162 72 153 Z"
            fill="url(#kurbikShorts)"
            stroke="#09120b"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* Crossed frog legs */}
          <ellipse cx="70" cy="153" rx="20" ry="10" fill="url(#kurbikSkinMed)" stroke="#09120b" strokeWidth="3" transform="rotate(-12 70 153)" />
          <ellipse cx="130" cy="153" rx="20" ry="10" fill="url(#kurbikSkinMed)" stroke="#09120b" strokeWidth="3" transform="rotate(12 130 153)" />
          {/* Resting frog hands */}
          <circle cx="74" cy="133" r="8.5" fill="#86efac" stroke="#09120b" strokeWidth="2.8" />
          <circle cx="126" cy="133" r="8.5" fill="#86efac" stroke="#09120b" strokeWidth="2.8" />

          {/* Wide Kazandibi frog eye bumps */}
          <circle cx="72" cy="57" r="19" fill="url(#kurbikSkinMed)" stroke="#09120b" strokeWidth="3.4" />
          <circle cx="128" cy="57" r="19" fill="url(#kurbikSkinMed)" stroke="#09120b" strokeWidth="3.4" />

          {/* Frog head */}
          <ellipse cx="100" cy="83" rx="46" ry="30" fill="url(#kurbikSkinMed)" stroke="#09120b" strokeWidth="3.4" />
          {/* Light belly/chin highlight */}
          <ellipse cx="100" cy="95" rx="29" ry="13" fill="#d9f99d" opacity="0.48" />

          {/* Closed peaceful eyelids on top bumps */}
          <path d="M62 58 Q72 65 82 58" fill="none" stroke="#09120b" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M118 58 Q128 65 138 58" fill="none" stroke="#09120b" strokeWidth="3.2" strokeLinecap="round" />

          {/* Neon pink Kazandibi rosy cheeks */}
          <ellipse cx="67" cy="86" rx="7.5" ry="4" fill="#f472b6" opacity="0.65" />
          <ellipse cx="133" cy="86" rx="7.5" ry="4" fill="#f472b6" opacity="0.65" />

          {/* Serene wide frog smile */}
          <path d="M84 91 Q100 101 116 91" fill="none" stroke="#09120b" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative flex items-center justify-center shrink-0 ${className}`}
    >
      {/* Signature Kazandibi neon green + pink/purple glow */}
      <div
        className="absolute inset-0 rounded-full blur-md opacity-75"
        style={{
          background:
            'radial-gradient(circle, rgba(132,255,66,0.6) 0%, rgba(217,70,239,0.28) 62%, transparent 82%)',
        }}
      />
      <svg
        viewBox="0 0 120 120"
        className="relative w-full h-full drop-shadow-[0_0_10px_rgba(92,230,46,0.6)]"
      >
        <defs>
          <radialGradient id="kurbikFaceGrad" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#d9f99d" />
            <stop offset="48%" stopColor="#5ce62e" />
            <stop offset="100%" stopColor="#15803d" />
          </radialGradient>
        </defs>

        {/* Perky eye bumps inspired by Kazandibi logo frog */}
        <circle cx="35" cy="40" r="17" fill="url(#kurbikFaceGrad)" stroke="#08120a" strokeWidth="3.2" />
        <circle cx="85" cy="40" r="17" fill="url(#kurbikFaceGrad)" stroke="#08120a" strokeWidth="3.2" />

        {/* Expressive wide frog head */}
        <ellipse cx="60" cy="68" rx="44" ry="30" fill="url(#kurbikFaceGrad)" stroke="#08120a" strokeWidth="3.2" />

        {/* Soft lime chin highlight */}
        <ellipse cx="60" cy="79" rx="28" ry="12" fill="#ecfccb" opacity="0.45" />

        {/* Eyes — glowing yellow Kazandibi frog eyes or peaceful curves */}
        {mood === 'peaceful' ? (
          <>
            <path d="M26 41 Q35 47 44 41" fill="none" stroke="#08120a" strokeWidth="3" strokeLinecap="round" />
            <path d="M76 41 Q85 47 94 41" fill="none" stroke="#08120a" strokeWidth="3" strokeLinecap="round" />
          </>
        ) : (
          <>
            {/* Golden-yellow frog sclera just like Kazandibi logo */}
            <circle cx="35" cy="40" r="10.5" fill="#fde047" stroke="#08120a" strokeWidth="2.4" />
            <circle cx="85" cy="40" r="10.5" fill="#fde047" stroke="#08120a" strokeWidth="2.4" />
            {/* Pupils */}
            <circle cx="36" cy="40" r="5.2" fill="#0b1014" />
            <circle cx="84" cy="40" r="5.2" fill="#0b1014" />
            {/* Starlight catchlights */}
            <circle cx="33.8" cy="37.6" r="2.1" fill="#ffffff" />
            <circle cx="81.8" cy="37.6" r="2.1" fill="#ffffff" />
          </>
        )}

        {/* Little frog nostrils */}
        <circle cx="54" cy="64" r="1.6" fill="#08120a" opacity="0.7" />
        <circle cx="66" cy="64" r="1.6" fill="#08120a" opacity="0.7" />

        {/* Rosy neon pink cheeks */}
        <ellipse cx="29" cy="72" rx="6.5" ry="3.8" fill="#f472b6" opacity="0.72" />
        <ellipse cx="91" cy="72" rx="6.5" ry="3.8" fill="#f472b6" opacity="0.72" />

        {/* Warm frog grin */}
        <path
          d={mood === 'listening' ? 'M47 76 Q60 82 73 76' : 'M43 74 Q60 86 77 74'}
          fill="none"
          stroke="#08120a"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

// Backwards-compatible alias
export const LumaCat = KurbikFrog;
