import React, { useEffect } from 'react';
import { Trophy } from 'lucide-react';
import { Board2D } from './components/Board2D';
import { CareerWheelModal } from './components/CareerWheelModal';
import { GameHUD } from './components/GameHUD';
import { Lobby } from './components/Lobby';
import { useGameStore } from './store/gameStore';
import { fmtBaht } from './utils/format';

export const App: React.FC = () => {
  const screen = useGameStore((s) => s.screen);
  const playMode = useGameStore((s) => s.playMode);
  const myPlayerId = useGameStore((s) => s.myPlayerId);
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const phase = useGameStore((s) => s.phase);
  const pendingPurchase = useGameStore((s) => s.pendingPurchase);
  const pendingBuild = useGameStore((s) => s.pendingBuild);
  const activeCard = useGameStore((s) => s.activeCard);
  const cardDraw = useGameStore((s) => s.cardDraw);
  const election = useGameStore((s) => s.election);
  const kangGame = useGameStore((s) => s.kangGame);
  const hiloGame = useGameStore((s) => s.hiloGame);
  const endgameVote = useGameStore((s) => s.endgameVote);
  const getPlayerNetWorth = useGameStore((s) => s.getPlayerNetWorth);
  const winner = useGameStore((s) => s.winner);
  const leaveGame = useGameStore((s) => s.leaveGame);

  // Keep mobile screen awake while playing
  useEffect(() => {
    let wakeLock: { release: () => Promise<void> } | null = null;
    if (screen === 'playing' && 'wakeLock' in navigator) {
      (navigator as unknown as { wakeLock: { request: (t: string) => Promise<{ release: () => Promise<void> }> } })
        .wakeLock.request('screen')
        .then((wl) => {
          wakeLock = wl;
        })
        .catch(() => {});
    }
    return () => {
      wakeLock?.release().catch(() => {});
    };
  }, [screen]);

  // Smooth AI & Human Auto-Play Turn Controller
  useEffect(() => {
    if (screen !== 'playing' || election || kangGame || hiloGame || endgameVote) return;
    const player = players[currentPlayerIndex];
    if (!player || player.bankrupt) return;

    const shouldAutoAct =
      player.isAI ||
      (Boolean(player.autoPlay) && (playMode === 'local' || player.id === myPlayerId));

    if (!shouldAutoAct) return;

    const s = useGameStore.getState();

    if (phase === 'idle') {
      const t = setTimeout(() => {
        if (player.inJail && player.cash >= 15000) {
          s.payBail();
        }
        s.triggerDiceRoll(0.9 + Math.random() * 0.5);
      }, 750);
      return () => clearTimeout(t);
    }

    if (phase === 'action') {
      if (cardDraw && cardDraw.pickedIndex === null) {
        const t = setTimeout(() => s.pickCardChoice(Math.floor(Math.random() * 3)), 750);
        return () => clearTimeout(t);
      }

      if (activeCard || (cardDraw && cardDraw.pickedIndex !== null)) {
        const t = setTimeout(() => s.dismissCard(), 1100);
        return () => clearTimeout(t);
      }

      if (pendingPurchase) {
        const t = setTimeout(() => {
          if (player.cash >= pendingPurchase.price + 15000) {
            s.buyProperty(pendingPurchase.tileId);
          } else {
            s.skipPurchase();
          }
        }, 850);
        return () => clearTimeout(t);
      }

      if (pendingBuild) {
        const t = setTimeout(() => {
          if (player.cash >= pendingBuild.cost + 15000) {
            s.buildHouse(pendingBuild.tileId);
          } else {
            s.skipBuildPrompt();
          }
        }, 800);
        return () => clearTimeout(t);
      }

      if (player.cash < 0) {
        const t = setTimeout(() => {
          const latest = useGameStore.getState();
          const me = latest.players[latest.currentPlayerIndex];
          if (!me || me.cash >= 0) return;
          const availLoan = latest.getMaxLoanAmount(me.id) - me.loan;
          if (availLoan >= Math.abs(me.cash)) {
            latest.takeBankLoan(Math.ceil(Math.abs(me.cash) / 10000) * 10000);
          } else {
            latest.declareBankruptcy();
          }
        }, 800);
        return () => clearTimeout(t);
      }
    }
  }, [screen, election, kangGame, hiloGame, endgameVote, playMode, myPlayerId, currentPlayerIndex, phase, pendingPurchase, pendingBuild, activeCard, cardDraw, players]);

  if (screen === 'lobby') {
    return <Lobby />;
  }

  if (screen === 'career_wheel') {
    return <CareerWheelModal />;
  }

  return (
    <div className="w-screen h-dvh relative overflow-hidden bg-[#0F172A]">
      <Board2D />
      <GameHUD />

      {screen === 'gameover' && winner && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-gradient-to-b from-amber-100 to-white text-slate-900 rounded-3xl p-5 text-center shadow-2xl border-4 border-amber-400 space-y-3">
            <Trophy className="w-14 h-14 text-amber-500 mx-auto animate-bounce" />
            <h2 className="text-xl font-black text-amber-900">🎉 ซุปเปอร์เศรษฐีคนใหม่!</h2>
            <p className="text-lg font-black text-slate-900">👑 {winner.name}</p>
            <div className="bg-white/90 rounded-2xl p-3 border border-amber-200 space-y-1.5 text-left">
              <div className="text-[11px] font-black text-amber-800 text-center">🏆 อันดับทรัพย์สินรวม (Net Worth)</div>
              {[...players]
                .sort((a, b) => {
                  if (a.bankrupt && !b.bankrupt) return 1;
                  if (!a.bankrupt && b.bankrupt) return -1;
                  return getPlayerNetWorth(b.id) - getPlayerNetWorth(a.id);
                })
                .map((p, idx) => (
                  <div key={p.id} className="flex items-center justify-between text-xs font-bold">
                    <span>
                      {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`} {p.name}{' '}
                      {p.bankrupt && <span className="text-[10px] text-rose-500">(ล้มละลาย)</span>}
                    </span>
                    <span className="font-black text-emerald-700">
                      {p.bankrupt ? '0฿' : fmtBaht(getPlayerNetWorth(p.id))}
                    </span>
                  </div>
                ))}
            </div>
            <button
              onClick={leaveGame}
              className="w-full py-3 rounded-2xl bg-slate-900 text-white font-extrabold text-sm"
            >
              กลับหน้าหลักเพื่อเริ่มเกมใหม่
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
