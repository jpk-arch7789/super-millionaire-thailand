import React, { useState } from 'react';
import {
  Briefcase,
  Handshake,
  Landmark,
  ScrollText,
  Sparkles,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import { getBoardTiles } from '../data/boardData';
import { getCareerById } from '../data/careersData';
import {
  BankTier,
  BANKS,
  BusinessCategory,
  BUSINESSES,
  getBankLoanRule,
  getCreditGrade,
  StockCategory,
  STOCKS,
} from '../data/financeData';
import { REGIONAL_TREASURES } from '../data/treasuresData';
import { useGameStore } from '../store/gameStore';
import { fmtBaht } from '../utils/format';

export type WalletTab = 'overview' | 'deeds' | 'banks' | 'invest' | 'items';

const MiniSparkline: React.FC<{ data: number[]; up: boolean }> = ({ data, up }) => {
  if (data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = Math.max(1, max - min);
  const w = 54;
  const h = 20;
  const points = data
    .map((val, idx) => {
      const x = (idx / (data.length - 1)) * w;
      const y = h - ((val - min) / range) * (h - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg width={w} height={h} className="overflow-visible shrink-0">
      <polyline fill="none" stroke={up ? '#10B981' : '#EF4444'} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" points={points} />
    </svg>
  );
};

export const WalletModal: React.FC<{
  open: boolean;
  initialTab?: WalletTab;
  onClose: () => void;
  onOpenTrade: () => void;
}> = ({ open, initialTab = 'overview', onClose, onOpenTrade }) => {
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const playMode = useGameStore((s) => s.playMode);
  const myPlayerId = useGameStore((s) => s.myPlayerId);
  const rules = useGameStore((s) => s.rules);
  const properties = useGameStore((s) => s.properties);
  const banksState = useGameStore((s) => s.banksState);
  const stocksState = useGameStore((s) => s.stocksState);
  const transactions = useGameStore((s) => s.transactions);
  const marketHeadline = useGameStore((s) => s.marketHeadline);

  const getPlayerNetWorth = useGameStore((s) => s.getPlayerNetWorth);
  const getMaxLoanAmount = useGameStore((s) => s.getMaxLoanAmount);
  const depositToBank = useGameStore((s) => s.depositToBank);
  const withdrawFromBank = useGameStore((s) => s.withdrawFromBank);
  const takeBankLoanFromBank = useGameStore((s) => s.takeBankLoanFromBank);
  const repayBankLoanById = useGameStore((s) => s.repayBankLoanById);
  const rehabCreditBureau = useGameStore((s) => s.rehabCreditBureau);
  const buyStock = useGameStore((s) => s.buyStock);
  const sellStock = useGameStore((s) => s.sellStock);
  const buyBusiness = useGameStore((s) => s.buyBusiness);
  const sellHouse = useGameStore((s) => s.sellHouse);
  const mortgageProperty = useGameStore((s) => s.mortgageProperty);
  const unmortgageProperty = useGameStore((s) => s.unmortgageProperty);

  const [tab, setTab] = useState<WalletTab>(initialTab);
  const [bankFilter, setBankFilter] = useState<'all' | 'mine' | BankTier>('all');
  const [bankMode, setBankMode] = useState<'deposit' | 'loan'>('deposit');
  const [bankAmounts, setBankAmounts] = useState<Record<string, string>>({});
  const [investSub, setInvestSub] = useState<'stocks' | 'business'>('stocks');
  const [stockFilter, setStockFilter] = useState<'all' | 'mine' | StockCategory>('all');
  const [bizFilter, setBizFilter] = useState<'all' | 'mine' | BusinessCategory>('all');

  if (!open) return null;

  const activePlayer = players[currentPlayerIndex];
  const player = playMode === 'online' ? players.find((p) => p.id === myPlayerId) || activePlayer : activePlayer;
  if (!player) return null;

  const canAct = Boolean(!player.isAI && (playMode === 'local' || activePlayer?.id === myPlayerId));
  const netWorth = getPlayerNetWorth(player.id);
  const creditScore = player.creditScore ?? 700;
  const creditInfo = getCreditGrade(creditScore);
  const baseMaxLoan = getMaxLoanAmount(player.id);
  const tiles = getBoardTiles(rules.mapId);
  const myDeeds = tiles.filter((t) => properties[t.id]?.ownerId === player.id);
  const myTx = transactions.filter((tx) => tx.playerId === player.id).slice(0, 30);
  const career = getCareerById(player.careerId);

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-2.5" onClick={onClose}>
      <div
        className="w-full max-w-md bg-[#FFFDF7] text-slate-900 rounded-3xl shadow-2xl border-4 border-amber-300 overflow-hidden max-h-[88dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#1D3557] via-[#2563EB] to-[#0EA5E9] px-4 py-2.5 text-white flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-black text-base flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-amber-300" /> กระเป๋าตังของ {player.name}
            </h3>
            <p className="text-[11px] text-sky-100">
              เงินสด <b>{fmtBaht(player.cash)}</b> • ทรัพย์สิน <b>{fmtBaht(netWorth)}</b> • บูโร <b>{creditScore} ({creditInfo.grade})</b>
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full bg-white/15 hover:bg-white/25">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 5 Organized Wallet Tabs */}
        <div className="grid grid-cols-5 gap-1 p-1.5 bg-amber-50 border-b border-amber-200 shrink-0">
          {(
            [
              { id: 'overview', label: 'เงิน/บูโร', Icon: Wallet },
              { id: 'deeds', label: `โฉนด(${myDeeds.length})`, Icon: ScrollText },
              { id: 'banks', label: '30 ธนาคาร', Icon: Landmark },
              { id: 'invest', label: 'หุ้น/ธุรกิจ', Icon: TrendingUp },
              { id: 'items', label: 'สมบัติ', Icon: Sparkles },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`py-1.5 px-0.5 rounded-xl text-[9.5px] font-black flex flex-col items-center gap-0.5 transition ${
                tab === id ? 'bg-amber-400 text-slate-950 shadow' : 'bg-white text-slate-600'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="truncate w-full text-center">{label}</span>
            </button>
          ))}
        </div>

        {!canAct && (
          <div className="bg-amber-100 text-amber-900 text-[10.5px] font-bold text-center py-1 px-3 shrink-0">
            👀 ดูข้อมูลกระเป๋าตังได้ตลอด (ทำรายการซื้อ-ขาย-ฝาก-กู้ได้เมื่อถึงตาคุณ)
          </div>
        )}

        {/* Body */}
        <div className="p-3 overflow-y-auto overscroll-contain space-y-2.5 flex-1 text-xs">
          {/* TAB 1: CASH, CREDIT BUREAU, ACTIVE LOANS & LEDGER */}
          {tab === 'overview' && (
            <>
              {/* Credit Bureau Card */}
              <div className="bg-white rounded-2xl border-2 border-slate-200 p-3 space-y-2 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-black text-slate-800">📊 คะแนนเครดิตบูโร (Credit Bureau)</span>
                  <span className={`px-2 py-0.5 rounded-full border text-[10px] font-black ${creditInfo.badgeBg}`}>
                    {creditScore}/900 ({creditInfo.grade})
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      creditScore >= 800
                        ? 'bg-emerald-500'
                        : creditScore >= 650
                          ? 'bg-sky-500'
                          : creditScore >= 450
                            ? 'bg-amber-500'
                            : 'bg-rose-600'
                    }`}
                    style={{ width: `${Math.max(5, ((creditScore - 300) / 600) * 100)}%` }}
                  />
                </div>
                <div className={`text-[11px] font-bold ${creditInfo.colorClass}`}>{creditInfo.label}</div>
                {creditScore < 650 && (
                  <button
                    onClick={rehabCreditBureau}
                    disabled={!canAct || player.loan > 0 || player.cash < 15000}
                    className="w-full py-1.5 rounded-xl bg-teal-600 disabled:opacity-40 text-white font-black text-[11px]"
                  >
                    🧹 ล้างประวัติเครดิตบูโร (15K — ต้องปิดหนี้หมดก่อน)
                  </button>
                )}
              </div>

              {/* Active Bank Loans */}
              <div className="bg-indigo-50 rounded-2xl border-2 border-indigo-200 p-3 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-black text-indigo-900">💳 สัญญาเงินกู้ปัจจุบัน ({player.bankLoans?.length || 0})</span>
                  <span className="font-black text-rose-600">รวม {fmtBaht(player.loan)}</span>
                </div>
                {(!player.bankLoans || player.bankLoans.length === 0) ? (
                  <div className="text-[11px] text-slate-500 text-center py-1">
                    ✨ ไม่มีหนี้สิน! ผ่าน START รับ +15 คะแนนบูโรทุกรอบ
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {player.bankLoans.map((ln) => {
                      const rule = getBankLoanRule(ln.bankTier);
                      return (
                        <div key={ln.id} className="bg-white rounded-xl p-2 border border-indigo-100 space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="font-black text-slate-800">{ln.bankName}</span>
                            <span className="font-black text-rose-600">{fmtBaht(ln.principal)}</span>
                          </div>
                          <div className="flex justify-between text-[10px] text-slate-500 font-bold">
                            <span>{rule.collectionLabel}</span>
                            <span className="text-rose-600">ครบกำหนดใน {ln.roundsLeft} รอบ</span>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                            <button
                              onClick={() => repayBankLoanById(ln.id, 10000)}
                              disabled={!canAct || player.cash < 10000}
                              className="py-1 rounded-lg bg-emerald-600 disabled:opacity-35 text-white font-bold text-[10.5px]"
                            >
                              โปะ 10K
                            </button>
                            <button
                              onClick={() => repayBankLoanById(ln.id, ln.principal)}
                              disabled={!canAct || player.cash < ln.principal}
                              className="py-1 rounded-lg bg-emerald-800 disabled:opacity-35 text-white font-bold text-[10.5px]"
                            >
                              ปิดบัญชี (+40 บูโร)
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Recent Personal Ledger */}
              <div className="bg-white rounded-2xl border border-slate-200 p-3 space-y-1.5">
                <div className="font-black text-slate-800">📒 สมุดบัญชีรายรับ-รายจ่ายล่าสุด</div>
                {myTx.length === 0 ? (
                  <div className="text-center text-slate-400 py-2">ยังไม่มีรายการ</div>
                ) : (
                  <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
                    {myTx.map((tx) => (
                      <div key={tx.id} className="flex items-center justify-between text-[11px] py-1 border-b border-slate-100">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span>{tx.emoji}</span>
                          <span className="truncate font-semibold text-slate-700">{tx.description}</span>
                        </div>
                        <span className={`font-black shrink-0 ml-2 ${tx.amount >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {tx.amount >= 0 ? `+${fmtBaht(tx.amount)}` : fmtBaht(tx.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* TAB 2: DEEDS & TRADE */}
          {tab === 'deeds' && (
            <>
              <button
                onClick={() => {
                  onClose();
                  onOpenTrade();
                }}
                className="w-full py-2.5 rounded-2xl bg-sky-500 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow"
              >
                <Handshake className="w-4 h-4" /> ยื่นข้อเสนอแลกเปลี่ยนโฉนด / เงินกับเพื่อน
              </button>

              {myDeeds.length === 0 ? (
                <div className="text-center text-slate-400 py-8 font-bold">
                  ยังไม่มีโฉนดที่ดิน — เดินซื้อที่ดินบนกระดานเลย!
                </div>
              ) : (
                <div className="space-y-2">
                  {myDeeds.map((tile) => {
                    const prop = properties[tile.id];
                    return (
                      <div key={tile.id} className="bg-white rounded-2xl border-2 border-slate-200 p-2.5 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span
                              className="w-3 h-7 rounded-full shrink-0"
                              style={{ backgroundColor: tile.colorHex || '#64748B' }}
                            />
                            <div>
                              <div className="font-black text-xs">{tile.emoji} {tile.name}</div>
                              <div className="text-[10px] text-slate-500 font-bold">
                                {prop.mortgaged
                                  ? '🏷️ ติดจำนองอยู่'
                                  : prop.houses === 5
                                    ? '🏨 โรงแรม'
                                    : prop.houses > 0
                                      ? `🏠 บ้าน ${prop.houses} หลัง`
                                      : 'ที่ดินเปล่า'}
                              </div>
                            </div>
                          </div>
                          <div className="text-right font-black text-emerald-700 text-xs">
                            {fmtBaht(tile.price ?? 0)}
                          </div>
                        </div>

                        <div className="flex gap-1.5">
                          {prop.houses > 0 && (
                            <button
                              onClick={() => sellHouse(tile.id)}
                              disabled={!canAct}
                              className="flex-1 py-1 rounded-xl bg-amber-100 text-amber-900 font-bold text-[10.5px] disabled:opacity-40"
                            >
                              ขายบ้าน 1 หลัง
                            </button>
                          )}
                          {!prop.mortgaged ? (
                            <button
                              onClick={() => mortgageProperty(tile.id)}
                              disabled={!canAct || prop.houses > 0}
                              className="flex-1 py-1 rounded-xl bg-slate-800 text-white font-bold text-[10.5px] disabled:opacity-35"
                            >
                              จำนอง (+{fmtBaht(tile.mortgageValue ?? 0)})
                            </button>
                          ) : (
                            <button
                              onClick={() => unmortgageProperty(tile.id)}
                              disabled={!canAct}
                              className="flex-1 py-1 rounded-xl bg-emerald-600 text-white font-bold text-[10.5px] disabled:opacity-35"
                            >
                              ไถ่ถอนโฉนด
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* TAB 3: 30 BANKS (DEPOSIT / WITHDRAW & BANK-SPECIFIC LOANS!) */}
          {tab === 'banks' && (
            <>
              <div className="grid grid-cols-2 gap-1.5 bg-slate-200 p-1 rounded-2xl">
                <button
                  onClick={() => setBankMode('deposit')}
                  className={`py-1.5 rounded-xl text-xs font-black ${
                    bankMode === 'deposit' ? 'bg-emerald-600 text-white shadow' : 'text-slate-600'
                  }`}
                >
                  💰 ฝาก / ถอนเงิน
                </button>
                <button
                  onClick={() => setBankMode('loan')}
                  className={`py-1.5 rounded-xl text-xs font-black ${
                    bankMode === 'loan' ? 'bg-indigo-600 text-white shadow' : 'text-slate-600'
                  }`}
                >
                  💳 กู้เงินรายธนาคาร
                </button>
              </div>

              {bankMode === 'deposit' && (
                <div className="px-2.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[10px] font-black text-emerald-800">
                  💹 ดอกเบี้ยเงินฝากจะทบต้นเข้าบัญชีธนาคารโดยตรงเมื่อเดินครบ 1 รอบถึงจุด START!
                </div>
              )}

              {bankMode === 'loan' && (
                <div className={`px-3 py-1.5 rounded-xl border text-[10.5px] font-black ${creditInfo.badgeBg}`}>
                  📊 เครดิตบูโรของคุณ: {creditScore} ({creditInfo.grade}) — {creditInfo.label}
                </div>
              )}

              {/* Bank Filter Chips */}
              <div className="flex gap-1 overflow-x-auto pb-0.5 no-scrollbar">
                {(
                  [
                    { id: 'all', label: `ทั้งหมด (${BANKS.length})` },
                    { id: 'mine', label: 'ที่ฝากอยู่' },
                    { id: 'safe', label: '🛡️ รัฐ/ปลอดภัย' },
                    { id: 'steady', label: '🏦 พาณิชย์' },
                    { id: 'fintech', label: '📱 ฟินเทค' },
                    { id: 'extreme', label: '🔥 นอกระบบ' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setBankFilter(f.id)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-black shrink-0 border ${
                      bankFilter === f.id
                        ? 'bg-slate-900 text-amber-300 border-slate-900'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                {BANKS.filter((b) => {
                  if (bankFilter === 'all') return true;
                  if (bankFilter === 'mine') return (player.deposits?.[b.id] || 0) > 0;
                  return b.tier === bankFilter;
                }).map((bank) => {
                  const st = banksState[bank.id] || { collapsed: false, reopenInRounds: 0 };
                  const dep = player.deposits?.[bank.id] || 0;
                  const depPct = Math.round(bank.interestRate * 100);
                  const loanRule = getBankLoanRule(bank.tier);
                  const creditOk = creditScore >= loanRule.minCreditScore;
                  const creditMult = creditScore >= 800 ? 1.2 : 1.0;
                  const bankCreditAvail = Math.max(0, Math.round(baseMaxLoan * loanRule.maxMultiplier * creditMult) - player.loan);
                  const rawInput = bankAmounts[bank.id] ?? '10000';
                  const customAmt = Math.max(0, Math.floor(Number(rawInput) || 0));

                  return (
                    <div
                      key={bank.id}
                      className={`rounded-2xl border-2 overflow-hidden shadow-sm ${
                        st.collapsed ? 'border-rose-300 bg-rose-50/70 opacity-85' : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className={`bg-gradient-to-r ${bank.colorClass} px-3 py-1.5 text-white flex items-center justify-between`}>
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-lg shrink-0">{bank.emoji}</span>
                          <div className="min-w-0">
                            <div className="font-black text-xs leading-tight truncate">{bank.name}</div>
                            <div className="text-[9.5px] opacity-90 truncate">{bank.tagline}</div>
                          </div>
                        </div>
                        <div className="text-right shrink-0 ml-2">
                          <div className="font-black text-xs text-amber-200">
                            {bankMode === 'deposit' ? `ฝาก +${depPct}%` : `กู้ ${Math.round(loanRule.interestRate * 100)}%/รอบ`}
                          </div>
                          <div className="text-[9px] bg-black/25 px-1.5 py-0.5 rounded-full font-bold">
                            {bankMode === 'deposit' ? bank.riskLabel : `${loanRule.termRounds} รอบ`}
                          </div>
                        </div>
                      </div>

                      <div className="p-2.5 space-y-1.5">
                        {st.collapsed ? (
                          <div className="text-center text-xs font-black text-rose-600 py-1">
                            💥 ธนาคารนี้ล้มละลายแล้ว! (เปิดใหม่ในอีก {st.reopenInRounds} รอบ)
                          </div>
                        ) : bankMode === 'deposit' ? (
                          <>
                            <div className="flex justify-between items-center text-[11px]">
                              <span className="text-slate-500">เงินฝากของคุณ:</span>
                              <span className="font-black text-emerald-700">{fmtBaht(dep)}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                min={1000}
                                step={5000}
                                value={rawInput}
                                onChange={(e) => setBankAmounts((prev) => ({ ...prev, [bank.id]: e.target.value }))}
                                className="w-24 px-2 py-1 rounded-xl bg-slate-100 border border-slate-300 text-xs font-black"
                              />
                              <button
                                onClick={() => depositToBank(bank.id, customAmt)}
                                disabled={!canAct || customAmt <= 0 || player.cash < customAmt}
                                className="flex-1 py-1.5 rounded-xl bg-emerald-600 disabled:opacity-35 text-white font-black text-[11px]"
                              >
                                ฝาก
                              </button>
                              <button
                                onClick={() => withdrawFromBank(bank.id, customAmt)}
                                disabled={!canAct || customAmt <= 0 || dep <= 0}
                                className="flex-1 py-1.5 rounded-xl bg-amber-500 disabled:opacity-35 text-slate-950 font-black text-[11px]"
                              >
                                ถอน
                              </button>
                              <button
                                onClick={() => withdrawFromBank(bank.id, dep)}
                                disabled={!canAct || dep <= 0}
                                className="px-2 py-1.5 rounded-xl bg-slate-800 disabled:opacity-35 text-white font-bold text-[10px]"
                              >
                                หมด
                              </button>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="text-[10px] font-bold text-slate-600">
                              <b>{loanRule.collectionLabel}:</b> {loanRule.collectionDesc}
                            </div>
                            {!creditOk ? (
                              <div className="text-[10.5px] font-black text-rose-600 bg-rose-50 px-2 py-1 rounded-lg">
                                🚫 เครดิตบูโรไม่ผ่าน (ต้องการ ≥ {loanRule.minCreditScore}, ของคุณ {creditScore})
                              </div>
                            ) : (
                              <>
                                <div className="flex justify-between text-[10.5px] font-bold">
                                  <span className="text-slate-500">วงเงินกู้ได้จากที่นี่:</span>
                                  <span className="text-indigo-700 font-black">{fmtBaht(bankCreditAvail)}</span>
                                </div>
                                <div className="grid grid-cols-3 gap-1.5">
                                  {[10000, 30000, 50000].map((amt) => (
                                    <button
                                      key={amt}
                                      onClick={() => takeBankLoanFromBank(bank.id, amt)}
                                      disabled={!canAct || bankCreditAvail < amt}
                                      className="py-1.5 rounded-xl bg-indigo-600 disabled:opacity-35 text-white font-black text-[11px]"
                                    >
                                      กู้ {fmtBaht(amt)}
                                    </button>
                                  ))}
                                </div>
                              </>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* TAB 4: 30 STOCKS & 30 BUSINESSES */}
          {tab === 'invest' && (
            <>
              <div className="grid grid-cols-2 gap-1.5 bg-slate-200 p-1 rounded-2xl">
                <button
                  onClick={() => setInvestSub('stocks')}
                  className={`py-1.5 rounded-xl text-xs font-black ${
                    investSub === 'stocks' ? 'bg-emerald-600 text-white shadow' : 'text-slate-600'
                  }`}
                >
                  📈 30 หุ้น/กองทุน
                </button>
                <button
                  onClick={() => setInvestSub('business')}
                  className={`py-1.5 rounded-xl text-xs font-black ${
                    investSub === 'business' ? 'bg-purple-600 text-white shadow' : 'text-slate-600'
                  }`}
                >
                  🏪 30 ธุรกิจส่วนตัว
                </button>
              </div>

              {investSub === 'stocks' ? (
                <>
                  {marketHeadline && (
                    <div className="px-2.5 py-1.5 rounded-xl bg-slate-900 text-amber-200 text-[11px] font-bold">
                      {marketHeadline}
                    </div>
                  )}
                  <div className="px-2.5 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-[10px] font-black text-emerald-800">
                    💵 ปันผลเข้ากระเป๋าเงินสดเมื่อเดินผ่านจุด START: กองทุน +5% • หุ้น +3% • คริปโต +1.5%
                  </div>
                  <div className="flex gap-1 overflow-x-auto pb-0.5 no-scrollbar">
                    {(
                      [
                        { id: 'all', label: `ทั้งหมด (${STOCKS.length})` },
                        { id: 'mine', label: 'ที่ถืออยู่' },
                        { id: 'fund', label: '📊 กองทุน' },
                        { id: 'stock', label: '📈 หุ้น' },
                        { id: 'crypto', label: '₿ คริปโต' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        onClick={() => setStockFilter(f.id)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black shrink-0 border ${
                          stockFilter === f.id
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <div className="space-y-2">
                    {STOCKS.filter((st) => {
                      if (stockFilter === 'all') return true;
                      if (stockFilter === 'mine') return (player.stocks?.[st.id]?.shares || 0) > 0;
                      return st.category === stockFilter;
                    }).map((st) => {
                      const state = stocksState[st.id] || { price: st.initialPrice, prevPrice: st.initialPrice, history: [st.initialPrice, st.initialPrice] };
                      const diff = state.price - state.prevPrice;
                      const pct = state.prevPrice > 0 ? Math.round((diff / state.prevPrice) * 100) : 0;
                      const isUp = diff >= 0;
                      const holding = player.stocks?.[st.id];
                      const shares = holding?.shares || 0;
                      const pnl = holding ? (state.price - holding.avgCost) * shares : 0;

                      return (
                        <div key={st.id} className="bg-white rounded-2xl border border-slate-200 p-2.5 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="text-xl">{st.emoji}</span>
                              <div className="min-w-0">
                                <div className="font-black text-xs flex items-center gap-1">
                                  <span>{st.symbol}</span>
                                  <span className={`text-[9.5px] px-1.5 py-0.5 rounded-full font-black ${isUp ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-600'}`}>
                                    {isUp ? '▲' : '▼'}{Math.abs(pct)}%
                                  </span>
                                </div>
                                <div className="text-[10px] text-slate-500 truncate">{st.name}</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <MiniSparkline data={state.history} up={isUp} />
                              <div className="font-black text-xs">{fmtBaht(state.price)}</div>
                            </div>
                          </div>
                          {shares > 0 && (
                            <div className="flex justify-between text-[10.5px] bg-slate-50 px-2 py-0.5 rounded-lg">
                              <span className="font-bold">ถือ {shares} หุ้น</span>
                              <span className={`font-black ${pnl >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                {pnl >= 0 ? `+${fmtBaht(pnl)}` : fmtBaht(pnl)}
                              </span>
                            </div>
                          )}
                          <div className="grid grid-cols-3 gap-1.5">
                            <button onClick={() => buyStock(st.id, 1)} disabled={!canAct || player.cash < state.price} className="py-1 rounded-lg bg-emerald-600 disabled:opacity-35 text-white font-bold text-[10.5px]">ซื้อ 1</button>
                            <button onClick={() => buyStock(st.id, 5)} disabled={!canAct || player.cash < state.price * 5} className="py-1 rounded-lg bg-teal-600 disabled:opacity-35 text-white font-bold text-[10.5px]">ซื้อ 5</button>
                            <button onClick={() => sellStock(st.id, shares)} disabled={!canAct || shares <= 0} className="py-1 rounded-lg bg-rose-500 disabled:opacity-35 text-white font-bold text-[10.5px]">ขายหมด ({shares})</button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <>
                  <div className="flex gap-1 overflow-x-auto pb-0.5 no-scrollbar">
                    {(
                      [
                        { id: 'all', label: `ทั้งหมด (${BUSINESSES.length})` },
                        { id: 'mine', label: `ที่เป็นเจ้าของ (${player.businesses?.length || 0})` },
                        { id: 'food', label: '🍜 อาหาร' },
                        { id: 'service', label: '🛍️ บริการ' },
                        { id: 'tech', label: '💻 เทค' },
                        { id: 'tycoon', label: '👑 เจ้าสัว' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        onClick={() => setBizFilter(f.id)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black shrink-0 border ${
                          bizFilter === f.id
                            ? 'bg-purple-600 text-white border-purple-600'
                            : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <div className="space-y-2">
                    {BUSINESSES.filter((b) => {
                      if (bizFilter === 'all') return true;
                      if (bizFilter === 'mine') return Boolean(player.businesses?.includes(b.id));
                      return b.category === bizFilter;
                    }).map((biz) => {
                      const owned = Boolean(player.businesses?.includes(biz.id));
                      return (
                        <div key={biz.id} className={`rounded-2xl border-2 p-2.5 flex items-center justify-between gap-2 ${owned ? 'bg-purple-50 border-purple-300' : 'bg-white border-slate-200'}`}>
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-2xl shrink-0">{biz.emoji}</span>
                            <div className="min-w-0">
                              <div className="font-black text-xs truncate">{biz.name}</div>
                              <div className="text-[10px] text-slate-500">{biz.description}</div>
                            </div>
                          </div>
                          {owned ? (
                            <span className="px-2.5 py-1 rounded-xl bg-purple-600 text-white font-black text-[10px] shrink-0">
                              ✅ เจ้าของ
                            </span>
                          ) : (
                            <button
                              onClick={() => buyBusiness(biz.id)}
                              disabled={!canAct || player.cash < biz.cost}
                              className="px-3 py-1.5 rounded-xl bg-purple-600 disabled:opacity-35 text-white font-black text-[11px] shrink-0"
                            >
                              ซื้อ {fmtBaht(biz.cost)}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </>
          )}

          {/* TAB 5: TREASURES, CAREER & VIP ITEMS */}
          {tab === 'items' && (
            <>
              {career && (
                <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-3 flex items-start gap-2.5">
                  <span className="w-10 h-10 rounded-xl flex items-center justify-center text-2xl text-white shrink-0" style={{ backgroundColor: career.color }}>
                    {career.emoji}
                  </span>
                  <div>
                    <div className="font-black text-xs text-slate-900 flex items-center gap-1">
                      <Briefcase className="w-3.5 h-3.5 text-amber-600" /> อาชีพ: {career.name}
                    </div>
                    <div className="text-[11px] text-amber-900 font-semibold mt-0.5">{career.abilitySummary}</div>
                  </div>
                </div>
              )}

              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-2.5 flex items-center justify-between">
                <span className="font-black text-emerald-900">🎟️ บัตร VIP ออกจากคุกฟรี</span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white font-black text-xs">
                  {player.getOutOfJailCards} ใบ
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="font-black text-slate-800">✨ สมบัติ 8 ภูมิภาค ({player.unlockedTreasures.length}/8)</div>
                {REGIONAL_TREASURES.map((tr) => {
                  const unlocked = player.unlockedTreasures.includes(tr.group);
                  return (
                    <div
                      key={tr.group}
                      className={`flex items-center gap-2.5 rounded-xl p-2 border ${
                        unlocked ? 'bg-amber-50 border-amber-300' : 'bg-slate-50 border-slate-200 opacity-60'
                      }`}
                    >
                      <span className="text-xl">{tr.emoji}</span>
                      <div className="min-w-0 flex-1">
                        <div className="font-black text-[11px]">{tr.name} {unlocked ? '✅' : '🔒'}</div>
                        <div className="text-[10px] text-slate-600">{tr.bonusDescription}</div>
                      </div>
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
