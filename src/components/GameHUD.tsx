import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Dices,
  FastForward,
  Handshake,
  HelpCircle,
  Landmark,
  LogOut,
  MapPin,
  Maximize2,
  ReceiptText,
  ScrollText,
  Smile,
  Sparkles,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { BOARD_TILES } from '../data/boardData';
import { useGameStore } from '../store/gameStore';
import { CashTransferOverlay } from './CashTransferOverlay';
import { LedgerModal } from './LedgerModal';
import {
  BankModal,
  BuildPromptModal,
  DeedsWalletModal,
  EventCardModal,
  PurchaseModal,
  TileDeedModal,
  TradeModal,
  TreasuresModal,
} from './Modals';
import { RulesModal } from './RulesModal';

const REACTIONS = [
  { emoji: '😱', text: 'อย่าสร้างโรงแรมนะ!' },
  { emoji: '🤑', text: 'รวยไม่ไหวแล้ว!' },
  { emoji: '🙏', text: 'ขอส่วนลดหน่อย!' },
  { emoji: '😂', text: 'ตกบ้านเราซะงั้น!' },
];

export const GameHUD: React.FC = () => {
  const {
    players,
    currentPlayerIndex,
    phase,
    dice,
    freeParkingPot,
    activeFestival,
    canRollAgain,
    pendingTrade,
    reactions,
    cashPopups,
    toast,
    turnBanner,
    muted,
    roomCode,
    playMode,
    myPlayerId,
    isHost,
    triggerDiceRoll,
    payBail,
    useJailCard,
    respondTrade,
    sendReaction,
    triggerBoardCommand,
    autoFollow,
    toggleAutoFollow,
    toggleMute,
    leaveGame,
    skipDisconnectedTurn,
  } = useGameStore();

  const [openModal, setOpenModal] = useState<'none' | 'bank' | 'deeds' | 'treasures' | 'trade' | 'rules' | 'ledger'>('none');
  const [showReactions, setShowReactions] = useState(false);
  const [topMinimized, setTopMinimized] = useState(false);
  const [dockMinimized, setDockMinimized] = useState(false);
  const [chargePower, setChargePower] = useState(0);
  const holdTimerRef = useRef<number | null>(null);

  const currentPlayer = players[currentPlayerIndex];
  const isHumanTurn = Boolean(
    currentPlayer &&
      !currentPlayer.isAI &&
      (playMode === 'local' || currentPlayer.id === myPlayerId)
  );
  const isNegativeCashBlocked = Boolean(isHumanTurn && phase === 'action' && currentPlayer && currentPlayer.cash < 0);
  const isActivePlayerOffline = Boolean(playMode === 'online' && currentPlayer && currentPlayer.connected === false);

  // Shake-to-Roll mobile accelerometer support
  useEffect(() => {
    let lastShake = 0;
    const handleMotion = (e: DeviceMotionEvent) => {
      const acc = e.accelerationIncludingGravity;
      if (!acc) return;
      const force = Math.abs(acc.x || 0) + Math.abs(acc.y || 0) + Math.abs(acc.z || 0);
      const now = Date.now();
      if (force > 30 && now - lastShake > 1500) {
        lastShake = now;
        const s = useGameStore.getState();
        const cur = s.players[s.currentPlayerIndex];
        if (s.phase === 'idle' && cur && !cur.isAI && (s.playMode === 'local' || cur.id === s.myPlayerId)) {
          s.triggerDiceRoll(1.3);
        }
      }
    };
    window.addEventListener('devicemotion', handleMotion);
    return () => window.removeEventListener('devicemotion', handleMotion);
  }, []);

  const startCharge = () => {
    if (!isHumanTurn || phase !== 'idle') return;
    setChargePower(0.6);
    holdTimerRef.current = window.setInterval(() => {
      setChargePower((p) => Math.min(1.6, p + 0.12));
    }, 60);
  };

  const releaseRoll = () => {
    if (holdTimerRef.current) {
      clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (chargePower > 0) {
      triggerDiceRoll(chargePower);
      setChargePower(0);
    }
  };

  return (
    <>
      {/* Flying Cash / Coin Transfer Overlay */}
      <CashTransferOverlay />

      {/* TOP BAR (Player Wallet Cards + Minimizable + Tap to Zoom to Friend) */}
      <div className="pointer-events-none fixed top-0 left-0 right-0 z-20 p-2 flex flex-col gap-1.5">
        <div className="flex items-start justify-between gap-1.5">
          {topMinimized ? (
            <button
              onClick={() => setTopMinimized(false)}
              className="pointer-events-auto flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/85 border border-white/15 text-white text-xs font-bold backdrop-blur-md shadow"
            >
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: currentPlayer?.color }} />
              <span>ตาของ {currentPlayer?.name}</span>
              <span className="text-amber-300">{currentPlayer?.cash.toLocaleString('th-TH')}฿</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-300" />
            </button>
          ) : (
            <div className="pointer-events-auto flex gap-1.5 overflow-x-auto no-scrollbar flex-1 min-w-0 pr-1">
              {players.map((p, idx) => {
                const active = idx === currentPlayerIndex;
                const tileName = BOARD_TILES[p.position]?.shortName || 'START';
                const offline = playMode === 'online' && p.connected === false;
                return (
                  <button
                    key={p.id}
                    id={`cash-target-${p.id}`}
                    onClick={() => triggerBoardCommand('focus_tile', p.position)}
                    title={`กดเพื่อซูมดูตำแหน่งของ ${p.name}`}
                    className={`text-left px-2.5 py-1 rounded-2xl backdrop-blur-md border transition shrink-0 active:scale-95 ${
                      active
                        ? 'bg-amber-400/95 text-slate-950 border-white shadow-md'
                        : 'bg-slate-900/78 text-white border-white/15'
                    } ${p.bankrupt ? 'opacity-40 line-through' : ''}`}
                  >
                    <div className="flex items-center gap-1 text-[11px] font-bold">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
                      <span className="truncate max-w-[64px]">{p.name}</span>
                      {p.inJail && <span>🚔</span>}
                      {offline && <span className="text-[9px] text-rose-500 font-black">•หลุด</span>}
                    </div>
                    <div className={`text-[11px] font-extrabold leading-tight ${p.cash < 0 ? 'text-rose-500' : ''}`}>
                      {p.cash.toLocaleString('th-TH')}฿
                    </div>
                    <div className={`text-[9px] flex items-center gap-0.5 truncate max-w-[82px] ${active ? 'text-slate-800' : 'text-slate-300'}`}>
                      <MapPin className="w-2.5 h-2.5 shrink-0" /> {tileName}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Compact Utility Buttons */}
          <div className="pointer-events-auto flex items-center gap-1 shrink-0">
            <button
              onClick={() => setTopMinimized((v) => !v)}
              title={topMinimized ? 'แสดงแถบผู้เล่น' : 'ย่อแถบด้านบน'}
              className="p-1.5 rounded-xl bg-slate-900/80 border border-white/15 text-white backdrop-blur-md active:scale-95"
            >
              {topMinimized ? <ChevronDown className="w-4 h-4 text-sky-300" /> : <ChevronUp className="w-4 h-4 text-sky-300" />}
            </button>
            <button
              onClick={() => setOpenModal('rules')}
              title="คู่มือกติกาเกม"
              className="p-1.5 rounded-xl bg-slate-900/80 border border-white/15 text-white backdrop-blur-md active:scale-95"
            >
              <HelpCircle className="w-4 h-4 text-amber-300" />
            </button>
            <button
              onClick={toggleMute}
              title="เปิด/ปิดเสียง"
              className="p-1.5 rounded-xl bg-slate-900/80 border border-white/15 text-white backdrop-blur-md active:scale-95"
            >
              {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
            </button>
            <button
              onClick={leaveGame}
              title="ออกจากเกม"
              className="p-1.5 rounded-xl bg-slate-900/80 border border-white/15 text-white backdrop-blur-md active:scale-95"
            >
              <LogOut className="w-4 h-4 text-slate-300" />
            </button>
          </div>
        </div>

        {/* Ultra-slim Status Row */}
        {!topMinimized && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <div className="px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-400/35 text-emerald-200 text-[10px] font-bold backdrop-blur-md shrink-0">
              🅿️ กองกลาง {freeParkingPot.toLocaleString('th-TH')}฿
            </div>
            {roomCode && (
              <div className="px-2 py-0.5 rounded-full bg-indigo-950/80 border border-indigo-400/35 text-indigo-200 text-[10px] font-bold backdrop-blur-md shrink-0">
                ห้อง #{roomCode}
              </div>
            )}
            {activeFestival && (
              <div className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-rose-500 text-white text-[10px] font-extrabold shadow shrink-0">
                {activeFestival.emoji} {activeFestival.name}
              </div>
            )}
          </div>
        )}

        {/* Turn Banner (when it's your turn or double roll!) */}
        {turnBanner && (
          <div
            key={turnBanner.id}
            className="self-center px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 text-xs font-black shadow-xl border-2 border-white animate-bounce"
          >
            {turnBanner.text}
          </div>
        )}

        {/* Auto-fading Toast */}
        {toast && !turnBanner && (
          <div
            key={toast.id}
            className="self-center px-3.5 py-1 rounded-full bg-slate-950/85 border border-amber-300/50 text-amber-100 text-[11px] font-semibold shadow-lg backdrop-blur-md max-w-[92%] text-center"
          >
            {toast.emoji} {toast.text}
          </div>
        )}
      </div>

      {/* Floating Compact One-Thumb 2D Zoom Controls */}
      <div className="pointer-events-auto fixed right-2 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-1 bg-slate-900/70 backdrop-blur-md border border-white/15 p-1 rounded-2xl shadow-lg">
        <button
          onClick={() => triggerBoardCommand('zoom_in')}
          title="ซูมเข้าใกล้"
          className="w-8 h-8 rounded-xl bg-white/10 active:scale-90 text-white flex items-center justify-center"
        >
          <ZoomIn className="w-4 h-4 text-amber-300" />
        </button>
        <button
          onClick={() => triggerBoardCommand('zoom_out')}
          title="ซูมออก"
          className="w-8 h-8 rounded-xl bg-white/10 active:scale-90 text-white flex items-center justify-center"
        >
          <ZoomOut className="w-4 h-4 text-amber-300" />
        </button>
        <button
          onClick={() => triggerBoardCommand('reset')}
          title="ดูทั้งกระดาน"
          className="w-8 h-8 rounded-xl bg-white/10 active:scale-90 text-white flex items-center justify-center"
        >
          <Maximize2 className="w-3.5 h-3.5 text-emerald-300" />
        </button>
        <button
          onClick={toggleAutoFollow}
          title={autoFollow ? 'กำลังตามคนเดิน (กดเพื่อปิด)' : 'เปิดโหมดตามคนเดินอัตโนมัติ'}
          className={`w-8 h-8 rounded-xl active:scale-90 flex items-center justify-center transition ${
            autoFollow ? 'bg-amber-400 text-slate-950 shadow' : 'bg-white/10 text-slate-300'
          }`}
        >
          <Camera className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Floating Cash Popups (+20,000฿ / -15,000฿) */}
      {cashPopups.length > 0 && (
        <div className="pointer-events-none fixed left-1/2 top-1/3 -translate-x-1/2 z-30 flex flex-col items-center gap-1.5">
          {cashPopups.map((cp) => {
            const isGain = cp.amount > 0;
            return (
              <div
                key={cp.id}
                className={`animate-float-cash px-4 py-1.5 rounded-full font-black text-sm shadow-2xl border-2 whitespace-nowrap ${
                  isGain
                    ? 'bg-emerald-500 text-white border-emerald-200'
                    : 'bg-rose-500 text-white border-rose-200'
                }`}
              >
                {isGain ? '🤑 +' : '💸 '}
                {cp.amount.toLocaleString('th-TH')}฿
                <span className="text-xs font-bold opacity-90 ml-1.5">({cp.playerName})</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Auto-fading Reaction Bubbles */}
      {reactions.length > 0 && (
        <div className="pointer-events-none fixed left-2.5 top-24 z-20 flex flex-col gap-1 items-start max-w-[75%]">
          {reactions.slice(0, 2).map((r) => (
            <div
              key={r.id}
              className="px-2.5 py-1 rounded-2xl bg-white/95 text-slate-900 text-[11px] font-bold shadow-lg flex items-center gap-1.5 border border-amber-300"
            >
              <span className="text-sm">{r.emoji}</span>
              <span className="truncate">{r.playerName}: {r.text}</span>
            </div>
          ))}
        </div>
      )}

      {/* Incoming Trade Notification */}
      {pendingTrade && (playMode === 'local' || pendingTrade.toPlayerId === myPlayerId) && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-30 w-[90%] max-w-sm bg-white text-slate-900 rounded-2xl p-3.5 shadow-2xl border-2 border-blue-400 space-y-2">
          <div className="font-extrabold text-sm">🤝 มีข้อเสนอแลกเปลี่ยนใหม่!</div>
          <p className="text-xs text-slate-600">
            เสนอเงิน {pendingTrade.offerCash.toLocaleString()}฿ + {pendingTrade.offerTileIds.length} โฉนด
            แลกกับเงิน {pendingTrade.requestCash.toLocaleString()}฿ + {pendingTrade.requestTileIds.length} โฉนด
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => respondTrade(false)} className="py-2 rounded-xl bg-slate-200 font-bold text-xs">
              ปฏิเสธ
            </button>
            <button onClick={() => respondTrade(true)} className="py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs">
              ตกลงแลกเลย!
            </button>
          </div>
        </div>
      )}

      {/* BOTTOM MINIMIZABLE DOCK (Auto-Turn: No End Turn Button!) */}
      <div className="pointer-events-none fixed bottom-0 left-0 right-0 z-20 p-2.5 flex flex-col items-center">
        <div className="w-full max-w-md flex flex-col gap-1.5">
          {showReactions && !dockMinimized && (
            <div className="pointer-events-auto grid grid-cols-2 gap-1.5 bg-slate-900/95 p-2 rounded-2xl border border-white/15 shadow-xl">
              {REACTIONS.map((r) => (
                <button
                  key={r.text}
                  onClick={() => {
                    sendReaction(r.emoji, r.text);
                    setShowReactions(false);
                  }}
                  className="px-2.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <span className="text-base">{r.emoji}</span> {r.text}
                </button>
              ))}
            </div>
          )}

          {/* Minimize / Expand Handle */}
          <div className="flex justify-center">
            <button
              onClick={() => setDockMinimized((v) => !v)}
              className="pointer-events-auto px-3.5 py-0.5 rounded-full bg-slate-900/80 border border-white/15 text-[10px] font-bold text-slate-200 flex items-center gap-1 backdrop-blur-md shadow"
            >
              {dockMinimized ? (
                <>
                  <ChevronUp className="w-3 h-3 text-amber-300" /> เปิดเมนู
                </>
              ) : (
                <>
                  <ChevronDown className="w-3 h-3 text-slate-300" /> ย่อเมนูดูเต็มจอ
                </>
              )}
            </button>
          </div>

          <div className="pointer-events-auto bg-slate-900/88 backdrop-blur-xl border border-white/15 rounded-3xl p-2.5 shadow-2xl space-y-2">
            {/* Jail Quick Actions */}
            {!dockMinimized && isHumanTurn && phase === 'idle' && currentPlayer?.inJail && (
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={payBail}
                  disabled={currentPlayer.cash < 5000}
                  className="py-2 rounded-xl bg-amber-500 disabled:opacity-40 text-slate-950 font-bold text-xs"
                >
                  จ่ายประกัน 5,000฿
                </button>
                <button
                  onClick={useJailCard}
                  disabled={currentPlayer.getOutOfJailCards <= 0}
                  className="py-2 rounded-xl bg-emerald-500 disabled:opacity-40 text-slate-950 font-bold text-xs"
                >
                  ใช้บัตร VIP ({currentPlayer.getOutOfJailCards})
                </button>
              </div>
            )}

            {/* Host Rescue Button if active player disconnected */}
            {isActivePlayerOffline && isHost && (
              <button
                onClick={skipDisconnectedTurn}
                className="w-full py-2 rounded-xl bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow"
              >
                <FastForward className="w-3.5 h-3.5" /> {currentPlayer?.name} เน็ตหลุด — กดข้ามตาชั่วคราว
              </button>
            )}

            {/* Primary Auto-Turn Roll Bar */}
            <div className="flex items-center gap-2">
              {phase === 'idle' && (
                <button
                  onPointerDown={startCharge}
                  onPointerUp={releaseRoll}
                  onPointerCancel={releaseRoll}
                  disabled={!isHumanTurn}
                  className="touch-none flex-1 py-2.5 sm:py-3 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-500 disabled:opacity-50 text-slate-950 font-extrabold text-sm shadow-lg shadow-amber-500/25 active:scale-95 transition flex items-center justify-center gap-2 relative overflow-hidden"
                >
                  {chargePower > 0 && (
                    <div
                      className="absolute inset-y-0 left-0 bg-white/35 transition-all"
                      style={{ width: `${((chargePower - 0.6) / 1.0) * 100}%` }}
                    />
                  )}
                  <Dices className="w-5 h-5 relative z-10 shrink-0" />
                  <span className="relative z-10 truncate">
                    {!isHumanTurn
                      ? `รอ ${currentPlayer?.name} ทอยลูกเต๋า...`
                      : chargePower > 0
                        ? 'ปล่อยนิ้วเพื่อทอยเลย!'
                        : 'แตะ / เขย่าเพื่อทอยลูกเต๋า!'}
                  </span>
                </button>
              )}

              {(phase === 'rolling' || phase === 'moving') && (
                <div className="flex-1 py-2.5 rounded-2xl bg-slate-800 text-amber-300 font-extrabold text-xs sm:text-sm text-center animate-pulse">
                  {phase === 'rolling' ? '🎲 กำลังทอยลูกเต๋า...' : `🏃 กำลังเดิน ${dice[0] + dice[1]} ช่อง...`}
                </div>
              )}

              {phase === 'action' && isNegativeCashBlocked && (
                <button
                  onClick={() => setOpenModal('bank')}
                  className="flex-1 py-2.5 rounded-2xl bg-rose-600 text-white font-extrabold text-xs sm:text-sm shadow-lg animate-pulse"
                >
                  ⚠️ เงินติดลบ! กดเปิดธนาคารเพื่อกู้/จำนอง
                </button>
              )}

              {phase === 'action' && !isNegativeCashBlocked && (
                <div className="flex-1 py-2.5 rounded-2xl bg-slate-800/90 text-emerald-300 font-bold text-xs text-center">
                  {canRollAgain && !currentPlayer?.inJail
                    ? '✨ ออกเบิ้ล! กำลังเตรียมทอยต่อ...'
                    : '⏳ กำลังสลับตาอัตโนมัติ...'}
                </div>
              )}
            </div>

            {/* 6-Button Compact Quick Drawer (including Personal Ledger!) */}
            {!dockMinimized && (
              <div className="grid grid-cols-6 gap-1">
                <button
                  onClick={() => setOpenModal('deeds')}
                  className="py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white flex flex-col items-center gap-0.5 text-[9.5px] font-semibold"
                >
                  <ScrollText className="w-4 h-4 text-emerald-300" />
                  โฉนด
                </button>
                <button
                  onClick={() => setOpenModal('bank')}
                  className="py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white flex flex-col items-center gap-0.5 text-[9.5px] font-semibold"
                >
                  <Landmark className="w-4 h-4 text-amber-300" />
                  ธนาคาร
                </button>
                <button
                  onClick={() => setOpenModal('ledger')}
                  className="py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white flex flex-col items-center gap-0.5 text-[9.5px] font-semibold"
                >
                  <ReceiptText className="w-4 h-4 text-teal-300" />
                  บัญชี
                </button>
                <button
                  onClick={() => setOpenModal('treasures')}
                  className="py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white flex flex-col items-center gap-0.5 text-[9.5px] font-semibold"
                >
                  <Sparkles className="w-4 h-4 text-yellow-300" />
                  สมบัติ
                </button>
                <button
                  onClick={() => setOpenModal('trade')}
                  className="py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white flex flex-col items-center gap-0.5 text-[9.5px] font-semibold"
                >
                  <Handshake className="w-4 h-4 text-sky-300" />
                  แลก
                </button>
                <button
                  onClick={() => setShowReactions((v) => !v)}
                  className="py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white flex flex-col items-center gap-0.5 text-[9.5px] font-semibold"
                >
                  <Smile className="w-4 h-4 text-pink-300" />
                  แซว
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <PurchaseModal />
      <BuildPromptModal />
      <EventCardModal />
      <TileDeedModal />
      <BankModal open={openModal === 'bank'} onClose={() => setOpenModal('none')} />
      <DeedsWalletModal open={openModal === 'deeds'} onClose={() => setOpenModal('none')} />
      <LedgerModal open={openModal === 'ledger'} onClose={() => setOpenModal('none')} />
      <TreasuresModal open={openModal === 'treasures'} onClose={() => setOpenModal('none')} />
      <TradeModal open={openModal === 'trade'} onClose={() => setOpenModal('none')} />
      <RulesModal open={openModal === 'rules'} onClose={() => setOpenModal('none')} />
    </>
  );
};
