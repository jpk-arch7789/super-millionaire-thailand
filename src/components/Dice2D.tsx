import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { sound } from '../utils/sound';

const PIP_LAYOUT: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

const DieFace2D: React.FC<{ value: number; rolling: boolean; offsetClass?: string }> = ({
  value,
  rolling,
  offsetClass = '',
}) => {
  const pips = PIP_LAYOUT[value] || [4];
  const isRed = value === 1 || value === 4;

  return (
    <div
      className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-white via-[#FFFDF7] to-slate-100 border-[3px] border-slate-300 shadow-[0_8px_16px_rgba(0,0,0,0.32),inset_0_-4px_6px_rgba(0,0,0,0.08)] p-2.5 grid grid-cols-3 grid-rows-3 gap-1 place-items-center transition-transform ${
        rolling ? 'animate-dice-tumble' : 'scale-100'
      } ${offsetClass}`}
    >
      {Array.from({ length: 9 }).map((_, idx) => (
        <span
          key={idx}
          className={`rounded-full transition-opacity ${
            pips.includes(idx)
              ? `${value === 1 ? 'w-3.5 h-3.5' : 'w-2.5 h-2.5'} ${isRed ? 'bg-rose-600' : 'bg-slate-800'} opacity-100 shadow-inner`
              : 'w-2 h-2 opacity-0'
          }`}
        />
      ))}
    </div>
  );
};

export const Dice2D: React.FC = () => {
  const rollTrigger = useGameStore((s) => s.rollTrigger);
  const dice = useGameStore((s) => s.dice);
  const phase = useGameStore((s) => s.phase);
  const onDiceSettled = useGameStore((s) => s.onDiceSettled);

  const [displayDice, setDisplayDice] = useState<[number, number]>(dice);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    if (rollTrigger === 0) return;

    setAnimating(true);
    let ticks = 0;
    const interval = window.setInterval(() => {
      ticks += 1;
      setDisplayDice([
        Math.floor(Math.random() * 6) + 1,
        Math.floor(Math.random() * 6) + 1,
      ]);
      if (ticks <= 6) {
        sound.playDiceBounce(0.75 - ticks * 0.08);
      }
    }, 90);

    const settleTimer = window.setTimeout(() => {
      window.clearInterval(interval);
      const latest = useGameStore.getState();
      setDisplayDice(latest.dice);
      setAnimating(false);
      sound.playDiceBounce(0.45);
      onDiceSettled(latest.dice[0], latest.dice[1]);
    }, 860);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(settleTimer);
    };
  }, [rollTrigger, onDiceSettled]);

  useEffect(() => {
    if (!animating) setDisplayDice(dice);
  }, [dice, animating]);

  const total = displayDice[0] + displayDice[1];
  const isDouble = displayDice[0] === displayDice[1];

  return (
    <div className="flex flex-col items-center justify-center gap-2.5">
      {/* Felt Dice Tray */}
      <div className="px-6 py-5 rounded-3xl bg-[#1E3A5F] border-4 border-amber-400/90 shadow-[inset_0_4px_16px_rgba(0,0,0,0.45),0_8px_20px_rgba(0,0,0,0.25)] flex items-center justify-center gap-5">
        <DieFace2D value={displayDice[0]} rolling={animating} offsetClass={animating ? '-rotate-12' : '-rotate-3'} />
        <DieFace2D value={displayDice[1]} rolling={animating} offsetClass={animating ? 'rotate-12' : 'rotate-3'} />
      </div>

      {/* Crisp Result Pill */}
      {rollTrigger > 0 && !animating && (
        <div
          className={`px-3.5 py-1 rounded-full text-xs font-black shadow-md ${
            isDouble
              ? 'bg-amber-400 text-slate-950 animate-bounce'
              : 'bg-slate-900/85 text-amber-200 border border-amber-300/40'
          }`}
        >
          {phase === 'rolling' ? '...' : `แต้มรวม ${total}${isDouble ? ' ✨ เบิ้ล!' : ''}`}
        </div>
      )}
    </div>
  );
};
