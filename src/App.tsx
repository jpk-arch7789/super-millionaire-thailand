import React, { useEffect } from 'react';
import { Trophy } from 'lucide-react';
import { BOARD_TILES } from './data/boardData';
import { GameHUD } from './components/GameHUD';
import { Lobby } from './components/Lobby';
import { GameScene3D } from './components/three/GameScene3D';
import { useGameStore } from './store/gameStore';

export const App: React.FC = () => {
  const screen = useGameStore((s) => s.screen);
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const phase = useGameStore((s) => s.phase);
  const pendingPurchase = useGameStore((s) => s.pendingPurchase);
  const activeCard = useGameStore((s) => s.activeCard);
  const cardDraw = useGameStore((s) => s.cardDraw);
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

  // Smooth AI Opponent Turn Controller
  useEffect(() => {
    if (screen !== 'playing') return;
    const player = players[currentPlayerIndex];
    if (!player || !player.isAI || player.bankrupt) return;

    const s = useGameStore.getState();

    if (phase === 'idle') {
      const t = setTimeout(() => {
        if (player.inJail && player.cash >= 15000) {
          s.payBail();
        }
        s.triggerDiceRoll(0.9 + Math.random() * 0.5);
      }, 850);
      return () => clearTimeout(t);
    }

    if (phase === 'action') {
      if (cardDraw && cardDraw.pickedIndex === null) {
        const t = setTimeout(() => s.pickCardChoice(Math.floor(Math.random() * 3)), 850);
        return () => clearTimeout(t);
      }

      if (activeCard || (cardDraw && cardDraw.pickedIndex !== null)) {
        const t = setTimeout(() => s.dismissCard(), 1200);
        return () => clearTimeout(t);
      }

      if (pendingPurchase) {
        const t = setTimeout(() => {
          if (player.cash >= pendingPurchase.price + 15000) {
            s.buyProperty(pendingPurchase.tileId);
          } else {
            s.skipPurchase();
          }
        }, 900);
        return () => clearTimeout(t);
      }

      // AI handles negative cash or builds a house if rich
      const t = setTimeout(() => {
        const latest = useGameStore.getState();
        const me = latest.players[latest.currentPlayerIndex];
        if (!me) return;

        if (me.cash < 0) {
          const availLoan = latest.getMaxLoanAmount(me.id) - me.loan;
          if (availLoan >= Math.abs(me.cash)) {
            latest.takeBankLoan(Math.ceil(Math.abs(me.cash) / 10000) * 10000);
          } else {
            latest.declareBankruptcy();
            return;
          }
        } else if (me.cash > 60000) {
          // Try building a house on any monopoly tile
          for (const tile of BOARD_TILES) {
            const prop = latest.properties[tile.id];
            if (
              tile.type === 'property' &&
              tile.colorGroup &&
              prop?.ownerId === me.id &&
              !prop.mortgaged &&
              prop.houses < Math.min(5, me.lapsCompleted ?? 0) &&
              (latest.rules.allowBuildWithoutMonopoly || latest.ownsFullGroup(me.id, tile.colorGroup))
            ) {
              latest.buildHouse(tile.id);
              break;
            }
          }
        }
        latest.endTurn();
      }, 950);
      return () => clearTimeout(t);
    }
  }, [screen, currentPlayerIndex, phase, pendingPurchase, activeCard, cardDraw, players]);

  if (screen === 'lobby') {
    return <Lobby />;
  }

  return (
    <div className="w-screen h-dvh relative overflow-hidden bg-[#0F172A]">
      <GameScene3D />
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
