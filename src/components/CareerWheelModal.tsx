import React, { useEffect, useRef, useState } from 'react';
import { CAREERS, Career, getCareerById, getRecentlyPlayedCareers, rememberPlayedCareer } from '../data/careersData';
import { useGameStore } from '../store/gameStore';
import { sound } from '../utils/sound';
import { ChibiAvatar } from './ChibiAvatar';

const SLICE_DEG = 360 / CAREERS.length;

function describeSector(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
  const rad = (deg: number) => ((deg - 90) * Math.PI) / 180;
  const x1 = cx + r * Math.cos(rad(startAngle));
  const y1 = cy + r * Math.sin(rad(startAngle));
  const x2 = cx + r * Math.cos(rad(endAngle));
  const y2 = cy + r * Math.sin(rad(endAngle));
  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`;
}

export const CareerWheelModal: React.FC = () => {
  const players = useGameStore((s) => s.players);
  const playMode = useGameStore((s) => s.playMode);
  const myPlayerId = useGameStore((s) => s.myPlayerId);
  const assignCareerToPlayer = useGameStore((s) => s.assignCareerToPlayer);
  const finishCareerSelection = useGameStore((s) => s.finishCareerSelection);

  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [justWon, setJustWon] = useState<Career | null>(null);
  const tickTimerRef = useRef<number | null>(null);

  // Find next player who hasn't spun yet
  const spinner = players.find((p) => !p.careerId);
  const allDone = !spinner;

  const canSpin = Boolean(
    spinner && !spinner.isAI && (playMode === 'local' || spinner.id === myPlayerId)
  );

  const triggerSpin = () => {
    if (!spinner || spinning || justWon) return;

    // Pick a random career not yet taken by another player & prioritize fresh careers not recently played!
    const takenIds = new Set(players.map((p) => p.careerId).filter(Boolean));
    const recentIds = getRecentlyPlayedCareers();
    const available = CAREERS.filter((c) => !takenIds.has(c.id));
    const freshPool = available.filter((c) => !recentIds.has(c.id));
    const pool = freshPool.length > 0 ? freshPool : available.length > 0 ? available : CAREERS;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    const pickedIdx = CAREERS.findIndex((c) => c.id === picked.id);
    if (!spinner.isAI) {
      rememberPlayedCareer(picked.id);
    }

    // Calculate target wheel angle so picked slice lands directly under top pointer (0 deg)
    const sliceCenterDeg = pickedIdx * SLICE_DEG + SLICE_DEG / 2;
    const desiredMod = (360 - sliceCenterDeg) % 360;
    const currentMod = rotation % 360;
    const delta = (desiredMod - currentMod + 360) % 360;
    const nextRotation = rotation + 360 * 5 + delta;

    setSpinning(true);
    setRotation(nextRotation);

    // Play decelerating wheel ticks
    let count = 0;
    tickTimerRef.current = window.setInterval(() => {
      count += 1;
      if (count <= 18) sound.playWheelTick();
    }, 145);

    window.setTimeout(() => {
      if (tickTimerRef.current) {
        window.clearInterval(tickTimerRef.current);
        tickTimerRef.current = null;
      }
      setSpinning(false);
      setJustWon(picked);
      sound.playFanfare();
      assignCareerToPlayer(spinner.id, picked.id);

      window.setTimeout(() => {
        setJustWon(null);
      }, 1900);
    }, 2800);
  };

  // Auto-spin for AI players!
  useEffect(() => {
    if (!spinner || !spinner.isAI || spinning || justWon) return;
    const t = window.setTimeout(() => {
      triggerSpin();
    }, 650);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinner?.id, spinning, justWon]);

  // Auto-start game shortly after everyone has spun
  useEffect(() => {
    if (!allDone || justWon) return;
    const t = window.setTimeout(() => {
      finishCareerSelection();
    }, 1100);
    return () => window.clearTimeout(t);
  }, [allDone, justWon, finishCareerSelection]);

  useEffect(() => {
    return () => {
      if (tickTimerRef.current) window.clearInterval(tickTimerRef.current);
    };
  }, []);

  return (
    <div
      className="h-dvh w-full overflow-y-auto overscroll-contain bg-gradient-to-b from-[#38BDF8] via-[#7DD3FC] to-[#4ADE80] flex items-center justify-center p-3"
      style={{ backgroundImage: "url('/bg-thailand.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}
    >
      <div className="w-full max-w-md bg-white/95 backdrop-blur-xl border-4 border-white rounded-[32px] p-4 shadow-2xl space-y-3 text-slate-900">
        {/* Header */}
        <div className="text-center">
          <div className="inline-block px-3 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-[11px] font-black">
            🎡 วงล้อสุ่ม {CAREERS.length} อาชีพก่อนเริ่มเกม (สุ่มใหม่ไม่ซ้ำเดิม!)
          </div>
          {spinner ? (
            <div className="flex items-center justify-center gap-2 mt-1.5">
              <ChibiAvatar token={spinner.token} color={spinner.color} size={38} />
              <div className="text-left">
                <div className="text-sm font-black text-slate-900">ตาของ {spinner.name}</div>
                <div className="text-[11px] text-slate-500">
                  {spinning ? 'กำลังหมุนลุ้นอาชีพ...' : canSpin ? 'กดปุ่มหมุนวงล้อรับอาชีพเลย!' : 'รอลุ้นเพื่อนหมุนวงล้อ...'}
                </div>
              </div>
            </div>
          ) : (
            <h2 className="text-lg font-black text-emerald-700 mt-1 animate-bounce">
              🎉 ทุกคนได้อาชีพครบแล้ว! กำลังเริ่มเกม...
            </h2>
          )}
        </div>

        {/* Spinning 20-Slice Wheel */}
        <div className="relative flex items-center justify-center py-1">
          {/* Top Pointer Needle */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[12px] border-r-[12px] border-t-[22px] border-l-transparent border-r-transparent border-t-rose-600 drop-shadow-md" />

          <div
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: spinning ? 'transform 2.8s cubic-bezier(0.15, 0.85, 0.2, 1)' : 'none',
            }}
            className="w-64 h-64 sm:w-72 sm:h-72 rounded-full border-[6px] border-amber-400 shadow-[0_10px_28px_rgba(0,0,0,0.3)] relative overflow-hidden bg-white"
          >
            <svg viewBox="0 0 300 300" className="w-full h-full">
              {CAREERS.map((c, idx) => {
                const start = idx * SLICE_DEG;
                const end = start + SLICE_DEG;
                const mid = start + SLICE_DEG / 2;
                const rad = ((mid - 90) * Math.PI) / 180;
                const tx = 150 + 122 * Math.cos(rad);
                const ty = 150 + 122 * Math.sin(rad);
                return (
                  <g key={c.id}>
                    <path
                      d={describeSector(150, 150, 148, start, end)}
                      fill={c.color}
                      stroke="#FFFFFF"
                      strokeWidth="1.1"
                    />
                    <text
                      x={tx}
                      y={ty}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize="12"
                      transform={`rotate(${mid}, ${tx}, ${ty})`}
                    >
                      {c.emoji}
                    </text>
                  </g>
                );
              })}
              <circle cx="150" cy="150" r="24" fill="#FFFDF7" stroke="#F59E0B" strokeWidth="4" />
              <text x="150" y="152" textAnchor="middle" dominantBaseline="middle" fontSize="18">
                🎲
              </text>
            </svg>
          </div>
        </div>

        {/* Career Reveal Banner */}
        {justWon && (
          <div className="bg-gradient-to-r from-amber-100 to-yellow-100 border-2 border-amber-400 rounded-2xl p-3 text-center shadow-md animate-bounce">
            <div className="text-3xl">{justWon.emoji}</div>
            <div className="font-black text-base text-slate-900">ได้อาชีพ: {justWon.name}!</div>
            <div className="text-xs font-semibold text-amber-900 mt-0.5">{justWon.abilitySummary}</div>
          </div>
        )}

        {/* Spin Button */}
        {spinner && !justWon && (
          <button
            onClick={triggerSpin}
            disabled={!canSpin || spinning}
            className="w-full py-3 rounded-full bg-gradient-to-b from-[#FFE066] via-[#FACC15] to-[#F59E0B] disabled:opacity-50 text-slate-950 font-black text-base shadow-[0_4px_0_#B45309] border-2 border-white active:translate-y-0.5 transition"
          >
            {spinning
              ? '🎡 กำลังหมุนวงล้อ...'
              : canSpin
                ? '🎡 กดหมุนวงล้อสุ่มอาชีพ!'
                : `รอ ${spinner.name} หมุนวงล้อ...`}
          </button>
        )}

        {/* Roster of Assigned Careers */}
        <div className="grid grid-cols-2 gap-1.5 pt-1">
          {players.map((p) => {
            const c = getCareerById(p.careerId);
            return (
              <div
                key={p.id}
                className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 rounded-xl px-2 py-1.5 text-xs"
              >
                <ChibiAvatar token={p.token} color={p.color} size={26} className="shrink-0" />
                <div className="min-w-0">
                  <div className="font-bold text-[11px] truncate text-slate-900">{p.name}</div>
                  <div className="text-[10px] font-extrabold text-sky-700 truncate">
                    {c ? `${c.emoji} ${c.shortName}` : '⏳ รอหมุน...'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
