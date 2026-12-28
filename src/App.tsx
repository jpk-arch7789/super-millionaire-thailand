import React, { useEffect } from 'react';
import { Trophy } from 'lucide-react';
import { Board2D } from './components/Board2D';
import { CareerWheelModal } from './components/CareerWheelModal';
import { GameHUD } from './components/GameHUD';
import { Lobby } from './components/Lobby';
import { useGameStore } from './store/gameStore';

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
    if (screen !== 'playing' || election || kangGame) return;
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
  }, [screen, election, kangGame, playMode, myPlayerId, currentPlayerIndex, phase, pendingPurchase, pendingBuild, activeCard, cardDraw, players]);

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
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-gradient-to-b from-amber-100 to-white text-slate-900 rounded-3xl p-6 text-center shadow-2xl border-4 border-amber-400 space-y-4">
            <Trophy className="w-16 h-16 text-amber-500 mx-auto animate-bounce" />
            <h2 className="text-2xl font-black text-amber-900">🎉 ซุปเปอร์เศรษฐีคนใหม่!</h2>
            <p className="text-lg font-extrabold">{winner.name}</p>
            <p className="text-sm text-slate-600">
              เงินสดคงเหลือ {winner.cash.toLocaleString('th-TH')}฿
            </p>
            <button
              onClick={leaveGame}
              className="w-full py-3.5 rounded-2xl bg-slate-900 text-white font-extrabold text-sm"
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
