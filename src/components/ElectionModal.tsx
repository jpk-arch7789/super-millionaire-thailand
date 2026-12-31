import React, { useEffect, useState } from 'react';
import { Clock, Minus, Plus, Vote } from 'lucide-react';
import { ELECTION_PARTIES, getElectionParty } from '../data/electionData';
import { useGameStore } from '../store/gameStore';

const TOTAL_VOTES = 10;
const COUNTDOWN_SEC = 25;

export const ElectionModal: React.FC = () => {
  const election = useGameStore((s) => s.election);
  const players = useGameStore((s) => s.players);
  const playMode = useGameStore((s) => s.playMode);
  const myPlayerId = useGameStore((s) => s.myPlayerId);
  const isHost = useGameStore((s) => s.isHost);
  const submitElectionBallot = useGameStore((s) => s.submitElectionBallot);
  const resolveElection = useGameStore((s) => s.resolveElection);
  const closeElectionResult = useGameStore((s) => s.closeElectionResult);

  const [votes, setVotes] = useState<Record<string, number>>({});
  const [bribePartyId, setBribePartyId] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(COUNTDOWN_SEC);

  const candidates = (election?.candidatePartyIds || ELECTION_PARTIES.slice(0, 6).map((p) => p.id))
    .map((id) => getElectionParty(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  // Identify who is currently voting on this device
  const currentVoter = election
    ? playMode === 'online'
      ? players.find((p) => p.id === myPlayerId)
      : players.find((p) => !p.bankrupt && !p.isAI && !election.ballots[p.id])
    : undefined;

  const alreadyVoted = Boolean(election && currentVoter && election.ballots[currentVoter.id]);

  // Reset local form when a new election starts or local pass-and-play switches voter
  useEffect(() => {
    if (election?.status === 'voting') {
      setVotes({});
      setBribePartyId(null);
      setSecondsLeft(COUNTDOWN_SEC);
    }
  }, [election?.startedAt, currentVoter?.id, election?.status]);

  // 25-second countdown timer so online rooms never stall!
  useEffect(() => {
    if (!election || election.status !== 'voting') return;

    const timer = window.setInterval(() => {
      setSecondsLeft((sec) => {
        if (sec <= 1) {
          window.clearInterval(timer);
          if (playMode === 'local' || isHost) {
            resolveElection();
          }
          return 0;
        }
        return sec - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [election?.status, election?.startedAt, playMode, isHost, resolveElection]);

  // Auto-vote if current voter has AUTO mode enabled!
  useEffect(() => {
    if (!election || election.status !== 'voting' || alreadyVoted || !currentVoter?.autoPlay) return;
    const t = window.setTimeout(() => {
      const rp = candidates[Math.floor(Math.random() * candidates.length)] || ELECTION_PARTIES[0];
      submitElectionBallot({ [rp.id]: 10 }, Math.random() < 0.6 ? rp.id : null);
    }, 900);
    return () => window.clearTimeout(t);
  }, [election, alreadyVoted, currentVoter, candidates, submitElectionBallot]);

  if (!election) return null;

  const usedVotes = Object.values(votes).reduce((a, b) => a + b, 0);
  const remainingVotes = TOTAL_VOTES - usedVotes;

  const adjustVote = (partyId: string, delta: number) => {
    setVotes((prev) => {
      const cur = prev[partyId] || 0;
      const actualDelta = delta > 0 ? Math.min(delta, remainingVotes) : Math.max(delta, -cur);
      if (actualDelta === 0) return prev;
      return { ...prev, [partyId]: cur + actualDelta };
    });
  };

  // PHASE 1: VOTING BOOTH
  if (election.status === 'voting') {
    const activeHumans = players.filter((p) => !p.bankrupt && !p.isAI && p.connected !== false);
    const votedCount = activeHumans.filter((p) => Boolean(election.ballots[p.id])).length;

    return (
      <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-3">
        <div className="w-full max-w-md bg-[#FFFDF7] text-slate-900 rounded-3xl shadow-2xl border-4 border-amber-400 overflow-hidden max-h-[88dvh] flex flex-col">
          {/* Header */}
          <div className="bg-gradient-to-r from-rose-600 via-amber-500 to-indigo-600 px-4 py-3 text-white flex items-center justify-between shrink-0">
            <div>
              <h3 className="font-black text-base flex items-center gap-1.5">
                <Vote className="w-5 h-5" /> เปิดคูหาเลือกตั้งซุปเปอร์เศรษฐี!
              </h3>
              <p className="text-[11px] text-amber-100">
                {currentVoter ? `บัตรเลือกตั้งของ: ${currentVoter.name}` : 'กำลังรอผลโหวต...'}
              </p>
            </div>
            <div className="px-2.5 py-1 rounded-full bg-black/30 font-black text-xs flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-amber-300" /> {secondsLeft}s
            </div>
          </div>

          {alreadyVoted ? (
            <div className="p-6 text-center space-y-3">
              <div className="text-5xl animate-bounce">🗳️</div>
              <h4 className="font-black text-lg text-emerald-700">หย่อนบัตรเลือกตั้งเรียบร้อย!</h4>
              <p className="text-xs text-slate-600">
                กำลังรอเพื่อนในห้องลงคะแนน ({votedCount}/{activeHumans.length} คน) ...
              </p>
              {isHost && (
                <button
                  onClick={resolveElection}
                  className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-black text-xs shadow"
                >
                  ปิดหีบนับคะแนนเลย!
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Vote Counter Bar */}
              <div className="px-4 py-2 bg-amber-50 border-b border-amber-200 flex items-center justify-between text-xs shrink-0">
                <span className="font-bold text-slate-700">แบ่งโหวตให้ครบ 10 คะแนน:</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full font-black ${
                    remainingVotes === 0 ? 'bg-emerald-500 text-white' : 'bg-amber-400 text-slate-950'
                  }`}
                >
                  เหลือ {remainingVotes} / {TOTAL_VOTES} โหวต
                </span>
              </div>

              {/* 6 Nominated Candidate Party Cards (out of 20 Parties!) */}
              <div className="p-3 overflow-y-auto overscroll-contain space-y-2 flex-1">
                {candidates.map((party) => {
                  const v = votes[party.id] || 0;
                  const tookBribeHere = bribePartyId === party.id;

                  return (
                    <div
                      key={party.id}
                      className={`rounded-2xl border-2 p-2.5 bg-white shadow-sm space-y-2 transition ${
                        tookBribeHere ? 'border-amber-400 bg-amber-50/50' : 'border-slate-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-9 h-9 rounded-xl flex items-center justify-center text-xl shrink-0 text-white shadow-sm"
                            style={{ backgroundColor: party.color }}
                          >
                            {party.emoji}
                          </span>
                          <div className="min-w-0">
                            <div className="font-black text-xs text-slate-900">{party.name}</div>
                            <div className="text-[10px] text-slate-600 leading-tight">{party.policyDescription}</div>
                          </div>
                        </div>

                        {/* Optional Bribe Toggle */}
                        <button
                          type="button"
                          onClick={() => setBribePartyId(tookBribeHere ? null : party.id)}
                          className={`px-2 py-1 rounded-xl text-[10px] font-black shrink-0 border transition ${
                            tookBribeHere
                              ? 'bg-amber-400 border-amber-600 text-slate-950 shadow'
                              : 'bg-slate-100 border-slate-200 text-slate-700'
                          }`}
                        >
                          {tookBribeHere ? `✅ รับ +${party.bribeAmount / 1000}K` : `💰 รับ +${party.bribeAmount / 1000}K`}
                        </button>
                      </div>

                      {/* Vote +/- Controls */}
                      <div className="flex items-center justify-between bg-slate-50 rounded-xl px-2.5 py-1.5">
                        <span className="text-[11px] font-bold text-slate-600">
                          ลงคะแนนให้กลุ่มนี้: <b className="text-slate-950 text-sm">{v}</b> โหวต
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => adjustVote(party.id, -1)}
                            disabled={v <= 0}
                            className="w-7 h-7 rounded-lg bg-slate-200 disabled:opacity-35 flex items-center justify-center"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => adjustVote(party.id, 1)}
                            disabled={remainingVotes <= 0}
                            className="w-7 h-7 rounded-lg bg-emerald-500 disabled:opacity-35 text-white flex items-center justify-center"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => adjustVote(party.id, 5)}
                            disabled={remainingVotes <= 0}
                            className="px-2 h-7 rounded-lg bg-sky-500 disabled:opacity-35 text-white font-black text-[10px]"
                          >
                            +5
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div className="text-[10.5px] text-center text-slate-500 bg-slate-100 rounded-xl p-2">
                  {bribePartyId ? (
                    <span className="text-amber-800 font-bold">
                      ⚠️ คุณเลือกรับเงินจาก {getElectionParty(bribePartyId)?.name} — ถ้ากลุ่มนี้ชนะรอด 100% แต่ถ้าแพ้มีโอกาส 50% โดนจับเข้าคุก!
                    </span>
                  ) : (
                    <span className="text-emerald-700 font-bold">
                      😇 สายใสสะอาด! ไม่รับเงิน ปลอดภัย 100% (ถ้าโหวตถูกฝั่งชนะ ≥ 5 โหวต รับโบนัส +5,000฿)
                    </span>
                  )}
                </div>
              </div>

              {/* Submit Ballot */}
              <div className="p-3 bg-white border-t border-slate-100 shrink-0">
                <button
                  onClick={() => submitElectionBallot(votes, bribePartyId)}
                  disabled={remainingVotes > 0}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 disabled:opacity-45 text-slate-950 font-black text-sm shadow-lg active:scale-95 transition"
                >
                  {remainingVotes > 0 ? `กรุณาโหวตให้ครบอีก ${remainingVotes} โหวต` : '🗳️ หย่อนบัตรเลือกตั้งเลย!'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // PHASE 2: ELECTION RESULTS & ARREST REPORT!
  const winnerParty = getElectionParty(election.winnerPartyId);
  const totals = election.totals || {};
  const maxVotes = Math.max(1, ...Object.values(totals));

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-3">
      <div className="w-full max-w-md bg-[#FFFDF7] text-slate-900 rounded-3xl shadow-2xl border-4 border-amber-400 overflow-hidden max-h-[86dvh] flex flex-col">
        <div className="bg-gradient-to-r from-[#1D3557] to-[#2563EB] px-4 py-3.5 text-white text-center shrink-0">
          <div className="text-xs font-bold text-amber-300">📢 ประกาศผลเลือกตั้งอย่างเป็นทางการ!</div>
          {winnerParty && (
            <>
              <div className="text-4xl mt-1 animate-bounce">{winnerParty.emoji}</div>
              <h3 className="text-lg font-black mt-0.5">👑 {winnerParty.name} ชนะเลือกตั้ง!</h3>
              <p className="text-[11px] text-sky-100 mt-0.5">{winnerParty.policyDescription}</p>
            </>
          )}
        </div>

        <div className="p-3.5 overflow-y-auto overscroll-contain space-y-3 text-xs flex-1">
          {/* Vote Tally Bars */}
          <div className="space-y-1.5 bg-slate-50 rounded-2xl p-3 border border-slate-200">
            <div className="font-black text-slate-700 mb-1">📊 คะแนนรวม (ผู้เล่น + เสียงประชาชน 20 โหวต)</div>
            {candidates.map((p) => {
              const score = totals[p.id] || 0;
              const pct = Math.round((score / maxVotes) * 100);
              const isWin = p.id === election.winnerPartyId;
              return (
                <div key={p.id} className="space-y-0.5">
                  <div className="flex justify-between text-[11px] font-bold">
                    <span>
                      {p.emoji} {p.shortName} {isWin ? '👑' : ''}
                    </span>
                    <span className="font-black">{score} คะแนน</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, backgroundColor: p.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bribe & Arrest Outcomes */}
          <div className="space-y-1.5">
            <div className="font-black text-slate-800">🕵️ ผลตรวจสอบความโปร่งใส</div>
            {(election.outcomes || []).map((o) => (
              <div
                key={o.playerId}
                className={`rounded-2xl p-2.5 border-2 font-semibold text-[11px] ${
                  o.status === 'jailed_loser'
                    ? 'bg-rose-50 border-rose-400 text-rose-900'
                    : o.status === 'safe_winner' || o.status === 'clean_bonus'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                <span className="font-black">{o.playerName}:</span> {o.message}
              </div>
            ))}
          </div>
        </div>

        <div className="p-3 bg-white border-t border-slate-100 shrink-0">
          <button
            onClick={closeElectionResult}
            className="w-full py-3 rounded-2xl bg-slate-900 text-white font-black text-sm active:scale-95"
          >
            ลุยเล่นเกมต่อเลย! 🎲
          </button>
        </div>
      </div>
    </div>
  );
};
