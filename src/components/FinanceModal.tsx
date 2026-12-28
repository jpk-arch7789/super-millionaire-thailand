import React, { useState } from 'react';
import { Landmark, Store, TrendingUp, X } from 'lucide-react';
import { BANKS, BUSINESSES, STOCKS } from '../data/financeData';
import { useGameStore } from '../store/gameStore';

const fmt = (n: number) => `${n.toLocaleString('th-TH')}฿`;

const MiniSparkline: React.FC<{ data: number[]; up: boolean }> = ({ data, up }) => {
  if (data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = Math.max(1, max - min);
  const w = 68;
  const h = 24;
  const points = data
    .map((val, idx) => {
      const x = (idx / (data.length - 1)) * w;
      const y = h - ((val - min) / range) * (h - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg width={w} height={h} className="overflow-visible shrink-0">
      <polyline
        fill="none"
        stroke={up ? '#10B981' : '#EF4444'}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
};

export const FinanceModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const playMode = useGameStore((s) => s.playMode);
  const myPlayerId = useGameStore((s) => s.myPlayerId);
  const banksState = useGameStore((s) => s.banksState);
  const stocksState = useGameStore((s) => s.stocksState);
  const marketHeadline = useGameStore((s) => s.marketHeadline);

  const getPlayerNetWorth = useGameStore((s) => s.getPlayerNetWorth);
  const getMaxLoanAmount = useGameStore((s) => s.getMaxLoanAmount);
  const depositToBank = useGameStore((s) => s.depositToBank);
  const withdrawFromBank = useGameStore((s) => s.withdrawFromBank);
  const takeBankLoan = useGameStore((s) => s.takeBankLoan);
  const repayBankLoan = useGameStore((s) => s.repayBankLoan);
  const buyStock = useGameStore((s) => s.buyStock);
  const sellStock = useGameStore((s) => s.sellStock);
  const buyBusiness = useGameStore((s) => s.buyBusiness);
  const declareBankruptcy = useGameStore((s) => s.declareBankruptcy);

  const [tab, setTab] = useState<'banks' | 'stocks' | 'business'>('banks');

  if (!open) return null;

  const activePlayer = players[currentPlayerIndex];
  const player = playMode === 'online' ? players.find((p) => p.id === myPlayerId) || activePlayer : activePlayer;
  if (!player) return null;

  const canAct = Boolean(!player.isAI && (playMode === 'local' || activePlayer?.id === myPlayerId));
  const netWorth = getPlayerNetWorth(player.id);
  const maxLoan = getMaxLoanAmount(player.id);
  const remainingCredit = Math.max(0, maxLoan - player.loan);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FFFDF7] text-slate-900 rounded-3xl shadow-2xl border-4 border-amber-300 overflow-hidden max-h-[86dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#1D3557] via-[#2563EB] to-[#0EA5E9] px-4 py-3 text-white flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-black text-base flex items-center gap-1.5">
              <Landmark className="w-5 h-5 text-amber-300" /> ศูนย์การเงิน &amp; ลงทุน
            </h3>
            <p className="text-[11px] text-sky-100">
              เงินสด <b>{fmt(player.cash)}</b> • ทรัพย์สินรวม <b>{fmt(netWorth)}</b>
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full bg-white/15 hover:bg-white/25">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3 Cute Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-2 bg-amber-50 border-b border-amber-200 shrink-0">
          <button
            onClick={() => setTab('banks')}
            className={`py-2 rounded-2xl text-xs font-black flex items-center justify-center gap-1 transition ${
              tab === 'banks' ? 'bg-amber-400 text-slate-950 shadow' : 'bg-white text-slate-600'
            }`}
          >
            <Landmark className="w-3.5 h-3.5" /> ฝาก/กู้เงิน
          </button>
          <button
            onClick={() => setTab('stocks')}
            className={`py-2 rounded-2xl text-xs font-black flex items-center justify-center gap-1 transition ${
              tab === 'stocks' ? 'bg-emerald-500 text-white shadow' : 'bg-white text-slate-600'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" /> เทรดหุ้น
          </button>
          <button
            onClick={() => setTab('business')}
            className={`py-2 rounded-2xl text-xs font-black flex items-center justify-center gap-1 transition ${
              tab === 'business' ? 'bg-purple-500 text-white shadow' : 'bg-white text-slate-600'
            }`}
          >
            <Store className="w-3.5 h-3.5" /> ทำธุรกิจ
          </button>
        </div>

        {!canAct && (
          <div className="bg-amber-100 text-amber-900 text-[11px] font-bold text-center py-1 px-3 shrink-0">
            👀 ดูข้อมูลได้ตลอด (ทำรายการซื้อ-ขาย-ฝาก-กู้ได้เฉพาะตอนถึงตาคุณ)
          </div>
        )}

        {/* Scrollable Body */}
        <div className="p-3.5 overflow-y-auto overscroll-contain space-y-3 flex-1">
          {/* TAB 1: MULTI-BANK DEPOSITS + BANK LOAN */}
          {tab === 'banks' && (
            <>
              <div className="text-xs font-extrabold text-slate-700">
                💰 ฝากเงินกินดอกเบี้ยทุกครั้งที่ผ่าน START (ระวังธนาคารดอกโหดอาจล้มละลาย!)
              </div>

              <div className="space-y-2.5">
                {BANKS.map((bank) => {
                  const st = banksState[bank.id] || { collapsed: false, reopenInRounds: 0 };
                  const dep = player.deposits?.[bank.id] || 0;
                  const pct = Math.round(bank.interestRate * 100);

                  return (
                    <div
                      key={bank.id}
                      className={`rounded-2xl border-2 overflow-hidden shadow-sm ${
                        st.collapsed ? 'border-rose-300 bg-rose-50/70 opacity-85' : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className={`bg-gradient-to-r ${bank.colorClass} px-3 py-2 text-white flex items-center justify-between`}>
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{bank.emoji}</span>
                          <div>
                            <div className="font-black text-xs leading-tight">{bank.name}</div>
                            <div className="text-[10px] opacity-90">{bank.tagline}</div>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-black text-sm text-amber-200">+{pct}%/รอบ</div>
                          <div className="text-[9px] bg-black/25 px-1.5 py-0.5 rounded-full font-bold">
                            {bank.riskLabel}
                          </div>
                        </div>
                      </div>

                      <div className="p-2.5 space-y-2">
                        {st.collapsed ? (
                          <div className="text-center text-xs font-black text-rose-600 py-1">
                            💥 ธนาคารนี้ล้มละลายแล้ว! (เปิดใหม่ในอีก {st.reopenInRounds} รอบ)
                          </div>
                        ) : (
                          <>
                            <div className="flex justify-between items-center text-xs">
                              <span className="text-slate-500">เงินฝากของคุณ:</span>
                              <span className="font-black text-emerald-700">{fmt(dep)}</span>
                            </div>
                            <div className="grid grid-cols-3 gap-1.5">
                              <button
                                onClick={() => depositToBank(bank.id, 10000)}
                                disabled={!canAct || player.cash < 10000}
                                className="py-1.5 rounded-xl bg-emerald-600 disabled:opacity-35 text-white font-bold text-[11px]"
                              >
                                ฝาก 10K
                              </button>
                              <button
                                onClick={() => depositToBank(bank.id, 30000)}
                                disabled={!canAct || player.cash < 30000}
                                className="py-1.5 rounded-xl bg-teal-600 disabled:opacity-35 text-white font-bold text-[11px]"
                              >
                                ฝาก 30K
                              </button>
                              <button
                                onClick={() => withdrawFromBank(bank.id, dep)}
                                disabled={!canAct || dep <= 0}
                                className="py-1.5 rounded-xl bg-slate-800 disabled:opacity-35 text-white font-bold text-[11px]"
                              >
                                ถอนทั้งหมด
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Emergency Bank Loan Section */}
              <div className="bg-indigo-50 rounded-2xl p-3 space-y-2 border-2 border-indigo-200">
                <div className="flex justify-between text-xs">
                  <span className="font-black text-indigo-900">💳 กู้เงินฉุกเฉิน (หนี้ปัจจุบัน: {fmt(player.loan)})</span>
                  <span className="font-extrabold text-emerald-700">กู้ได้อีก {fmt(remainingCredit)}</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[10000, 20000, 50000].map((amt) => (
                    <button
                      key={amt}
                      onClick={() => takeBankLoan(amt)}
                      disabled={remainingCredit < amt || !canAct}
                      className="py-2 rounded-xl bg-indigo-600 disabled:opacity-35 text-white font-bold text-xs"
                    >
                      กู้ +{amt / 1000}K
                    </button>
                  ))}
                </div>
                {player.loan > 0 && (
                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    <button
                      onClick={() => repayBankLoan(10000)}
                      disabled={player.cash < 10000 || !canAct}
                      className="py-1.5 rounded-xl bg-emerald-600 disabled:opacity-40 text-white font-bold text-xs"
                    >
                      โปะหนี้ 10,000฿
                    </button>
                    <button
                      onClick={() => repayBankLoan(player.loan)}
                      disabled={player.cash < player.loan || !canAct}
                      className="py-1.5 rounded-xl bg-emerald-800 disabled:opacity-40 text-white font-bold text-xs"
                    >
                      ปิดหนี้ทั้งหมด
                    </button>
                  </div>
                )}
              </div>

              {player.cash < 0 && canAct && (
                <button
                  onClick={() => {
                    declareBankruptcy();
                    onClose();
                  }}
                  className="w-full py-2.5 rounded-xl bg-rose-600 text-white font-black text-xs"
                >
                  💀 ยอมแพ้ / ประกาศล้มละลาย
                </button>
              )}
            </>
          )}

          {/* TAB 2: LIVE STOCK & CRYPTO TRADING */}
          {tab === 'stocks' && (
            <>
              {marketHeadline && (
                <div className="px-3 py-2 rounded-2xl bg-slate-900 text-amber-200 text-xs font-bold shadow">
                  {marketHeadline}
                </div>
              )}

              <div className="space-y-2.5">
                {STOCKS.map((st) => {
                  const state = stocksState[st.id] || {
                    price: st.initialPrice,
                    prevPrice: st.initialPrice,
                    history: [st.initialPrice, st.initialPrice],
                  };
                  const diff = state.price - state.prevPrice;
                  const pct = state.prevPrice > 0 ? Math.round((diff / state.prevPrice) * 100) : 0;
                  const isUp = diff >= 0;
                  const holding = player.stocks?.[st.id];
                  const shares = holding?.shares || 0;
                  const pnl = holding ? (state.price - holding.avgCost) * shares : 0;

                  return (
                    <div key={st.id} className="bg-white rounded-2xl border-2 border-slate-200 p-3 shadow-sm space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-2xl">{st.emoji}</span>
                          <div className="min-w-0">
                            <div className="font-black text-xs text-slate-900 flex items-center gap-1.5">
                              <span>{st.symbol}</span>
                              <span
                                className={`text-[10px] px-1.5 py-0.5 rounded-full font-black ${
                                  isUp ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-600'
                                }`}
                              >
                                {isUp ? '▲' : '▼'} {Math.abs(pct)}%
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-500 truncate">{st.name}</div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <MiniSparkline data={state.history} up={isUp} />
                          <div className="text-right">
                            <div className="font-black text-sm text-slate-900">{fmt(state.price)}</div>
                            <div className="text-[9px] text-slate-400">ต่อหุ้น</div>
                          </div>
                        </div>
                      </div>

                      {shares > 0 && (
                        <div className="flex justify-between items-center bg-slate-50 px-2.5 py-1 rounded-xl text-[11px]">
                          <span className="font-bold text-slate-700">ถืออยู่ {shares} หุ้น (ทุน {fmt(holding!.avgCost)})</span>
                          <span className={`font-black ${pnl >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {pnl >= 0 ? `กำไร +${fmt(pnl)}` : `ขาดทุน ${fmt(pnl)}`}
                          </span>
                        </div>
                      )}

                      <div className="grid grid-cols-3 gap-1.5">
                        <button
                          onClick={() => buyStock(st.id, 1)}
                          disabled={!canAct || player.cash < state.price}
                          className="py-1.5 rounded-xl bg-emerald-600 disabled:opacity-35 text-white font-bold text-[11px]"
                        >
                          ซื้อ 1 หุ้น
                        </button>
                        <button
                          onClick={() => buyStock(st.id, 5)}
                          disabled={!canAct || player.cash < state.price * 5}
                          className="py-1.5 rounded-xl bg-teal-600 disabled:opacity-35 text-white font-bold text-[11px]"
                        >
                          ซื้อ 5 หุ้น
                        </button>
                        <button
                          onClick={() => sellStock(st.id, shares)}
                          disabled={!canAct || shares <= 0}
                          className="py-1.5 rounded-xl bg-rose-500 disabled:opacity-35 text-white font-bold text-[11px]"
                        >
                          ขายหมด ({shares})
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* TAB 3: START SIDE BUSINESSES */}
          {tab === 'business' && (
            <>
              <div className="text-xs font-extrabold text-slate-700">
                🏪 เปิดกิจการส่วนตัว รับเงินปันผล Passive Income ทุกครั้งที่เดินผ่าน START!
              </div>

              <div className="space-y-2.5">
                {BUSINESSES.map((biz) => {
                  const owned = Boolean(player.businesses?.includes(biz.id));
                  return (
                    <div
                      key={biz.id}
                      className={`rounded-2xl border-2 p-3 flex items-center justify-between gap-3 shadow-sm ${
                        owned ? 'bg-purple-50 border-purple-400' : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-11 h-11 rounded-2xl bg-purple-100 flex items-center justify-center text-2xl shrink-0">
                          {biz.emoji}
                        </div>
                        <div className="min-w-0">
                          <div className="font-black text-xs text-slate-900">{biz.name}</div>
                          <div className="text-[10px] text-slate-600 leading-snug">{biz.description}</div>
                          <div className="text-[11px] font-black text-emerald-700 mt-0.5">
                            รายได้ +{fmt(biz.incomePerLap)} / รอบ START
                          </div>
                        </div>
                      </div>

                      {owned ? (
                        <span className="px-2.5 py-1.5 rounded-xl bg-purple-600 text-white font-black text-[10px] shrink-0">
                          ✅ เป็นเจ้าของ
                        </span>
                      ) : (
                        <button
                          onClick={() => buyBusiness(biz.id)}
                          disabled={!canAct || player.cash < biz.cost}
                          className="px-3 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 disabled:opacity-35 text-white font-black text-xs shrink-0 shadow"
                        >
                          เปิด {biz.cost / 1000}K
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
