import React from 'react';
import { TokenStyle } from '../types/game';

interface ChibiAvatarProps {
  token: TokenStyle;
  color: string;
  size?: number;
  className?: string;
}

interface ChibiTheme {
  bg1: string;
  bg2: string;
  hair: string;
  hairShine: string;
  shirt: string;
  shirtAccent: string;
  eyeColor: string;
  style: 'boy_cap' | 'girl_pigtails' | 'boy_glasses' | 'girl_crown' | 'cat_hoodie' | 'star_beret';
}

const CHIBI_THEMES: Record<TokenStyle, ChibiTheme> = {
  tuktuk: {
    bg1: '#DBEAFE',
    bg2: '#93C5FD',
    hair: '#334155',
    hairShine: '#64748B',
    shirt: '#2563EB',
    shirtAccent: '#FACC15',
    eyeColor: '#1E3A8A',
    style: 'boy_cap',
  },
  elephant: {
    bg1: '#FCE7F3',
    bg2: '#F9A8D4',
    hair: '#6B3E26',
    hairShine: '#A16207',
    shirt: '#EC4899',
    shirtAccent: '#FEF08A',
    eyeColor: '#831843',
    style: 'girl_pigtails',
  },
  longtail: {
    bg1: '#D1FAE5',
    bg2: '#6EE7B7',
    hair: '#422006',
    hairShine: '#78350F',
    shirt: '#10B981',
    shirtAccent: '#FFFFFF',
    eyeColor: '#065F46',
    style: 'boy_glasses',
  },
  chada: {
    bg1: '#FEF3C7',
    bg2: '#FDE047',
    hair: '#4A1D1F',
    hairShine: '#9A3412',
    shirt: '#F59E0B',
    shirtAccent: '#FFFBEB',
    eyeColor: '#7C2D12',
    style: 'girl_crown',
  },
  coconut: {
    bg1: '#EDE9FE',
    bg2: '#C4B5FD',
    hair: '#1E1B4B',
    hairShine: '#4338CA',
    shirt: '#8B5CF6',
    shirtAccent: '#FDE047',
    eyeColor: '#312E81',
    style: 'cat_hoodie',
  },
  star: {
    bg1: '#FFE4E6',
    bg2: '#FDA4AF',
    hair: '#7F1D1D',
    hairShine: '#DC2626',
    shirt: '#EF4444',
    shirtAccent: '#FEF08A',
    eyeColor: '#7F1D1D',
    style: 'star_beret',
  },
};

