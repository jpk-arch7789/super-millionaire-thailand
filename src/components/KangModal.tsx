import React, { useEffect, useMemo, useState } from 'react';
import { Clock, Flame, Layers, Send, Sparkles } from 'lucide-react';
import { calcHandPoints, pickBestDiscardRank, PlayingCard, Rank } from '../data/kangDeck';
import { useGameStore } from '../store/gameStore';
import { ChibiAvatar } from './ChibiAvatar';

const RANK_ORDER: Record<Rank, number> = {
  A: 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7,
  '8': 8, '9': 9, '10': 10, J: 11, Q: 12, K: 13,
};

function sortHand(hand: PlayingCard[]): PlayingCard[] {
  return [...hand].sort((a, b) => RANK_ORDER[a.rank] - RANK_ORDER[b.rank]);
}

const RealisticCard: React.FC<{
  card: PlayingCard;
  selected?: boolean;
  canFollowGlow?: boolean;
  isNew?: boolean;
  onClick?: () => void;
  small?: boolean;
  disabled?: boolean;
  rotateDeg?: number;
}> = ({ card, selected, canFollowGlow, isNew, onClick, small, disabled, rotateDeg = 0 }) => {
  const isCourt = card.rank === 'J' || card.rank === 'Q' || card.rank === 'K';

  return (
    <button
      type="button"
      disabled={!onClick || disabled}
      onClick={onClick}
      style={{ transform: selected ? 'translateY(-14px) scale(1.06)' : `rotate(${rotateDeg}deg)` }}
      className={`relative rounded-xl bg-gradient-to-b from-white via-[#FFFDF9] to-slate-100 border-2 shadow-[0_6px_14px_rgba(0,0,0,0.35)] flex flex-col justify-between transition-all duration-150 select-none shrink-0 ${
        small ? 'w-11 h-16 p-1' : 'w-[58px] h-[86px] sm:w-[66px] sm:h-[96px] p-1.5'
      } ${
        selected
          ? 'border-amber-400 ring-4 ring-amber-300/80 z-20'
          : canFollowGlow
            ? 'border-emerald-400 ring-2 ring-emerald-300'
            : 'border-slate-300'
      } ${onClick && !disabled ? 'cursor-pointer active:scale-95' : 'cursor-default'} ${
        card.isRed ? 'text-rose-600' : 'text-slate-900'
      }`}
    >
      {isNew && (
        <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-1.5 py-[1px] rounded-full bg-sky-500 text-white text-[8px] font-black shadow">
          ใหม่!
        </span>
      )}

      {/* Top-Left Corner */}
      <div className="flex flex-col items-center self-start leading-none">
        <span className={small ? 'text-[10px] font-black' : 'text-xs font-black'}>{card.rank}</span>
        <span className={small ? 'text-[9px]' : 'text-[11px]'}>{card.suit}</span>
      </div>

      {/* Center Pip / Court Emblem */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {isCourt ? (
          <div className="flex flex-col items-center leading-none">
            <span className={small ? 'text-xs' : 'text-base'}>👑</span>
            <span className={small ? 'text-sm font-black' : 'text-lg font-black'}>{card.suit}</span>
          </div>
        ) : (
          <span className={small ? 'text-xl' : 'text-3xl drop-shadow-sm'}>{card.suit}</span>
        )}
      </div>

      {/* Bottom-Right Mirrored Corner */}
      <div className="flex flex-col items-center self-end leading-none rotate-180">
        <span className={small ? 'text-[10px] font-black' : 'text-xs font-black'}>{card.rank}</span>
        <span className={small ? 'text-[9px]' : 'text-[11px]'}>{card.suit}</span>
      </div>
    </button>
  );
};

const MiniCardBackFan: React.FC<{ count: number }> = ({ count }) => {
  const show = Math.min(5, count);
  return (
    <div className="flex items-center justify-center -space-x-2.5 mt-0.5">
      {Array.from({ length: show }).map((_, i) => (
        <div
          key={i}
          style={{ transform: `rotate(${(i - (show - 1) / 2) * 8}deg)` }}
          className="w-4 h-6 rounded-[3px] bg-gradient-to-br from-blue-700 to-indigo-900 border border-amber-300/90 shadow-sm"
        />
      ))}
    </div>
  );
};

export const KangModal: React.FC = () => {
  const kangGame = useGameStore((s) => s.kangGame);
  const players = useGameStore((s) => s.players);
  const playMode = useGameStore((s) => s.playMode);
  const myPlayerId = useGameStore((s) => s.myPlayerId);
  const kangDrawCard = useGameStore((s) => s.kangDrawCard);
  const kangFollowDiscard = useGameStore((s) => s.kangFollowDiscard);
  const kangDiscardRank = useGameStore((s) => s.kangDiscardRank);
  const kangCallKang = useGameStore((s) => s.kangCallKang);
  const closeKangMinigame = useGameStore((s) => s.closeKangMinigame);

  const [turnSec, setTurnSec] = useState(14);
  const [selectedRank, setSelectedRank] = useState<Rank | null>(null);
  const [prevHandIds, setPrevHandIds] = useState<Set<string>>(new Set());

  const activePid = kangGame ? kangGame.playerIds[kangGame.currentTurnIdx] : null;
  const activePlayer = activePid ? players.find((p) => p.id === activePid) : null;
  const viewerPid = kangGame && playMode === 'online' ? myPlayerId : activePid;

  const isMyKangTurn = Boolean(
    kangGame &&
      kangGame.status === 'playing' &&
      activePlayer &&
      !activePlayer.isAI &&
      !activePlayer.autoPlay &&
      (playMode === 'local' || activePid === myPlayerId)
  );

  // Clear selected rank whenever phase/turn changes
  useEffect(() => {
    setSelectedRank(null);
  }, [kangGame?.currentTurnIdx, kangGame?.turnPhase, kangGame?.status]);

  // Track newly drawn card so we can badge it "ใหม่!"
  const rawViewerHand = viewerPid && kangGame ? kangGame.hands[viewerPid] || [] : [];
  useEffect(() => {
    if (kangGame?.turnPhase === 'choose') {
      setPrevHandIds(new Set(rawViewerHand.map((c) => c.id)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kangGame?.turnPhase, viewerPid]);

  const sortedHand = useMemo(() => sortHand(rawViewerHand), [rawViewerHand]);

  // Reset 14-second timer whenever Kang turn or phase changes
  useEffect(() => {
    if (!kangGame || kangGame.status !== 'playing') return;
    setTurnSec(14);
    const interval = window.setInterval(() => {
      setTurnSec((s) => {
        if (s <= 1) {
          window.clearInterval(interval);
          const st = useGameStore.getState();
          const kg = st.kangGame;
          if (!kg || kg.status !== 'playing') return 0;
          const pid = kg.playerIds[kg.currentTurnIdx];
          if (st.playMode === 'local' || pid === st.myPlayerId) {
            if (kg.turnPhase === 'choose') {
              st.kangDrawCard();
            } else {
              const h = kg.hands[pid] || [];
              if (h.length > 0) st.kangDiscardRank(pickBestDiscardRank(h));
            }
          }
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [kangGame?.currentTurnIdx, kangGame?.turnPhase, kangGame?.status]);

  // Smooth AI & Auto-Play controller inside Kang!
  useEffect(() => {
    if (!kangGame || kangGame.status !== 'playing' || !activePlayer) return;
    const shouldAuto =
      activePlayer.isAI ||
      (Boolean(activePlayer.autoPlay) && (playMode === 'local' || activePid === myPlayerId));
    if (!shouldAuto) return;

    const hand = kangGame.hands[activePlayer.id] || [];
    const pts = calcHandPoints(hand);
    const topCard = kangGame.discardPile[kangGame.discardPile.length - 1];

    const t = window.setTimeout(() => {
      const st = useGameStore.getState();
      if (!st.kangGame || st.kangGame.status !== 'playing') return;

      if (st.kangGame.turnPhase === 'choose') {
        if (pts <= 11 || hand.length <= 2) {
          st.kangCallKang();
        } else if (topCard && hand.some((c) => c.rank === topCard.rank)) {
          st.kangFollowDiscard();
        } else {
          st.kangDrawCard();
        }
      } else if (hand.length > 0) {
        st.kangDiscardRank(pickBestDiscardRank(hand));
      }
    }, 800);

    return () => window.clearTimeout(t);
  }, [kangGame, activePlayer, activePid, playMode, myPlayerId]);

  if (!kangGame) return null;

  const recentDiscards = kangGame.discardPile.slice(-3);
  const topDiscard = kangGame.discardPile[kangGame.discardPile.length - 1];
  const viewerPoints = calcHandPoints(sortedHand);

  const followMatches = topDiscard ? sortedHand.filter((c) => c.rank === topDiscard.rank) : [];
  const canFollow = Boolean(isMyKangTurn && kangGame.turnPhase === 'choose' && followMatches.length > 0);

  const selectedCards = selectedRank ? sortedHand.filter((c) => c.rank === selectedRank) : [];
  const selectedDropPts = calcHandPoints(selectedCards);

  const handleCardTap = (card: PlayingCard) => {
    if (!isMyKangTurn || kangGame.turnPhase !== 'discard') return;
    // Tap once to select (lifts all matching rank cards together!), tap again to immediately discard!
    if (selectedRank === card.rank) {
      kangDiscardRank(card.rank);
      setSelectedRank(null);
    } else {
      setSelectedRank(card.rank);
    }
  };

  // SHOWDOWN VIEW
  if (kangGame.status === 'showdown') {
    return (
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-3">
        <div className="w-full max-w-md bg-[#0C3B2A] text-white rounded-3xl shadow-2xl border-4 border-amber-400 overflow-hidden max-h-[88dvh] flex flex-col">
          <div className="bg-gradient-to-r from-amber-500 via-yellow-400 to-orange-500 px-4 py-3 text-slate-950 text-center shrink-0">
            <div className="text-xs font-black uppercase tracking-wider">🃏 เปิดไพ่แคง 52 ใบ!</div>
            <h3 className="text-lg font-black mt-0.5">{kangGame.lastActionText}</h3>
          </div>

          <div className="p-3.5 overflow-y-auto overscroll-contain space-y-2.5 flex-1">
            {kangGame.playerIds.map((pid) => {
              const p = players.find((x) => x.id === pid);
              const hand = sortHand(kangGame.hands[pid] || []);
              const pts = calcHandPoints(hand);
              const isWinner = pid === kangGame.winnerId;
              const isBusted = kangGame.kangBusted && pid === kangGame.callerId;

              return (
                <div
                  key={pid}
                  className={`rounded-2xl p-2.5 border-2 ${
                    isWinner
                      ? 'bg-amber-400/20 border-amber-400'
                      : isBusted
                        ? 'bg-rose-500/20 border-rose-400'
                        : 'bg-black/25 border-white/15'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-1.5 font-black text-xs">
                      {p && <ChibiAvatar token={p.token} color={p.color} size={26} />}
                      <span>{p?.name}</span>
                      {isWinner && <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[10px]">👑 ชนะ!</span>}
                      {isBusted && <span className="px-1.5 py-0.5 rounded bg-rose-500 text-white text-[10px]">💥 แคงแตก!</span>}
                    </div>
                    <span className="font-black text-sm text-amber-300">{pts} แต้ม</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {hand.length === 0 ? (
                      <span className="text-xs text-emerald-300 font-bold">✨ หมดมือ! (0 แต้ม)</span>
                    ) : (
                      hand.map((c) => <RealisticCard key={c.id} card={c} small />)
                    )}
                  </div>
                </div>
              );
            })}

            <div className="bg-black/40 rounded-2xl p-3 space-y-1 text-xs border border-white/15">
              {kangGame.payoutSummary.map((line, i) => (
                <div key={i} className={i === 0 ? 'font-black text-amber-300' : 'text-emerald-100 font-semibold'}>
                  {line}
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 bg-black/35 border-t border-white/10 shrink-0">
            <button
              onClick={closeKangMinigame}
              className="w-full py-3 rounded-2xl bg-amber-400 text-slate-950 font-black text-sm shadow-lg active:scale-95"
            >
              กลับไปเดินกระดานต่อ! 🎲
            </button>
          </div>
        </div>
      </div>
    );
  }

  // REALISTIC OVAL FELT THAI KANG TABLE VIEW
  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-2">
      <div className="w-full max-w-md bg-[#0B3B2B] text-white rounded-[30px] shadow-2xl border-[5px] border-[#8B5A2B] overflow-hidden max-h-[92dvh] flex flex-col">
        {/* Wood-Trimmed Table Header */}
        <div className="bg-gradient-to-r from-[#5C3A21] via-[#784B2A] to-[#5C3A21] px-4 py-2 flex items-center justify-between border-b-2 border-amber-400/50 shrink-0">
          <div>
            <div className="font-black text-sm text-amber-300">🃏 โต๊ะไพ่แคง 52 ใบ</div>
            <div className="text-[10px] text-amber-100/90">ชนะรับคนละ 10,000฿ • แคงแตกจ่าย 20,000฿</div>
          </div>
          <div className="px-2.5 py-1 rounded-full bg-black/45 border border-amber-300/60 font-black text-xs text-amber-200 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> {turnSec}s
          </div>
        </div>

        {/* Opponents Sitting Around the Table with Mini Fanned Card Backs */}
        <div className="px-3 pt-2.5 flex justify-center gap-2 overflow-x-auto no-scrollbar shrink-0">
          {kangGame.playerIds.map((pid, idx) => {
            const p = players.find((x) => x.id === pid);
            const active = idx === kangGame.currentTurnIdx;
            const cnt = (kangGame.hands[pid] || []).length;
            return (
              <div
                key={pid}
                className={`px-2.5 py-1.5 rounded-2xl border-2 flex flex-col items-center shrink-0 min-w-[74px] transition ${
                  active
                    ? 'bg-amber-400 text-slate-950 border-white shadow-lg scale-105'
                    : 'bg-black/30 border-white/15 text-white'
                }`}
              >
                <div className="flex items-center gap-1">
                  {p && <ChibiAvatar token={p.token} color={p.color} size={22} />}
                  <span className="text-[10px] font-black truncate max-w-[50px]">{p?.name}</span>
                </div>
                <MiniCardBackFan count={cnt} />
                <div className={`text-[9px] font-black mt-0.5 ${cnt <= 2 ? 'text-rose-400 animate-pulse' : 'opacity-80'}`}>
                  เหลือ {cnt} ใบ
                </div>
              </div>
            );
          })}
        </div>

        {/* Center Oval Felt Arena: Deck Stack + Stacked Discard Pile */}
        <div className="mx-3 my-2.5 rounded-[40px] bg-[radial-gradient(circle_at_center,#167956_0%,#0E533B_75%,#093827_100%)] border-4 border-amber-400/35 shadow-inner p-3.5 flex flex-col items-center gap-3 flex-1 justify-center">
          <div className="px-3 py-1 rounded-full bg-black/35 text-[11px] font-bold text-amber-100 text-center max-w-full truncate">
            {kangGame.lastActionText}
          </div>

          <div className="flex items-center justify-center gap-7 my-1">
            {/* Realistic Stacked Blue-Gold Draw Deck */}
            <button
              type="button"
              disabled={!isMyKangTurn || kangGame.turnPhase !== 'choose'}
              onClick={kangDrawCard}
              className={`relative w-[62px] h-[90px] rounded-xl bg-gradient-to-br from-blue-700 via-indigo-800 to-slate-900 border-2 border-amber-300 shadow-[4px_4px_0_#1E293B,0_10px_20px_rgba(0,0,0,0.45)] flex flex-col items-center justify-center gap-1 transition ${
                isMyKangTurn && kangGame.turnPhase === 'choose'
                  ? 'ring-4 ring-amber-300 hover:scale-105 active:scale-95 cursor-pointer animate-pulse'
                  : 'opacity-85 cursor-default'
              }`}
            >
              <Layers className="w-5 h-5 text-amber-300" />
              <span className="text-[10px] font-black text-white">แตะจั่ว</span>
              <span className="text-[9px] bg-black/45 px-1.5 rounded-full text-amber-200 font-bold">
                {kangGame.deck.length} ใบ
              </span>
            </button>

            {/* Stacked Realistic Discard Pile */}
            <div className="relative w-[66px] h-[96px] flex items-center justify-center">
              {recentDiscards.map((c, idx) => (
                <div
                  key={c.id}
                  className="absolute inset-0 flex items-center justify-center"
                  style={{ zIndex: idx + 1 }}
                >
                  <RealisticCard card={c} rotateDeg={(idx - recentDiscards.length + 1) * 7} />
                </div>
              ))}
              <span className="absolute -bottom-5 text-[10px] font-bold text-emerald-200 whitespace-nowrap">
                กองทิ้ง {topDiscard ? `(${topDiscard.rank})` : ''}
              </span>
            </div>
          </div>

          {/* Step-by-Step Crystal Clear Action Bar */}
          <div className="w-full pt-3 flex flex-wrap items-center justify-center gap-2">
            {isMyKangTurn && kangGame.turnPhase === 'choose' && (
              <>
                <button
                  onClick={kangDrawCard}
                  className="flex-1 min-w-[92px] py-2.5 rounded-2xl bg-sky-500 border-2 border-white text-white font-black text-xs shadow-lg active:scale-95"
                >
                  🃏 จั่วไพ่ 1 ใบ
                </button>
                {canFollow && topDiscard && (
                  <button
                    onClick={kangFollowDiscard}
                    className="flex-1 min-w-[100px] py-2.5 rounded-2xl bg-emerald-400 border-2 border-white text-slate-950 font-black text-xs shadow-lg active:scale-95 flex items-center justify-center gap-1 animate-bounce"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> ตาม! ทิ้ง {topDiscard.rank} (×{followMatches.length})
                  </button>
                )}
                <button
                  onClick={kangCallKang}
                  className={`flex-1 min-w-[92px] py-2.5 rounded-2xl border-2 border-white text-white font-black text-xs shadow-lg active:scale-95 flex items-center justify-center gap-1 ${
                    viewerPoints <= 12
                      ? 'bg-gradient-to-r from-rose-500 to-amber-500 ring-2 ring-amber-300'
                      : 'bg-rose-600/90'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5" /> แคง! ({viewerPoints} แต้ม)
                </button>
              </>
            )}

            {isMyKangTurn && kangGame.turnPhase === 'discard' && (
              selectedRank ? (
                <button
                  onClick={() => {
                    kangDiscardRank(selectedRank);
                    setSelectedRank(null);
                  }}
                  className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 border-2 border-white text-slate-950 font-black text-xs shadow-lg active:scale-95 flex items-center justify-center gap-1.5"
                >
                  <Send className="w-4 h-4" />
                  ยืนยันทิ้ง {selectedRank} ({selectedCards.length} ใบ • ลด {selectedDropPts} แต้ม!)
                </button>
              ) : (
                <div className="w-full py-2 rounded-xl bg-amber-400/20 border border-amber-300 text-amber-200 text-xs font-black text-center">
                  👆 แตะเลือกไพ่แต้มสูงด้านล่างเพื่อทิ้ง (เลขซ้ำจะถูกเลือกพร้อมกันอัตโนมัติ!)
                </div>
              )
            )}

            {!isMyKangTurn && (
              <div className="w-full py-2 rounded-xl bg-black/35 text-emerald-200 text-xs font-bold text-center">
                ⏳ รอตาของ {activePlayer?.name}...
              </div>
            )}
          </div>
        </div>

        {/* Auto-Sorted Interactive Player Hand */}
        <div className="bg-black/40 border-t border-white/15 px-3 pt-2.5 pb-3.5 shrink-0">
          <div className="flex items-center justify-between text-xs mb-2.5">
            <span className="font-bold text-emerald-200">
              ไพ่ของคุณ (เรียงแต้มแล้ว)
            </span>
            <div className="flex items-center gap-1.5">
              {viewerPoints <= 12 && isMyKangTurn && kangGame.turnPhase === 'choose' && (
                <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black animate-pulse">
                  🔥 แต้มน้อย น่าแคง!
                </span>
              )}
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black text-xs">
                รวม {viewerPoints} แต้ม
              </span>
            </div>
          </div>

          <div className="flex items-end justify-center gap-1.5 overflow-x-auto no-scrollbar pt-3 pb-1">
            {sortedHand.map((card) => {
              const isSelected = selectedRank === card.rank;
              const isFollowCard = canFollow && topDiscard?.rank === card.rank;
              const isNew = kangGame.turnPhase === 'discard' && !prevHandIds.has(card.id);

              return (
                <RealisticCard
                  key={card.id}
                  card={card}
                  selected={isSelected}
                  canFollowGlow={isFollowCard}
                  isNew={isNew}
                  disabled={!isMyKangTurn || kangGame.turnPhase !== 'discard'}
                  onClick={
                    isMyKangTurn && kangGame.turnPhase === 'discard'
                      ? () => handleCardTap(card)
                      : undefined
                  }
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
