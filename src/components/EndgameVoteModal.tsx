import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { fmtBaht } from '../utils/format';

export const EndgameVoteModal: React.FC = () => {
  const endgameVote = useGameStore((s) => s.endgameVote);
  const players = useGameStore((s) => s.players);
  const playMode = useGameStore((s) => s.playMode);
  const myPlayerId = useGameStore((s) => s.myPlayerId);
  const isHost = useGameStore((s) => s.isHost);
  const getPlayerNetWorth = useGameStore((s) => s.getPlayerNetWorth);
  const submitEndgameVote = useGameStore((s) => s.submitEndgameVote);
  const resolveEndgameVote = useGameStore((s) => s.resolveEndgameVote);

  const [secondsLeft, setSecondsLeft] = useState(20);

  const activeVoter = endgameVote
    ? playMode === 'online'
      ? players.find((p) => p.id === myPlayerId && !p.bankrupt)
      : players.find((p) => !p.bankrupt && !p.isAI && !endgameVote.votes[p.id])
    : null;

  const alreadyVoted = Boolean(activeVoter && endgameVote?.votes[activeVoter.id]);

  useEffect(() => {
    if (!endgameVote) return;
    setSecondsLeft(20);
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
  }, [endgameVote?.turnMilestone]);

  useEffect(() => {
    if (!endgameVote || secondsLeft > 0) return;
    if (playMode === 'local' || isHost) {
      resolveEndgameVote();
    }
  }, [secondsLeft, endgameVote, playMode, isHost, resolveEndgameVote]);

  useEffect(() => {
    if (!endgameVote || !activeVoter || alreadyVoted || !activeVoter.autoPlay) return;
    const t = window.setTimeout(() => {
      submitEndgameVote('end', activeVoter.id);
    }, 700);
    return () => window.clearTimeout(t);
  }, [endgameVote, activeVoter?.id, activeVoter?.autoPlay, alreadyVoted, submitEndgameVote]);

  if (!endgameVote) return null;

  const aliveRanked = [...players]
    .filter((p) => !p.bankrupt)
    .sort((a, b) => getPlayerNetWorth(b.id) - getPlayerNetWorth(a.id));

  const endCount = Object.values(endgameVote.votes).filter((v) => v === 'end').length;
  const contCount = Object.values(endgameVote.votes).filter((v) => v === 'continue').length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-3">
      <div className="w-full max-w-md rounded-3xl bg-white border-4 border-amber-400 shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]">
        <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 px-4 py-3 text-white flex items-center justify-between">
          <div>
            <div className="text-base font-black">🏁 ครบ {endgameVote.turnMilestone} ตาแล้ว!</div>
            <div className="text-[11px] font-bold text-amber-100">โหวตตัดสิน: จบเกมนับทรัพย์สิน หรือ ลุยต่ออีก 5 รอบ?</div>
          </div>
          <div className="px-2.5 py-1 rounded-xl bg-black/30 font-black text-xs">⏱️ {secondsLeft}s</div>
        </div>

        <div className="p-4 space-y-3 overflow-y-auto">
          {/* Live Net Worth Preview */}
          <div className="bg-amber-50 rounded-2xl p-3 border border-amber-200 space-y-1.5">
            <div className="text-xs font-black text-amber-900">💰 อันดับทรัพย์สินรวมปัจจุบัน (Net Worth)</div>
            {aliveRanked.map((p, idx) => (
              <div key={p.id} className="flex items-center justify-between text-xs font-bold text-slate-800">
                <span className="flex items-center gap-1.5">
                  <span className="w-5 text-center font-black">{idx === 0 ? '👑' : `#${idx + 1}`}</span>
                  <span>{p.name}</span>
                  {endgameVote.votes[p.id] && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-200 text-slate-700">
                      {endgameVote.votes[p.id] === 'end' ? 'โหวตจบ' : 'โหวตต่อ'}
                    </span>
                  )}
                </span>
                <span className="font-black text-emerald-700">{fmtBaht(getPlayerNetWorth(p.id))}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-4 text-xs font-black text-slate-600">
            <span>🏆 จบเกม: {endCount} เสียง</span>
            <span>•</span>
            <span>🎲 ต่ออีก 5 รอบ: {contCount} เสียง</span>
          </div>

          {activeVoter && !alreadyVoted ? (
            <div className="space-y-2">
              <div className="text-center text-xs font-black text-slate-700">
                🗳️ ตาโหวตของ: <span className="text-amber-600">{activeVoter.name}</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => submitEndgameVote('end', activeVoter.id)}
                  className="py-3.5 px-3 rounded-2xl bg-gradient-to-b from-amber-400 to-orange-500 text-slate-950 font-black text-xs shadow-md active:scale-95"
                >
                  🏆 จบเกมเลย!
                  <div className="text-[10px] font-bold opacity-80">นับทรัพย์สินรวม</div>
                </button>
                <button
                  onClick={() => submitEndgameVote('continue', activeVoter.id)}
                  className="py-3.5 px-3 rounded-2xl bg-gradient-to-b from-emerald-500 to-teal-600 text-white font-black text-xs shadow-md active:scale-95"
                >
                  🎲 เล่นต่ออีก 5 รอบ!
                  <div className="text-[10px] font-bold opacity-90">ยังไม่จุใจ ลุยต่อ!</div>
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-3 text-xs font-black text-slate-500">
              ⏳ คุณโหวตแล้ว รอเพื่อนคนอื่นลงคะแนน...
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
