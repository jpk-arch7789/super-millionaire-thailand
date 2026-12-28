import React from 'react';
import { TokenStyle } from '../types/game';

interface ChibiAvatarProps {
  token: TokenStyle;
  color: string;
  size?: number;
  className?: string;
}

const HAIR_MAP: Record<TokenStyle, { hair: string; shirt: string; accessory: string; glasses?: boolean; bow?: boolean; crown?: boolean }> = {
  tuktuk: { hair: '#2B2D42', shirt: '#2563EB', accessory: '🛺' },
  elephant: { hair: '#5C3A21', shirt: '#EC4899', accessory: '🐘', bow: true },
  longtail: { hair: '#3B2F2F', shirt: '#10B981', accessory: '🛶', glasses: true },
  chada: { hair: '#4A2C2A', shirt: '#F59E0B', accessory: '👑', crown: true },
  coconut: { hair: '#1E293B', shirt: '#8B5CF6', accessory: '🥥' },
  star: { hair: '#7C2D12', shirt: '#EF4444', accessory: '⭐', bow: true },
};

export const ChibiAvatar: React.FC<ChibiAvatarProps> = ({ token, color, size = 44, className = '' }) => {
  const style = HAIR_MAP[token] || HAIR_MAP.tuktuk;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Cute soft circular backdrop */}
      <circle cx="40" cy="40" r="38" fill="#FFFDF7" stroke={color} strokeWidth="4" />

      {/* Back Hair */}
      <ellipse cx="40" cy="36" rx="24" ry="23" fill={style.hair} />

      {/* Body / Shirt */}
      <path d="M22 72 C22 56, 58 56, 58 72 Z" fill={style.shirt} stroke="#1E293B" strokeWidth="2.2" />
      <path d="M35 58 L40 65 L45 58" fill="#FFFFFF" />

      {/* Chibi Head */}
      <circle cx="40" cy="38" r="19" fill="#FFE4C4" stroke="#1E293B" strokeWidth="2.2" />

      {/* Front Bangs */}
      <path
        d="M21 35 C22 18, 58 18, 59 35 C55 28, 49 27, 45 31 C42 25, 35 25, 32 31 C28 27, 24 29, 21 35 Z"
        fill={style.hair}
        stroke="#1E293B"
        strokeWidth="1.8"
      />

      {/* Big Sparkly Chibi Eyes */}
      <ellipse cx="32.5" cy="40" rx="3.2" ry="4" fill="#1E293B" />
      <circle cx="31.5" cy="38.5" r="1.3" fill="#FFFFFF" />
      <ellipse cx="47.5" cy="40" rx="3.2" ry="4" fill="#1E293B" />
      <circle cx="46.5" cy="38.5" r="1.3" fill="#FFFFFF" />

      {/* Optional Cute Glasses */}
      {style.glasses && (
        <g stroke="#1E293B" strokeWidth="1.8" fill="rgba(255,255,255,0.2)">
          <circle cx="32.5" cy="40" r="5.5" />
          <circle cx="47.5" cy="40" r="5.5" />
          <line x1="38" y1="40" x2="42" y2="40" />
        </g>
      )}

      {/* Rosy Cheeks */}
      <ellipse cx="27" cy="44.5" rx="3.2" ry="1.8" fill="#FDA4AF" opacity="0.85" />
      <ellipse cx="53" cy="44.5" rx="3.2" ry="1.8" fill="#FDA4AF" opacity="0.85" />

      {/* Happy Smile */}
      <path d="M36 46 Q40 50.5 44 46" stroke="#9F1239" strokeWidth="2.2" strokeLinecap="round" fill="none" />

      {/* Optional Cute Hair Bow */}
      {style.bow && (
        <g transform="translate(52, 16) rotate(15)">
          <ellipse cx="-4" cy="0" rx="5" ry="3.5" fill="#F43F5E" stroke="#1E293B" strokeWidth="1.4" />
          <ellipse cx="4" cy="0" rx="5" ry="3.5" fill="#F43F5E" stroke="#1E293B" strokeWidth="1.4" />
          <circle cx="0" cy="0" r="2.2" fill="#FACC15" stroke="#1E293B" strokeWidth="1.2" />
        </g>
      )}

      {/* Optional Golden Mini Crown */}
      {style.crown && (
        <path
          d="M31 19 L34 11 L40 16 L46 11 L49 19 Z"
          fill="#FACC15"
          stroke="#B45309"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};
