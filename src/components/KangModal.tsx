import React, { useEffect, useState } from 'react';
import { Clock, Flame, Layers, Sparkles } from 'lucide-react';
import { calcHandPoints, pickBestDiscardRank, PlayingCard } from '../data/kangDeck';
import { useGameStore } from '../store/gameStore';
import { ChibiAvatar } from './ChibiAvatar';

const CardView: React.FC<{
  card: PlayingCard;
  onClick?: () => void;
  highlighted?: boolean;
  small?: boolean;
  disabled?: boolean;
}> = ({ card, onClick, highlighted, small, disabled }) => (
  <button
    type="button"
    disabled={!onClick || disabled}
    onClick={onClick}
    className={`relative rounded-xl bg-white border-2 shadow-md flex flex-col items-center justify-between transition select-none ${
      small ? 'w-11 h-16 p-1' : 'w-14 h-20 sm:w-16 sm:h-24 p-1.5'
    } ${
      highlighted
        ? 'border-amber-400 -translate-y-2 ring-2 ring-amber-300 shadow-lg'
        : 'border-slate-300'
    } ${onClick && !disabled ? 'hover:-translate-y-2 active:scale-95 cursor-pointer' : 'cursor-default'} ${
      card.isRed ? 'text-rose-600' : 'text-slate-900'
    }`}
  >
    <div className="w-full text-left font-black leading-none text-xs">
      {card.rank}
    </div>
    <div className={small ? 'text-lg leading-none' : 'text-2xl leading-none'}>
      {card.suit}
    </div>
    <div className="w-full text-right font-black leading-none text-[10px] opacity-75">
      {card.points}แต้ม
    </div>
  </button>
);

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

  const [turnSec, setTurnSec] = useState(12);

  const activePid = kangGame ? kangGame.playerIds[kangGame.currentTurnIdx] : null;
  const activePlayer = activePid ? players.find((p) => p.id === activePid) : null;

  // Which hand to display at the bottom of THIS device
  const viewerPid =
    kangGame && playMode === 'online'
      ? myPlayerId
      : activePid;

  const isMyKangTurn = Boolean(
    kangGame &&
      kangGame.status === 'playing' &&
      activePlayer &&
      !activePlayer.isAI &&
      !activePlayer.autoPlay &&
      (playMode === 'local' || activePid === myPlayerId)
  );

  // Reset 12-second timer whenever Kang turn or phase changes
  useEffect(() => {
    if (!kangGame || kangGame.status !== 'playing') return;
    setTurnSec(12);
    const interval = window.setInterval(() => {
      setTurnSec((s) => {
        if (s <= 1) {
          window.clearInterval(interval);
          // Auto-play move on timeout so online room never stalls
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
      } else {
        if (hand.length > 0) {
          st.kangDiscardRank(pickBestDiscardRank(hand));
        }
      }
    }, 750);

    return () => window.clearTimeout(t);
  }, [kangGame, activePlayer, activePid, playMode, myPlayerId]);

  if (!kangGame) return null;

  const topDiscard = kangGame.discardPile[kangGame.discardPile.length - 1];
  const viewerHand = viewerPid ? kangGame.hands[viewerPid] || [] : [];
  const viewerPoints = calcHandPoints(viewerHand);
  const canFollow = Boolean(
    isMyKangTurn &&
      kangGame.turnPhase === 'choose' &&
      topDiscard &&
      viewerHand.some((c) => c.rank === topDiscard.rank)
  );

  // SHOWDOWN RESULT VIEW
  if (kangGame.status === 'showdown') {
    return (
      <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-3">
        <div className="w-full max-w-md bg-[#0F3D2E] text-white rounded-3xl shadow-2xl border-4 border-amber-400 overflow-hidden max-h-[88dvh] flex flex-col">
          <div className="bg-gradient-to-r from-amber-500 via-yellow-400 to-orange-500 px-4 py-3 text-slate-950 text-center shrink-0">
            <div className="text-xs font-black uppercase tracking-wider">🃏 เปิดไพ่แคง 1 สำรับ!</div>
            <h3 className="text-lg font-black mt-0.5">{kangGame.lastActionText}</h3>
          </div>

          <div className="p-3.5 overflow-y-auto overscroll-contain space-y-2.5 flex-1">
            {/* Everyone's Revealed Hands */}
            {kangGame.playerIds.map((pid) => {
              const p = players.find((x) => x.id === pid);
              const hand = kangGame.hands[pid] || [];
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
                      {p && <ChibiAvatar token={p.token} color={p.color} size={24} />}
                      <span>{p?.name}</span>
                      {isWinner && <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[10px]">👑 ชนะ!</span>}
                      {isBusted && <span className="px-1.5 py-0.5 rounded bg-rose-500 text-white text-[10px]">💥 แคงแตก!</span>}
                    </div>
                    <span className="font-black text-sm text-amber-300">{pts} แต้ม</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {hand.length === 0 ? (
                      <span className="text-xs text-emerald-300 font-bold">✨ หมดมือ! (0 แต้ม)</span>
                    ) : (
                      hand.map((c) => <CardView key={c.id} card={c} small />)
                    )}
                  </div>
                </div>
              );
            })}

            {/* Payout Summary */}
            <div className="bg-black/35 rounded-2xl p-3 space-y-1 text-xs border border-white/15">
              {kangGame.payoutSummary.map((line, i) => (
                <div key={i} className={i === 0 ? 'font-black text-amber-300' : 'text-emerald-100 font-semibold'}>
                  {line}
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 bg-black/30 border-t border-white/10 shrink-0">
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

  // PLAYING TABLE VIEW
  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-2.5">
      <div className="w-full max-w-md bg-gradient-to-b from-[#115E43] via-[#0F4C36] to-[#093224] text-white rounded-3xl shadow-2xl border-4 border-amber-400 overflow-hidden max-h-[90dvh] flex flex-col">
        {/* Header */}
        <div className="bg-black/30 px-4 py-2.5 flex items-center justify-between border-b border-white/15 shrink-0">
          <div>
            <div className="font-black text-sm text-amber-300 flex items-center gap-1.5">
              🃏 วงไพ่แคง 1 สำรับ (52 ใบ)
            </div>
            <div className="text-[10px] text-emerald-200">ผู้ชนะเก็บเพื่อนคนละ 10,000฿ (แคงแตกจ่าย 20,000฿!)</div>
          </div>
          <div className="px-2.5 py-1 rounded-full bg-black/40 border border-amber-300/50 font-black text-xs text-amber-200 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> {turnSec}s
          </div>
        </div>

        {/* Opponents Strip */}
        <div className="px-3 pt-2.5 flex gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          {kangGame.playerIds.map((pid, idx) => {
            const p = players.find((x) => x.id === pid);
            const active = idx === kangGame.currentTurnIdx;
            const cnt = (kangGame.hands[pid] || []).length;
            return (
              <div
                key={pid}
                className={`px-2.5 py-1.5 rounded-2xl border flex items-center gap-1.5 shrink-0 transition ${
                  active ? 'bg-amber-400 text-slate-950 border-white shadow-lg scale-105' : 'bg-black/30 border-white/15'
                }`}
              >
                {p && <ChibiAvatar token={p.token} color={p.color} size={24} />}
                <div className="text-left leading-tight">
                  <div className="text-[10px] font-black truncate max-w-[64px]">{p?.name}</div>
                  <div className="text-[9px] font-bold opacity-85">🃏 {cnt} ใบ</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Center Felt Table: 52-Card Deck + Top Discard Pile */}
        <div className="p-4 flex flex-col items-center justify-center gap-3 flex-1">
          <div className="px-3 py-1 rounded-full bg-black/35 text-[11px] font-bold text-amber-100 text-center">
            {kangGame.lastActionText}
          </div>

          <div className="flex items-center justify-center gap-6 my-1">
            {/* Draw Deck Pile */}
            <button
              type="button"
              disabled={!isMyKangTurn || kangGame.turnPhase !== 'choose'}
              onClick={kangDrawCard}
              className={`w-16 h-24 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-800 border-2 border-white shadow-xl flex flex-col items-center justify-center gap-1 transition ${
                isMyKangTurn && kangGame.turnPhase === 'choose'
                  ? 'ring-4 ring-amber-300 hover:scale-105 active:scale-95 cursor-pointer'
                  : 'opacity-80 cursor-default'
              }`}
            >
              <Layers className="w-5 h-5 text-amber-300" />
              <span className="text-[10px] font-black text-white">จั่วไพ่</span>
              <span className="text-[9px] bg-black/30 px-1.5 rounded-full text-amber-200 font-bold">
                เหลือ {kangGame.deck.length}
              </span>
            </button>

            {/* Top Discard Card */}
            <div className="flex flex-col items-center gap-1">
              {topDiscard ? (
                <CardView card={topDiscard} />
              ) : (
                <div className="w-16 h-24 rounded-xl border-2 border-dashed border-white/30" />
              )}
              <span className="text-[10px] font-bold text-emerald-200">กองทิ้ง</span>
            </div>
          </div>

          {/* Primary Action Buttons for Current Turn */}
          <div className="w-full flex flex-wrap items-center justify-center gap-2">
            {isMyKangTurn && kangGame.turnPhase === 'choose' && (
              <>
                <button
                  onClick={kangDrawCard}
                  className="flex-1 min-w-[96px] py-2.5 rounded-2xl bg-sky-500 text-white font-black text-xs shadow-lg active:scale-95"
                >
                  🃏 จั่วไพ่ 1 ใบ
                </button>
                {canFollow && topDiscard && (
                  <button
                    onClick={kangFollowDiscard}
                    className="flex-1 min-w-[96px] py-2.5 rounded-2xl bg-emerald-400 text-slate-950 font-black text-xs shadow-lg active:scale-95 flex items-center justify-center gap-1"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> ตาม! (ทิ้ง {topDiscard.rank})
                  </button>
                )}
                <button
                  onClick={kangCallKang}
                  className="flex-1 min-w-[96px] py-2.5 rounded-2xl bg-gradient-to-r from-rose-500 to-amber-500 text-white font-black text-xs shadow-lg active:scale-95 flex items-center justify-center gap-1"
                >
                  <Flame className="w-3.5 h-3.5" /> แคง! ({viewerPoints} แต้ม)
                </button>
              </>
            )}

            {isMyKangTurn && kangGame.turnPhase === 'discard' && (
              <div className="w-full py-2 rounded-xl bg-amber-400/20 border border-amber-300 text-amber-200 text-xs font-black text-center animate-pulse">
                👆 แตะไพ่ในมือด้านล่างเพื่อทิ้ง (ถ้ามีเลขซ้ำจะทิ้งพร้อมกันหมด!)
              </div>
            )}

            {!isMyKangTurn && (
              <div className="w-full py-2 rounded-xl bg-black/30 text-emerald-200 text-xs font-bold text-center">
                ⏳ รอ {activePlayer?.name} เล่นไพ่...
              </div>
            )}
          </div>
        </div>

        {/* Player's Hand Area */}
        <div className="bg-black/35 border-t border-white/15 p-3 shrink-0">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-bold text-emerald-200">
              ไพ่ในมือ ({players.find((p) => p.id === viewerPid)?.name})
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black text-xs">
              รวม {viewerPoints} แต้ม
            </span>
          </div>
          <div className="flex items-center justify-center flex-wrap gap-1.5">
            {viewerHand.map((card) => (
              <CardView
                key={card.id}
                card={card}
                highlighted={isMyKangTurn && kangGame.turnPhase === 'discard'}
                disabled={!isMyKangTurn || kangGame.turnPhase !== 'discard'}
                onClick={
                  isMyKangTurn && kangGame.turnPhase === 'discard'
                    ? () => kangDiscardRank(card.rank)
                    : undefined
                }
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