export const ChibiAvatar: React.FC<ChibiAvatarProps> = ({ token, color, size = 44, className = '' }) => {
  const t = CHIBI_THEMES[token] || CHIBI_THEMES.tuktuk;
  const gradId = `cg-${token}-${size}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={t.bg1} />
          <stop offset="100%" stopColor={t.bg2} />
        </linearGradient>
      </defs>

      {/* Glossy pastel badge */}
      <circle cx="50" cy="50" r="46" fill={`url(#${gradId})`} stroke={color} strokeWidth="5" />
      <ellipse cx="36" cy="22" rx="20" ry="9" fill="#FFFFFF" opacity="0.45" transform="rotate(-18 36 22)" />

      {/* Pigtails (back layer) */}
      {t.style === 'girl_pigtails' && (
        <g>
          <circle cx="20" cy="46" r="12" fill={t.hair} stroke="#1E293B" strokeWidth="2.4" />
          <circle cx="80" cy="46" r="12" fill={t.hair} stroke="#1E293B" strokeWidth="2.4" />
          <circle cx="24" cy="38" r="4" fill="#FACC15" stroke="#1E293B" strokeWidth="1.6" />
          <circle cx="76" cy="38" r="4" fill="#FACC15" stroke="#1E293B" strokeWidth="1.6" />
        </g>
      )}

      {/* Cat Hoodie Ears (back layer) */}
      {t.style === 'cat_hoodie' && (
        <g>
          <path d="M22 36 L18 14 L38 24 Z" fill={t.shirt} stroke="#1E293B" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M24 31 L22 19 L34 25 Z" fill="#FBCFE8" />
          <path d="M78 36 L82 14 L62 24 Z" fill={t.shirt} stroke="#1E293B" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M76 31 L78 19 L66 25 Z" fill="#FBCFE8" />
        </g>
      )}

      {/* Back Hair Volume */}
      <ellipse cx="50" cy="46" rx="28" ry="27" fill={t.hair} stroke="#1E293B" strokeWidth="2.4" />

      {/* Cute Chibi Torso & Collar */}
      <path
        d="M27 89 C27 68, 73 68, 73 89 Z"
        fill={t.shirt}
        stroke="#1E293B"
        strokeWidth="2.5"
      />
      <path d="M40 72 L50 82 L60 72" fill={t.shirtAccent} stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />

      {/* Cute Tiny Hands */}
      <circle cx="28" cy="79" r="6" fill="#FFE5CC" stroke="#1E293B" strokeWidth="2.2" />
      <circle cx="72" cy="79" r="6" fill="#FFE5CC" stroke="#1E293B" strokeWidth="2.2" />

      {/* Chibi Round Squishy Face */}
      <ellipse cx="50" cy="50" rx="23" ry="21" fill="#FFE5CC" stroke="#1E293B" strokeWidth="2.5" />

      {/* Front Fluffy Bangs */}
      <path
        d="M26 46 C27 25, 73 25, 74 46 C68 38, 62 37, 57 42 C53 34, 46 34, 42 42 C37 37, 31 38, 26 46 Z"
        fill={t.hair}
        stroke="#1E293B"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Cute Hair Highlight */}
      <path d="M36 33 Q44 29 52 33" stroke={t.hairShine} strokeWidth="3" strokeLinecap="round" opacity="0.7" />

      {/* Big Kawaii Sparkling Anime Eyes */}
      <g>
        <ellipse cx="40" cy="52" rx="4.8" ry="5.8" fill={t.eyeColor} />
        <ellipse cx="40" cy="54" rx="3.2" ry="2.2" fill="#FFFFFF" opacity="0.28" />
        <circle cx="38.2" cy="49.8" r="2.1" fill="#FFFFFF" />
        <circle cx="42" cy="53.5" r="1.1" fill="#FFFFFF" />

        <ellipse cx="60" cy="52" rx="4.8" ry="5.8" fill={t.eyeColor} />
        <ellipse cx="60" cy="54" rx="3.2" ry="2.2" fill="#FFFFFF" opacity="0.28" />
        <circle cx="58.2" cy="49.8" r="2.1" fill="#FFFFFF" />
        <circle cx="62" cy="53.5" r="1.1" fill="#FFFFFF" />
      </g>

      {/* Cute Glasses */}
      {t.style === 'boy_glasses' && (
        <g stroke="#1E293B" strokeWidth="2.2" fill="rgba(255,255,255,0.22)">
          <circle cx="40" cy="52" r="7.5" />
          <circle cx="60" cy="52" r="7.5" />
          <line x1="47.5" y1="52" x2="52.5" y2="52" />
        </g>
      )}

      {/* Rosy Blush Cheeks */}
      <ellipse cx="32.5" cy="58" rx="4.5" ry="2.5" fill="#FB7185" opacity="0.55" />
      <ellipse cx="67.5" cy="58" rx="4.5" ry="2.5" fill="#FB7185" opacity="0.55" />

      {/* Happy Cat-Like Kawaii Smile */}
      <path d="M45.5 60 Q50 65.5 54.5 60" stroke="#9F1239" strokeWidth="2.5" strokeLinecap="round" fill="none" />

      {/* Boy Cap */}
      {t.style === 'boy_cap' && (
        <g>
          <path d="M25 34 C28 16, 72 16, 75 34 Z" fill="#2563EB" stroke="#1E293B" strokeWidth="2.4" />
          <path d="M22 34 Q50 28 82 35 Q68 39 22 34 Z" fill="#FACC15" stroke="#1E293B" strokeWidth="2.2" />
        </g>
      )}

      {/* Golden Princess Crown */}
      {t.style === 'girl_crown' && (
        <g>
          <path
            d="M36 27 L39 14 L50 22 L61 14 L64 27 Z"
            fill="#FACC15"
            stroke="#92400E"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="50" cy="23" r="2.5" fill="#EF4444" />
        </g>
      )}

      {/* Cute Star Beret */}
      {t.style === 'star_beret' && (
        <g>
          <ellipse cx="52" cy="24" rx="23" ry="10" fill="#EF4444" stroke="#1E293B" strokeWidth="2.3" transform="rotate(8 52 24)" />
          <circle cx="64" cy="24" r="4" fill="#FACC15" stroke="#1E293B" strokeWidth="1.6" />
        </g>
      )}
    </svg>
  );
};
