import React from 'react';
import { Bot, Briefcase, Landmark, MapPin, Store, TrendingUp, X } from 'lucide-react';
import { getBoardTiles } from '../data/boardData';
import { getCareerById } from '../data/careersData';
import { BANKS, BUSINESSES, getCreditGrade, STOCKS } from '../data/financeData';
import { REGIONAL_TREASURES } from '../data/treasuresData';
import { useGameStore } from '../store/gameStore';
import { fmtBaht } from '../utils/format';
import { ChibiAvatar } from './ChibiAvatar';

const fmt = (n: number) => fmtBaht(n);

export const PlayerProfileModal: React.FC<{
  playerId: string | null;
  onClose: () => void;
}> = ({ playerId, onClose }) => {
  const players = useGameStore((s) => s.players);
  const rules = useGameStore((s) => s.rules);
  const properties = useGameStore((s) => s.properties);
  const banksState = useGameStore((s) => s.banksState);
  const stocksState = useGameStore((s) => s.stocksState);
  const transactions = useGameStore((s) => s.transactions);
  const playMode = useGameStore((s) => s.playMode);
  const myPlayerId = useGameStore((s) => s.myPlayerId);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const getPlayerNetWorth = useGameStore((s) => s.getPlayerNetWorth);
  const triggerBoardCommand = useGameStore((s) => s.triggerBoardCommand);
  const toggleMyAutoPlay = useGameStore((s) => s.toggleMyAutoPlay);

  if (!playerId) return null;
  const player = players.find((p) => p.id === playerId);
  if (!player) return null;

  const career = getCareerById(player.careerId);
  const netWorth = getPlayerNetWorth(player.id);
  const currentTile = getBoardTiles(rules.mapId)[player.position];
  const creditScore = player.creditScore ?? 700;
  const creditInfo = getCreditGrade(creditScore);

  const isMe =
    !player.isAI &&
    (playMode === 'online'
      ? player.id === myPlayerId
      : player.id === players[currentPlayerIndex]?.id);

  // Calculate investment stats from personal transactions
  const myTx = transactions.filter((t) => t.playerId === player.id);
  const interestEarned = myTx
    .filter((t) => t.emoji === '💹' && t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0);
  const bankCollapseLoss = myTx
    .filter((t) => t.emoji === '💥' && t.amount < 0)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
  const businessEarned = myTx
    .filter((t) => t.emoji === '🏪' && t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0);

  // Active Bank Deposits
  const activeDeposits = BANKS.map((bank) => ({
    bank,
    amount: player.deposits?.[bank.id] || 0,
    collapsed: Boolean(banksState[bank.id]?.collapsed),
  })).filter((d) => d.amount > 0);
  const totalDeposited = activeDeposits.reduce((sum, d) => sum + (d.collapsed ? 0 : d.amount), 0);

  // Stock Holdings & Unrealized PnL
  const stockHoldings = STOCKS.map((st) => {
    const h = player.stocks?.[st.id];
    const curPrice = stocksState[st.id]?.price ?? st.initialPrice;
    const shares = h?.shares || 0;
    const avgCost = h?.avgCost || 0;
    const value = shares * curPrice;
    const pnl = (curPrice - avgCost) * shares;
    return { st, shares, avgCost, curPrice, value, pnl };
  }).filter((x) => x.shares > 0);
  const totalStockValue = stockHoldings.reduce((s, x) => s + x.value, 0);
  const totalStockPnl = stockHoldings.reduce((s, x) => s + x.pnl, 0);

  // Owned Businesses
  const ownedBusinesses = BUSINESSES.filter((b) => player.businesses?.includes(b.id));
  const bizIncomePerLap = ownedBusinesses.reduce((s, b) => s + b.incomePerLap, 0);

  // Owned Properties
  const ownedProps = Object.entries(properties).filter(([, pr]) => pr.ownerId === player.id);
  const totalHouses = ownedProps.reduce((s, [, pr]) => s + (pr.houses < 5 ? pr.houses : 0), 0);
  const totalHotels = ownedProps.reduce((s, [, pr]) => s + (pr.houses === 5 ? 1 : 0), 0);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FFFDF7] text-slate-900 rounded-3xl shadow-2xl border-4 border-sky-300 overflow-hidden max-h-[86dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="px-4 py-3.5 text-white flex items-center justify-between shrink-0"
          style={{ background: `linear-gradient(135deg, ${player.color}, #1D3557)` }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <ChibiAvatar token={player.token} color="#FFFFFF" size={50} className="shrink-0 shadow-lg" />
            <div className="min-w-0">
              <div className="font-black text-base flex items-center gap-1.5 truncate">
                <span>{player.name}</span>
                {player.autoPlay && (
                  <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[9px] font-black">
                    🤖 AUTO
                  </span>
                )}
              </div>
              <div className="text-[11px] opacity-95 flex items-center gap-1">
                <MapPin className="w-3 h-3" /> ตอนนี้อยู่ที่: <b>{currentTile?.shortName || 'START'}</b> • 📊 บูโร <b>{creditScore} ({creditInfo.grade})</b>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => {
                triggerBoardCommand('focus_tile', player.position);
                onClose();
              }}
              className="px-2.5 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-[10px] font-black flex items-center gap-1"
            >
              <MapPin className="w-3 h-3" /> ซูมดู
            </button>
            <button onClick={onClose} className="p-1.5 rounded-full bg-white/20 hover:bg-white/30">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Profile Details */}
        <div className="p-3.5 overflow-y-auto overscroll-contain space-y-3 text-xs">
          {/* Auto-Play Toggle (only for your own human player) */}
          {isMe && (
            <div className="flex items-center justify-between bg-indigo-50 border-2 border-indigo-200 rounded-2xl px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5 text-indigo-600" />
                <div>
                  <div className="font-black text-indigo-950 text-xs">โหมดเล่นอัตโนมัติ (AUTO)</div>
                  <div className="text-[10px] text-indigo-700">ให้บอทช่วยทอย ซื้อที่ สร้างบ้านแทนชั่วคราว</div>
                </div>
              </div>
              <button
                onClick={toggleMyAutoPlay}
                className={`px-3 py-1.5 rounded-xl font-black text-xs transition ${
                  player.autoPlay ? 'bg-amber-400 text-slate-950 shadow' : 'bg-indigo-600 text-white'
                }`}
              >
                {player.autoPlay ? 'เปิดอยู่ (กดปิด)' : 'เปิด AUTO'}
              </button>
            </div>
          )}

          {/* Career Card */}
          <div className="bg-gradient-to-r from-amber-50 to-yellow-50 border-2 border-amber-300 rounded-2xl p-3 space-y-1">
            <div className="flex items-center justify-between">
              <div className="font-black text-amber-900 flex items-center gap-1.5 text-xs">
                <Briefcase className="w-4 h-4 text-amber-600" /> อาชีพประจำตัว
              </div>
              {career && (
                <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black text-[11px]">
                  {career.emoji} {career.name}
                </span>
              )}
            </div>
            <p className="text-slate-700 font-semibold leading-snug pt-0.5">
              {career ? career.abilitySummary : 'ยังไม่ได้หมุนวงล้อรับอาชีพ'}
            </p>
          </div>

          {/* Financial Overview Grid */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-2">
              <div className="text-[10px] text-slate-500">เงินสด</div>
              <div className={`font-black text-xs ${player.cash < 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                {fmt(player.cash)}
              </div>
            </div>
            <div className="bg-sky-50 border border-sky-200 rounded-2xl p-2">
              <div className="text-[10px] text-slate-500">ทรัพย์สินรวม</div>
              <div className="font-black text-xs text-sky-700">{fmt(netWorth)}</div>
            </div>
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-2">
              <div className="text-[10px] text-slate-500">หนี้ธนาคาร</div>
              <div className="font-black text-xs text-rose-600">{fmt(player.loan)}</div>
            </div>
          </div>

          {/* Bank Deposits & Profit/Loss Summary */}
          <div className="bg-white border-2 border-slate-200 rounded-2xl p-3 space-y-2">
            <div className="flex items-center justify-between">
              <div className="font-black text-slate-900 flex items-center gap-1.5">
                <Landmark className="w-4 h-4 text-amber-500" /> เงินฝากธนาคาร ({fmt(totalDeposited)})
              </div>
              <div className="text-[10px] font-bold flex gap-2">
                <span className="text-emerald-600">ได้ดอก +{fmt(interestEarned)}</span>
                {bankCollapseLoss > 0 && <span className="text-rose-600">ล้ม -{fmt(bankCollapseLoss)}</span>}
              </div>
            </div>

            {activeDeposits.length === 0 ? (
              <div className="text-[11px] text-slate-400">ยังไม่ได้ฝากเงินในธนาคารไหน</div>
            ) : (
              <div className="space-y-1.5">
                {activeDeposits.map(({ bank, amount, collapsed }) => (
                  <div
                    key={bank.id}
                    className="flex items-center justify-between bg-slate-50 rounded-xl px-2.5 py-1.5"
                  >
                    <div className="font-bold text-slate-800">
                      {bank.emoji} {bank.name}{' '}
                      <span className="text-[10px] text-emerald-700">(+{Math.round(bank.interestRate * 100)}%)</span>
                    </div>
                    <div className={`font-black ${collapsed ? 'text-rose-600 line-through' : 'text-emerald-700'}`}>
                      {fmt(amount)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Stock Portfolio & PnL */}
          <div className="bg-white border-2 border-slate-200 rounded-2xl p-3 space-y-2">
            <div className="flex items-center justify-between">
              <div className="font-black text-slate-900 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-emerald-600" /> พอร์ตหุ้น ({fmt(totalStockValue)})
              </div>
              {stockHoldings.length > 0 && (
                <span className={`font-black text-[11px] ${totalStockPnl >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {totalStockPnl >= 0 ? `กำไร +${fmt(totalStockPnl)}` : `ขาดทุน ${fmt(totalStockPnl)}`}
                </span>
              )}
            </div>

            {stockHoldings.length === 0 ? (
              <div className="text-[11px] text-slate-400">ยังไม่ได้ซื้อหุ้นหรือคริปโต</div>
            ) : (
              <div className="space-y-1.5">
                {stockHoldings.map(({ st, shares, avgCost, curPrice, pnl }) => (
                  <div key={st.id} className="flex items-center justify-between bg-slate-50 rounded-xl px-2.5 py-1.5">
                    <div>
                      <div className="font-bold text-slate-800">
                        {st.emoji} {st.symbol} × {shares} หุ้น
                      </div>
                      <div className="text-[10px] text-slate-500">
                        ทุน {fmt(avgCost)} → ปัจจุบัน {fmt(curPrice)}
                      </div>
                    </div>
                    <div className={`font-black text-[11px] ${pnl >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {pnl >= 0 ? `+${fmt(pnl)}` : fmt(pnl)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Owned Businesses */}
          <div className="bg-white border-2 border-slate-200 rounded-2xl p-3 space-y-2">
            <div className="flex items-center justify-between">
              <div className="font-black text-slate-900 flex items-center gap-1.5">
                <Store className="w-4 h-4 text-purple-600" /> ธุรกิจที่เป็นเจ้าของ ({ownedBusinesses.length})
              </div>
              <div className="text-[10px] font-bold text-purple-700">
                +{fmt(bizIncomePerLap)}/รอบ (รับแล้ว {fmt(businessEarned)})
              </div>
            </div>

            {ownedBusinesses.length === 0 ? (
              <div className="text-[11px] text-slate-400">ยังไม่ได้เปิดกิจการส่วนตัว</div>
            ) : (
              <div className="grid grid-cols-2 gap-1.5">
                {ownedBusinesses.map((b) => (
                  <div key={b.id} className="bg-purple-50 border border-purple-200 rounded-xl px-2.5 py-1.5">
                    <div className="font-bold text-purple-950 truncate">
                      {b.emoji} {b.name}
                    </div>
                    <div className="text-[10px] font-bold text-emerald-700">+{fmt(b.incomePerLap)}/รอบ</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Properties & Treasures Summary */}
          <div className="bg-slate-100 rounded-2xl p-3 flex items-center justify-between">
            <div className="font-bold text-slate-700">
              📜 โฉนด {ownedProps.length} แปลง • 🏠 {totalHouses} บ้าน • 🏨 {totalHotels} โรงแรม
            </div>
            <div className="font-black text-amber-700">
              ✨ สมบัติ {player.unlockedTreasures.length}/{REGIONAL_TREASURES.length}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
