import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { HiLoBetType } from '../types/game';
import { fmtBaht } from '../utils/format';

const DICE_EMOJI = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

const BET_OPTIONS: { type: HiLoBetType; label: string; sub: string; color: string }[] = [
  { type: 'high', label: '🔺 สูง (12–17)', sub: 'จ่าย 1 เท่า', color: 'from-rose-500 to-red-600' },
  { type: 'low', label: '🔻 ต่ำ (4–10)', sub: 'จ่าย 1 เท่า', color: 'from-sky-500 to-blue-600' },
  { type: 'eleven', label: '⚡ 11 ไฮโล', sub: 'จ่าย 5 เท่า!', color: 'from-amber-400 to-orange-500' },
  { type: 'triple', label: '🔥 ตองทุกหน้า', sub: 'จ่าย 10 เท่า!!', color: 'from-purple-500 to-fuchsia-600' },
];

const SINGLE_NUMS: HiLoBetType[] = ['1', '2', '3', '4', '5', '6'];
const STAKE_PRESETS = [10000, 20000, 50000, 100000];

export const HiLoModal: React.FC = () => {
  const hiloGame = useGameStore((s) => s.hiloGame);
  const players = useGameStore((s) => s.players);
  const playMode = useGameStore((s) => s.playMode);
  const myPlayerId = useGameStore((s) => s.myPlayerId);
  const isHost = useGameStore((s) => s.isHost);
  const submitHiLoBet = useGameStore((s) => s.submitHiLoBet);
  const rollHiLoRound = useGameStore((s) => s.rollHiLoRound);
  const nextHiLoRound = useGameStore((s) => s.nextHiLoRound);
  const closeHiLoMinigame = useGameStore((s) => s.closeHiLoMinigame);

  const [selectedBet, setSelectedBet] = useState<HiLoBetType>('high');
  const [stake, setStake] = useState<number>(10000);
  const [secondsLeft, setSecondsLeft] = useState(15);

  // Determine who needs to bet right now
  const activeBettor = hiloGame
    ? playMode === 'online'
      ? players.find((p) => p.id === myPlayerId && !p.bankrupt)
      : players.find((p) => !p.bankrupt && !p.isAI && !hiloGame.bets[p.id])
    : null;

  const alreadyBet = Boolean(activeBettor && hiloGame?.bets[activeBettor.id]);

  // Reset countdown whenever a new betting round begins
  useEffect(() => {
    if (!hiloGame || hiloGame.status !== 'betting') return;
    setSecondsLeft(15);
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [hiloGame?.round, hiloGame?.status]);

  // Auto-roll on timeout (host or local)
  useEffect(() => {
    if (!hiloGame || hiloGame.status !== 'betting' || secondsLeft > 0) return;
    if (playMode === 'local' || isHost) {
      rollHiLoRound();
    }
  }, [secondsLeft, hiloGame?.status, playMode, isHost, rollHiLoRound]);

  // Auto-bet if activeBettor has AUTO mode enabled
  useEffect(() => {
    if (!hiloGame || hiloGame.status !== 'betting' || !activeBettor || alreadyBet) return;
    if (!activeBettor.autoPlay) return;
    const t = window.setTimeout(() => {
      const picks: HiLoBetType[] = ['high', 'low', 'high', 'low', '3', '5', 'eleven'];
      submitHiLoBet(picks[Math.floor(Math.random() * picks.length)], 10000, activeBettor.id);
    }, 650);
    return () => window.clearTimeout(t);
  }, [hiloGame?.round, hiloGame?.status, activeBettor?.id, activeBettor?.autoPlay, alreadyBet, submitHiLoBet]);

  if (!hiloGame) return null;

  const diceSum = hiloGame.dice[0] + hiloGame.dice[1] + hiloGame.dice[2];
  const isTriple = hiloGame.dice[0] === hiloGame.dice[1] && hiloGame.dice[1] === hiloGame.dice[2];
  const alivePlayers = players.filter((p) => !p.bankrupt);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-2.5">
      <div className="w-full max-w-md rounded-3xl overflow-hidden bg-gradient-to-b from-emerald-900 via-emerald-950 to-slate-950 border-4 border-amber-400 shadow-2xl text-white flex flex-col max-h-[92dvh]">
        {/* Header */}
        <div className="px-4 py-2.5 bg-amber-500/20 border-b border-amber-400/30 flex items-center justify-between">
          <div>
            <div className="text-sm font-black text-amber-300 flex items-center gap-1.5">
              🎲 ไฮโลไทย 3 ตา!
              <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-900 text-[10px]">
                ตาที่ {hiloGame.round}/{hiloGame.maxRounds}
              </span>
            </div>
            <div className="text-[10px] text-amber-100/80 font-bold">
              บังคับลงเดิมพันขั้นต่ำตาละ 10K ขึ้นไป
            </div>
          </div>
          {hiloGame.status === 'betting' && (
            <div className="px-2.5 py-1 rounded-xl bg-rose-600 text-white font-black text-xs">
              ⏱️ {secondsLeft}s
            </div>
          )}
        </div>

        {/* Hi-Lo Covered Dish / Dice Area */}
        <div className="px-4 py-3 flex flex-col items-center bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.18),transparent_70%)]">
          <div className="w-48 h-24 rounded-[50%] bg-gradient-to-b from-amber-100 to-amber-200 border-4 border-amber-600 shadow-inner flex items-center justify-center gap-3 relative">
            {hiloGame.status === 'betting' ? (
              <div className="flex flex-col items-center">
                <span className="text-4xl animate-bounce">🥣</span>
                <span className="text-[10px] font-black text-amber-900">ฝาครอบปิดอยู่! รอแทง...</span>
              </div>
            ) : (
              <>
                {hiloGame.dice.map((d, i) => (
                  <div
                    key={i}
                    className="w-11 h-11 rounded-xl bg-white border-2 border-slate-300 shadow-md flex items-center justify-center text-3xl text-slate-900"
                  >
                    {DICE_EMOJI[d]}
                  </div>
                ))}
              </>
            )}
          </div>
          {hiloGame.status !== 'betting' && (
            <div className="mt-2 px-3 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black text-xs">
              รวม {diceSum} แต้ม — {isTriple ? '🔥 ตอง!' : diceSum === 11 ? '⚡ 11 ไฮโล!' : diceSum >= 12 ? '🔺 สูง' : '🔻 ต่ำ'}
            </div>
          )}
        </div>

        {/* Body */}
        <div className="p-3 overflow-y-auto space-y-2.5 flex-1">
          {hiloGame.status === 'betting' && (
            <>
              {activeBettor && !alreadyBet ? (
                <>
                  <div className="text-center text-xs font-black text-amber-200">
                    🎯 ตาของ <span className="text-white underline">{activeBettor.name}</span> (เงินสด {fmtBaht(activeBettor.cash)})
                  </div>

                  {/* Main Bet Buttons */}
                  <div className="grid grid-cols-2 gap-2">
                    {BET_OPTIONS.map((opt) => (
                      <button
                        key={opt.type}
                        onClick={() => setSelectedBet(opt.type)}
                        className={`p-2.5 rounded-2xl border-2 text-left transition-transform active:scale-95 bg-gradient-to-br ${opt.color} ${
                          selectedBet === opt.type ? 'border-white ring-2 ring-amber-300 scale-[1.02]' : 'border-white/20 opacity-85'
                        }`}
                      >
                        <div className="text-xs font-black text-white">{opt.label}</div>
                        <div className="text-[10px] font-bold text-white/90">{opt.sub}</div>
                      </button>
                    ))}
                  </div>

                  {/* Single Number Bets 1-6 */}
                  <div>
                    <div className="text-[10px] font-bold text-emerald-200 mb-1">เต็งเลขเดี่ยว (ออกกี่ลูกคูณเท่านั้น 1–3 เท่า):</div>
                    <div className="grid grid-cols-6 gap-1.5">
                      {SINGLE_NUMS.map((num) => (
                        <button
                          key={num}
                          onClick={() => setSelectedBet(num)}
                          className={`py-2 rounded-xl font-black text-sm border-2 transition-all ${
                            selectedBet === num
                              ? 'bg-amber-400 text-slate-950 border-white scale-105'
                              : 'bg-slate-800/80 text-white border-emerald-700'
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Stake Selector (Min 10K) */}
                  <div className="bg-slate-900/70 rounded-2xl p-2.5 border border-emerald-700/50 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-black">
                      <span className="text-emerald-200">💰 เงินเดิมพัน (ขั้นต่ำ 10K):</span>
                      <span className="text-amber-300 text-sm">{fmtBaht(stake)}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {STAKE_PRESETS.map((amt) => (
                        <button
                          key={amt}
                          onClick={() => setStake(amt)}
                          className={`py-1.5 rounded-xl text-[11px] font-black border ${
                            stake === amt
                              ? 'bg-amber-400 text-slate-950 border-white'
                              : 'bg-slate-800 text-emerald-100 border-emerald-700'
                          }`}
                        >
                          {fmtBaht(amt)}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={10000}
                        step={5000}
                        value={stake}
                        onChange={(e) => setStake(Math.max(10000, Number(e.target.value) || 10000))}
                        className="flex-1 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-emerald-600 text-white text-xs font-black"
                      />
                      <button
                        onClick={() => submitHiLoBet(selectedBet, stake, activeBettor.id)}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-xs shadow-lg active:scale-95"
                      >
                        ✅ ลงเดิมพัน!
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-4 space-y-1.5">
                  <div className="text-2xl">⏳</div>
                  <div className="text-xs font-black text-amber-200">ลงเดิมพันเรียบร้อย! รอเพื่อนคนอื่นวางเงิน...</div>
                  <div className="text-[10px] text-emerald-200">
                    วางแล้ว {Object.keys(hiloGame.bets).length}/{alivePlayers.filter((p) => !p.isAI).length} คน
                  </div>
                </div>
              )}
            </>
          )}

          {(hiloGame.status === 'round_result' || hiloGame.status === 'summary') && (
            <div className="space-y-2">
              <div className="bg-slate-900/80 rounded-2xl p-2.5 border border-amber-400/30 space-y-1">
                {hiloGame.roundLog.map((line, i) => (
                  <div key={i} className={`text-[11px] font-bold ${i === 0 ? 'text-amber-300 font-black' : 'text-slate-100'}`}>
                    {line}
                  </div>
                ))}
              </div>

              {hiloGame.status === 'summary' && (
                <div className="bg-amber-500/15 rounded-2xl p-2.5 border border-amber-400 space-y-1">
                  <div className="text-xs font-black text-amber-300">🏆 สรุปยอดรวมครบ 3 ตาไฮโล</div>
                  {alivePlayers.map((p) => {
                    const net = hiloGame.cumulativeNet[p.id] || 0;
                    return (
                      <div key={p.id} className="flex items-center justify-between text-xs font-black">
                        <span>{p.name}</span>
                        <span className={net >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
                          {net >= 0 ? `+${fmtBaht(net)}` : fmtBaht(net)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {hiloGame.status === 'round_result' ? (
                <button
                  onClick={nextHiLoRound}
                  disabled={playMode === 'online' && !isHost}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-sm shadow-lg active:scale-95 disabled:opacity-50"
                >
                  {playMode === 'online' && !isHost
                    ? '⏳ รอหัวหน้าห้องเปิดตาถัดไป...'
                    : `🎲 ลุยต่อตาที่ ${hiloGame.round + 1}/${hiloGame.maxRounds}!`}
                </button>
              ) : (
                <button
                  onClick={closeHiLoMinigame}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 font-black text-sm shadow-lg active:scale-95"
                >
                  ✅ จบวงไฮโล กลับสู่กระดาน!
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
