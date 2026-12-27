import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { CashTransferEvent } from '../types/game';

interface ActiveFlyItem {
  id: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  amount: number;
  label?: string;
}

function getTargetCenter(targetId: string): { x: number; y: number } {
  const el = document.getElementById(`cash-target-${targetId}`);
  if (el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
}

export const CashTransferOverlay: React.FC = () => {
  const cashTransfers = useGameStore((s) => s.cashTransfers);
  const [flying, setFlying] = useState<ActiveFlyItem[]>([]);

  useEffect(() => {
    if (cashTransfers.length === 0) {
      setFlying([]);
      return;
    }

    const mapped: ActiveFlyItem[] = cashTransfers.map((tr: CashTransferEvent) => {
      const start = getTargetCenter(tr.fromId);
      const end = getTargetCenter(tr.toId);
      return {
        id: tr.id,
        startX: start.x,
        startY: start.y,
        endX: end.x,
        endY: end.y,
        amount: tr.amount,
        label: tr.label,
      };
    });
    setFlying(mapped);
  }, [cashTransfers]);

  if (flying.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {flying.map((item) => {
        const dx = item.endX - item.startX;
        const dy = item.endY - item.startY;
        return (
          <React.Fragment key={item.id}>
            {[0, 1, 2].map((idx) => (
              <div
                key={`${item.id}-${idx}`}
                style={
                  {
                    left: item.startX,
                    top: item.startY,
                    '--tx': `${dx}px`,
                    '--ty': `${dy}px`,
                    animationDelay: `${idx * 90}ms`,
                  } as React.CSSProperties
                }
                className="animate-cash-fly fixed -translate-x-1/2 -translate-y-1/2 flex items-center gap-1"
              >
                <span className="text-2xl drop-shadow-lg">{idx === 1 ? '🪙' : '💵'}</span>
                {idx === 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black text-[11px] shadow-lg border border-white whitespace-nowrap">
                    {item.amount.toLocaleString('th-TH')}฿
                  </span>
                )}
              </div>
            ))}
          </React.Fragment>
        );
      })}
    </div>
  );
};
