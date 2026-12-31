import React from 'react';
import { TokenStyle } from '../types/game';

interface ChibiAvatarProps {
  token: TokenStyle;
  color?: string;
  size?: number;
  className?: string;
}

const OUTLINE = '#5A3825';

const PEDESTAL_COLORS: Record<TokenStyle, { top: string; side: string; shine: string }> = {
  tuktuk: { top: '#FF5A5F', side: '#C81E2B', shine: '#FF9EA2' },   // Red (Cat)
  elephant: { top: '#3B9EFF', side: '#1D63C8', shine: '#93CCFF' }, // Blue (Bear)
  longtail: { top: '#65D63E', side: '#3B991C', shine: '#AEF096' }, // Green (Bunny)
  chada: { top: '#FFA424', side: '#D96B00', shine: '#FFD18A' },    // Orange (Panda)
  coconut: { top: '#B455FF', side: '#7A23C8', shine: '#DCA6FF' },  // Purple (Chick)
  star: { top: '#FF70B8', side: '#D13684', shine: '#FFB5DA' },     // Pink (Dino)
};

export const ChibiAvatar: React.FC<ChibiAvatarProps> = ({
  token,
  size = 44,
  className = '',
}) => {
  const ped = PEDESTAL_COLORS[token] || PEDESTAL_COLORS.tuktuk;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ overflow: 'visible' }}
    >
      {/* Ground drop shadow */}
      <ellipse cx="50" cy="92" rx="34" ry="6" fill="rgba(45,25,10,0.2)" />

      {/* Glossy 3D Round Pedestal */}
      <path
        d="M 18 76 L 18 84 C 18 90.5 32.3 95 50 95 C 67.7 95 82 90.5 82 84 L 82 76 Z"
        fill={ped.side}
        stroke={OUTLINE}
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <ellipse
        cx="50"
        cy="76"
        rx="32"
        ry="10.5"
        fill={ped.top}
        stroke={OUTLINE}
        strokeWidth="3.2"
      />
      <ellipse cx="38" cy="73.5" rx="12" ry="3.2" fill={ped.shine} opacity="0.65" />

      {/* 1. CALICO CAT (tuktuk) */}
      {token === 'tuktuk' && (
        <g>
          {/* Tail */}
          <path d="M 24 72 C 15 70 14 58 22 57" stroke={OUTLINE} strokeWidth="7" strokeLinecap="round" />
          <path d="M 24 72 C 15 70 14 58 22 57" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
          {/* Body */}
          <rect x="26" y="54" width="48" height="24" rx="12" fill="#FFFFFF" stroke={OUTLINE} strokeWidth="3.2" />
          {/* Ears */}
          <path d="M 24 38 L 22 15 L 41 25 Z" fill="#FFFFFF" stroke={OUTLINE} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M 26.5 32 L 26 21 L 36 27 Z" fill="#FFC0CB" />
          <path d="M 76 38 L 78 15 L 59 25 Z" fill="#C48450" stroke={OUTLINE} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M 73.5 32 L 74 21 L 64 27 Z" fill="#FFC0CB" />
          {/* Head */}
          <ellipse cx="50" cy="43" rx="30" ry="23" fill="#FFFFFF" stroke={OUTLINE} strokeWidth="3.2" />
          {/* Calico forehead patch */}
          <path d="M 52 21 C 66 21 76 29 77 38 C 66 39 58 32 52 21 Z" fill="#C48450" />
          {/* Whiskers */}
          <path d="M 16 42 L 24 43 M 16 49 L 24 48 M 84 42 L 76 43 M 84 49 L 76 48" stroke={OUTLINE} strokeWidth="2.6" strokeLinecap="round" />
          {/* Happy ^ ^ eyes */}
          <path d="M 33 43 Q 38 37 43 43" stroke={OUTLINE} strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M 57 43 Q 62 37 67 43" stroke={OUTLINE} strokeWidth="3.2" strokeLinecap="round" fill="none" />
          {/* Cheeks */}
          <ellipse cx="30" cy="49" rx="5" ry="3" fill="#FFA6B8" opacity="0.85" />
          <ellipse cx="70" cy="49" rx="5" ry="3" fill="#FFA6B8" opacity="0.85" />
          {/* Cute open mouth */}
          <path d="M 45 48 Q 50 56 55 48 Z" fill="#FF7B93" stroke={OUTLINE} strokeWidth="2.4" strokeLinejoin="round" />
          {/* Red Collar & Gold Bell */}
          <path d="M 31 61 Q 50 67 69 61" stroke="#E63946" strokeWidth="6" strokeLinecap="round" />
          <circle cx="50" cy="66" r="6" fill="#FFD13B" stroke={OUTLINE} strokeWidth="2.6" />
          <line x1="50" y1="67" x2="50" y2="71" stroke={OUTLINE} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}

      {/* 2. BROWN BEAR (elephant) */}
      {token === 'elephant' && (
        <g>
          {/* Ears */}
          <circle cx="27" cy="24" r="10.5" fill="#B57B4C" stroke={OUTLINE} strokeWidth="3.2" />
          <circle cx="27" cy="24" r="5" fill="#E8B88C" />
          <circle cx="73" cy="24" r="10.5" fill="#B57B4C" stroke={OUTLINE} strokeWidth="3.2" />
          <circle cx="73" cy="24" r="5" fill="#E8B88C" />
          {/* Body */}
          <rect x="26" y="54" width="48" height="24" rx="13" fill="#B57B4C" stroke={OUTLINE} strokeWidth="3.2" />
          {/* Head */}
          <ellipse cx="50" cy="42" rx="29" ry="24" fill="#B57B4C" stroke={OUTLINE} strokeWidth="3.2" />
          {/* Snout */}
          <ellipse cx="50" cy="48" rx="11" ry="8" fill="#F2D0AE" />
          <ellipse cx="50" cy="45" rx="4" ry="2.8" fill={OUTLINE} />
          <path d="M 45 50 Q 50 54 55 50" stroke={OUTLINE} strokeWidth="2.5" strokeLinecap="round" fill="none" />
          {/* Shiny eyes */}
          <circle cx="37" cy="41" r="4.2" fill={OUTLINE} />
          <circle cx="35.6" cy="39.5" r="1.5" fill="#FFFFFF" />
          <circle cx="63" cy="41" r="4.2" fill={OUTLINE} />
          <circle cx="61.6" cy="39.5" r="1.5" fill="#FFFFFF" />
          {/* Cheeks */}
          <ellipse cx="29" cy="48" rx="5" ry="3.2" fill="#FF9AA2" opacity="0.85" />
          <ellipse cx="71" cy="48" rx="5" ry="3.2" fill="#FF9AA2" opacity="0.85" />
          {/* Red Bowtie */}
          <path d="M 50 64 L 38 58 L 38 70 Z M 50 64 L 62 58 L 62 70 Z" fill="#EF4444" stroke={OUTLINE} strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="50" cy="64" r="3.6" fill="#FF6B6B" stroke={OUTLINE} strokeWidth="2.2" />
        </g>
      )}

      {/* 3. WHITE BUNNY WITH CARROT (longtail) */}
      {token === 'longtail' && (
        <g>
          {/* Bunny Ears */}
          <ellipse cx="37" cy="20" rx="8" ry="17" transform="rotate(-12 37 20)" fill="#FFFFFF" stroke={OUTLINE} strokeWidth="3.2" />
          <ellipse cx="37" cy="21" rx="4" ry="10.5" transform="rotate(-12 37 21)" fill="#FFC0CB" />
          <ellipse cx="62" cy="20" rx="8" ry="17" transform="rotate(14 62 20)" fill="#FFFFFF" stroke={OUTLINE} strokeWidth="3.2" />
          <ellipse cx="62" cy="21" rx="4" ry="10.5" transform="rotate(14 62 21)" fill="#FFC0CB" />
          {/* Body */}
          <rect x="28" y="55" width="44" height="23" rx="12" fill="#FFFFFF" stroke={OUTLINE} strokeWidth="3.2" />
          {/* Head */}
          <ellipse cx="50" cy="45" rx="26" ry="21" fill="#FFFFFF" stroke={OUTLINE} strokeWidth="3.2" />
          {/* Winking Eyes */}
          <circle cx="39" cy="44" r="4" fill={OUTLINE} />
          <circle cx="37.7" cy="42.5" r="1.4" fill="#FFFFFF" />
          <path d="M 56 44 L 63 41 M 56 44 L 63 47" stroke={OUTLINE} strokeWidth="2.8" strokeLinecap="round" />
          {/* Cheeks & Mouth */}
          <ellipse cx="31" cy="50" rx="4.8" ry="2.8" fill="#FFA6B8" opacity="0.85" />
          <ellipse cx="69" cy="50" rx="4.8" ry="2.8" fill="#FFA6B8" opacity="0.85" />
          <path d="M 46 49 Q 50 53 54 49" stroke={OUTLINE} strokeWidth="2.4" strokeLinecap="round" fill="none" />
          {/* Cute Carrot */}
          <path d="M 43 60 Q 50 57 57 60 L 52 75 Q 50 77 48 75 Z" fill="#FF8C24" stroke={OUTLINE} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M 50 59 L 47 53 M 50 59 L 53 53" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {/* 4. PANDA WITH BAMBOO (chada) */}
      {token === 'chada' && (
        <g>
          {/* Ears */}
          <circle cx="27" cy="25" r="10" fill="#2D2A32" stroke={OUTLINE} strokeWidth="3" />
          <circle cx="73" cy="25" r="10" fill="#2D2A32" stroke={OUTLINE} strokeWidth="3" />
          {/* Body */}
          <rect x="27" y="55" width="46" height="23" rx="12" fill="#FFFFFF" stroke={OUTLINE} strokeWidth="3.2" />
          <path d="M 27 61 L 40 61 L 40 73 L 27 73 Z" fill="#2D2A32" />
          <path d="M 60 61 L 73 61 L 73 73 L 60 73 Z" fill="#2D2A32" />
          {/* Head */}
          <ellipse cx="50" cy="43" rx="29" ry="23" fill="#FFFFFF" stroke={OUTLINE} strokeWidth="3.2" />
          {/* Panda eye patches */}
          <ellipse cx="37" cy="43" rx="7.5" ry="6.2" transform="rotate(-15 37 43)" fill="#2D2A32" />
          <ellipse cx="63" cy="43" rx="7.5" ry="6.2" transform="rotate(15 63 43)" fill="#2D2A32" />
          <circle cx="38" cy="42" r="2.2" fill="#FFFFFF" />
          <circle cx="62" cy="42" r="2.2" fill="#FFFFFF" />
          {/* Cheeks & Mouth */}
          <ellipse cx="28" cy="50" rx="4.8" ry="2.8" fill="#FFA6B8" opacity="0.85" />
          <ellipse cx="72" cy="50" rx="4.8" ry="2.8" fill="#FFA6B8" opacity="0.85" />
          <ellipse cx="50" cy="48" rx="3.4" ry="2.2" fill={OUTLINE} />
          <path d="M 46 52 Q 50 55 54 52" stroke={OUTLINE} strokeWidth="2.3" strokeLinecap="round" fill="none" />
          {/* Bamboo */}
          <rect x="46" y="56" width="8" height="20" rx="3" transform="rotate(-18 50 66)" fill="#65D63E" stroke={OUTLINE} strokeWidth="2.4" />
          <rect x="47" y="58" width="7" height="17" rx="3" transform="rotate(22 50 66)" fill="#84E85A" stroke={OUTLINE} strokeWidth="2.4" />
        </g>
      )}

      {/* 5. YELLOW CHICK (coconut) */}
      {token === 'coconut' && (
        <g>
          {/* Head tuft */}
          <path d="M 48 18 Q 50 9 54 17 Q 60 11 56 20" fill="#FFD93D" stroke={OUTLINE} strokeWidth="2.8" strokeLinejoin="round" />
          {/* Waving Wing */}
          <ellipse cx="77" cy="56" rx="9" ry="5.5" transform="rotate(-35 77 56)" fill="#FFD93D" stroke={OUTLINE} strokeWidth="3" />
          {/* Chubby Chick Body+Head */}
          <ellipse cx="50" cy="50" rx="28" ry="29" fill="#FFD93D" stroke={OUTLINE} strokeWidth="3.2" />
          {/* Forehead shine */}
          <ellipse cx="38" cy="30" rx="6" ry="3" transform="rotate(-25 38 30)" fill="#FFF4B0" opacity="0.8" />
          {/* Happy ^ ^ eyes */}
          <path d="M 33 43 Q 38 37 43 43" stroke={OUTLINE} strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M 57 43 Q 62 37 67 43" stroke={OUTLINE} strokeWidth="3.2" strokeLinecap="round" fill="none" />
          {/* Cheeks */}
          <ellipse cx="29" cy="49" rx="5" ry="3" fill="#FF9AA2" opacity="0.85" />
          <ellipse cx="71" cy="49" rx="5" ry="3" fill="#FF9AA2" opacity="0.85" />
          {/* Orange Beak */}
          <ellipse cx="50" cy="50" rx="7" ry="5" fill="#FF8C24" stroke={OUTLINE} strokeWidth="2.5" />
          <path d="M 45 50 Q 50 54 55 50" stroke={OUTLINE} strokeWidth="2.2" fill="none" />
        </g>
      )}

      {/* 6. GREEN BABY DINO (star) */}
      {token === 'star' && (
        <g>
          {/* Orange Spikes */}
          <circle cx="58" cy="21" r="5" fill="#FFA424" stroke={OUTLINE} strokeWidth="2.6" />
          <circle cx="69" cy="28" r="5" fill="#FFA424" stroke={OUTLINE} strokeWidth="2.6" />
          <circle cx="76" cy="40" r="5" fill="#FFA424" stroke={OUTLINE} strokeWidth="2.6" />
          <circle cx="77" cy="53" r="4.8" fill="#FFA424" stroke={OUTLINE} strokeWidth="2.6" />
          {/* Body */}
          <path
            d="M 30 56 C 28 74 36 78 54 78 C 70 78 76 70 74 52 C 72 34 62 22 46 22 C 30 22 22 33 24 46 C 25 52 28 55 30 56 Z"
            fill="#88E055"
            stroke={OUTLINE}
            strokeWidth="3.2"
          />
          {/* Light Green Belly */}
          <ellipse cx="42" cy="66" rx="11" ry="10" fill="#CCF59E" />
          {/* Forehead shine */}
          <ellipse cx="38" cy="30" rx="5.5" ry="2.8" transform="rotate(-22 38 30)" fill="#D9FFBA" opacity="0.85" />
          {/* Shiny Eyes */}
          <circle cx="34" cy="43" r="4" fill={OUTLINE} />
          <circle cx="32.8" cy="41.6" r="1.4" fill="#FFFFFF" />
          <circle cx="54" cy="44" r="4" fill={OUTLINE} />
          <circle cx="52.8" cy="42.6" r="1.4" fill="#FFFFFF" />
          {/* Pink Cheek & Cute Smile */}
          <ellipse cx="62" cy="51" rx="5" ry="3" fill="#FFA6B8" opacity="0.85" />
          <path d="M 38 49 Q 42 53 45 49 Q 48 53 51 49" stroke={OUTLINE} strokeWidth="2.3" strokeLinecap="round" fill="none" />
        </g>
      )}
    </svg>
  );
};
