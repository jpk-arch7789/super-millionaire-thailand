import React from 'react';
import { ReceiptText, TrendingDown, TrendingUp, X } from 'lucide-react';
import { useGameStore } from '../store/gameStore';

const fmt = (n: number) => `${n.toLocaleString('th-TH')}฿`;

export const LedgerModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const playMode = useGameStore((s) => s.playMode);
  const myPlayerId = useGameStore((s) => s.myPlayerId);
  const transactions = useGameStore((s) => s.transactions);

  if (!open) return null;

  const me =
    playMode === 'online'
      ? players.find((p) => p.id === myPlayerId) || players[currentPlayerIndex]
      : players[currentPlayerIndex];

  if (!me) return null;

  const myTx = transactions.filter((t) => t.playerId === me.id);
  const totalIn = myTx.filter((t) => t.amount > 0).reduce((acc, t) => acc + t.amount, 0);
  const totalOut = myTx.filter((t) => t.amount < 0).reduce((acc, t) => acc + Math.abs(t.amount), 0);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FFFDF7] text-slate-900 rounded-3xl shadow-2xl border-4 border-emerald-300 overflow-hidden max-h-[84dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-3.5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-2xl bg-white/20 flex items-center justify-center">
              <ReceiptText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-base leading-tight">สมุดบัญชีของ {me.name}</h3>
              <p className="text-[11px] text-emerald-100">ประวัติรายรับ-รายจ่ายทั้งหมดของคุณ</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full bg-white/15 hover:bg-white/25">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-2 p-3 bg-emerald-50/70 border-b border-emerald-100 shrink-0 text-center">
          <div className="bg-white rounded-2xl p-2 border border-emerald-200">
            <div className="text-[10px] text-slate-500 flex items-center justify-center gap-0.5">
              <TrendingUp className="w-3 h-3 text-emerald-600" /> รายรับรวม
            </div>
            <div className="font-extrabold text-xs text-emerald-700">+{fmt(totalIn)}</div>
          </div>
          <div className="bg-white rounded-2xl p-2 border border-rose-200">
            <div className="text-[10px] text-slate-500 flex items-center justify-center gap-0.5">
              <TrendingDown className="w-3 h-3 text-rose-600" /> รายจ่ายรวม
            </div>
            <div className="font-extrabold text-xs text-rose-600">-{fmt(totalOut)}</div>
          </div>
          <div className="bg-white rounded-2xl p-2 border border-amber-200">
            <div className="text-[10px] text-slate-500">คงเหลือ</div>
            <div className={`font-extrabold text-xs ${me.cash < 0 ? 'text-rose-600' : 'text-slate-900'}`}>
              {fmt(me.cash)}
            </div>
          </div>
        </div>

        {/* Transaction List */}
        <div className="p-3 overflow-y-auto overscroll-contain space-y-2 flex-1">
          {myTx.length === 0 ? (
            <p className="text-center text-xs text-slate-400 py-8">ยังไม่มีรายการเดินบัญชี</p>
          ) : (
            myTx.map((tx) => {
              const isGain = tx.amount > 0;
              return (
                <div
                  key={tx.id}
                  className="flex items-center justify-between gap-2.5 bg-white border border-slate-200 rounded-2xl px-3 py-2.5 shadow-sm"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0 ${
                        isGain ? 'bg-emerald-100' : 'bg-rose-100'
                      }`}
                    >
                      {tx.emoji}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-xs text-slate-900 truncate">{tx.description}</div>
                      <div className="text-[10px] text-slate-500">
                        รอบที่ {tx.round}
                        {tx.counterparty ? ` • ${isGain ? 'จาก' : 'ให้'} ${tx.counterparty}` : ''}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className={`font-black text-xs ${isGain ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {isGain ? '+' : ''}
                      {fmt(tx.amount)}
                    </div>
                    <div className="text-[9px] text-slate-400">เหลือ {fmt(tx.balanceAfter)}</div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
