import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Dices,
  Handshake,
  Landmark,
  LogOut,
  Maximize2,
  ScrollText,
  Smile,
  Sparkles,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import {
  BankModal,
  DeedsWalletModal,
  EventCardModal,
  PurchaseModal,
  TileDeedModal,
  TradeModal,
  TreasuresModal,
} from './Modals';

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
    pendingPurchase,
    activeCard,
    pendingTrade,
    logs,
    reactions,
    toast,
    cameraMode,
    muted,
    roomCode,
    playMode,
    myPlayerId,
    triggerDiceRoll,
    endTurn,
    payBail,
    useJailCard,
    respondTrade,
    sendReaction,
    toggleCameraMode,
    triggerCameraCommand,
    toggleMute,
    leaveGame,
  } = useGameStore();

  const [openModal, setOpenModal] = useState<'none' | 'bank' | 'deeds' | 'treasures' | 'trade'>('none');
  const [showReactions, setShowReactions] = useState(false);
  const [chargePower, setChargePower] = useState(0);
  const holdTimerRef = useRef<number | null>(null);

  const currentPlayer = players[currentPlayerIndex];
  const isHumanTurn = Boolean(
    currentPlayer &&
      !currentPlayer.isAI &&
      (playMode === 'local' || currentPlayer.id === myPlayerId)
  );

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
        if (s.phase === 'idle' && cur && !cur.isAI) {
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
      {/* TOP BAR (Players + Free Parking Pot + Quick Controls) */}
      <div className="pointer-events-none fixed top-0 left-0 right-0 z-20 p-2.5 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          {/* Player Strip */}
          <div className="pointer-events-auto flex gap-1.5 overflow-x-auto no-scrollbar max-w-[74%]">
            {players.map((p, idx) => {
              const active = idx === currentPlayerIndex;
              return (
                <div
                  key={p.id}
                  className={`px-2.5 py-1.5 rounded-2xl backdrop-blur-md border transition shrink-0 ${
                    active
                      ? 'bg-amber-400/95 text-slate-950 border-white shadow-lg scale-[1.03]'
                      : 'bg-slate-900/75 text-white border-white/15'
                  } ${p.bankrupt ? 'opacity-40 line-through' : ''}`}
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-bold">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
                    <span className="truncate max-w-[68px]">{p.name}</span>
                    {p.inJail && <span>🚔</span>}
                  </div>
                  <div className={`text-xs font-extrabold ${p.cash < 0 ? 'text-rose-500' : ''}`}>
                    {p.cash.toLocaleString('th-TH')}฿
                  </div>
                  {p.loan > 0 && (
                    <div className="text-[9px] font-bold text-rose-500">หนี้ {p.loan / 1000}K</div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Utility Buttons */}
          <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
            <button
              onClick={toggleCameraMode}
              title="สลับมุมกล้อง"
              className="p-2 rounded-xl bg-slate-900/80 border border-white/15 text-white backdrop-blur-md active:scale-95"
            >
              <Camera className="w-4 h-4 text-amber-300" />
            </button>
            <button
              onClick={toggleMute}
              title="เปิด/ปิดเสียง"
              className="p-2 rounded-xl bg-slate-900/80 border border-white/15 text-white backdrop-blur-md active:scale-95"
            >
              {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
            </button>
            <button
              onClick={leaveGame}
              title="ออกจากเกม"
              className="p-2 rounded-xl bg-slate-900/80 border border-white/15 text-white backdrop-blur-md active:scale-95"
            >
              <LogOut className="w-4 h-4 text-slate-300" />
            </button>
          </div>
        </div>

        {/* Status Chips: Free Parking Pot, Room Code, Festival Banner */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold backdrop-blur-md">
            🅿️ กองกลาง: {freeParkingPot.toLocaleString('th-TH')}฿
          </div>
          {roomCode && (
            <div className="px-2.5 py-1 rounded-full bg-indigo-950/80 border border-indigo-400/40 text-indigo-200 text-[11px] font-bold backdrop-blur-md">
              ห้อง #{roomCode}
            </div>
          )}
          <div className="px-2.5 py-1 rounded-full bg-slate-900/75 border border-white/15 text-slate-200 text-[11px] font-medium backdrop-blur-md">
            {cameraMode === 'follow' ? '🎥 ตามตัวหมาก' : '🗺️ ดูทั้งกระดาน'}
          </div>
          {activeFestival && (
            <div className="px-3 py-1 rounded-full bg-gradient-to-r from-amber-500 to-rose-500 text-white text-[11px] font-extrabold shadow-lg animate-pulse">
              {activeFestival.emoji} {activeFestival.name} ({activeFestival.turnsRemaining} รอบ)
            </div>
          )}
        </div>

        {/* Floating Toast */}
        {toast && (
          <div
            key={toast.id}
            className="self-center mt-1 px-4 py-1.5 rounded-full bg-slate-950/85 border border-amber-300/50 text-amber-100 text-xs font-semibold shadow-xl backdrop-blur-md max-w-[92%] text-center"
          >
            {toast.emoji} {toast.text}
          </div>
        )}
      </div>

      {/* Floating One-Thumb 3D Zoom & Reset Controls */}
      <div className="pointer-events-auto fixed right-2.5 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-1.5 bg-slate-900/75 backdrop-blur-md border border-white/15 p-1.5 rounded-2xl shadow-xl">
        <button
          onClick={() => triggerCameraCommand('zoom_in')}
          title="ซูมเข้า"
          className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 active:scale-90 text-white flex items-center justify-center transition"
        >
          <ZoomIn className="w-4 h-4 text-amber-300" />
        </button>
        <button
          onClick={() => triggerCameraCommand('zoom_out')}
          title="ซูมออก"
          className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 active:scale-90 text-white flex items-center justify-center transition"
        >
          <ZoomOut className="w-4 h-4 text-amber-300" />
        </button>
        <button
          onClick={() => triggerCameraCommand('reset')}
          title="ดูทั้งกระดาน"
          className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 active:scale-90 text-white flex items-center justify-center transition"
        >
          <Maximize2 className="w-4 h-4 text-emerald-300" />
        </button>
      </div>

      {/* Floating Reaction Bubbles */}
      {reactions.length > 0 && (
        <div className="pointer-events-none fixed right-3 top-28 z-20 flex flex-col gap-1.5 items-end">
          {reactions.slice(0, 3).map((r) => (
            <div
              key={r.id}
              className="px-3 py-1.5 rounded-2xl bg-white/90 text-slate-900 text-xs font-bold shadow-lg flex items-center gap-1.5"
            >
              <span className="text-base">{r.emoji}</span>
              <span>{r.playerName}: {r.text}</span>
            </div>
          ))}
        </div>
      )}

      {/* Incoming Trade Notification (only shown to recipient in online mode) */}
      {pendingTrade && (playMode === 'local' || pendingTrade.toPlayerId === myPlayerId) && (
        <div className="fixed top-28 left-1/2 -translate-x-1/2 z-30 w-[92%] max-w-sm bg-white text-slate-900 rounded-2xl p-4 shadow-2xl border-2 border-blue-400 space-y-2">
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

      {/* BOTTOM ONE-HANDED DOCK (Portrait) / RIGHT COMPACT PANEL (Landscape) */}
      <div className="pointer-events-none fixed bottom-0 left-0 right-0 md:left-auto md:w-80 z-20 p-3 flex flex-col gap-2">
        {/* Latest log line */}
        {logs[0] && (
          <div className="px-3 py-1.5 rounded-xl bg-slate-950/70 backdrop-blur-md border border-white/10 text-[11px] text-slate-200 truncate">
            {logs[0].emoji} {logs[0].text}
          </div>
        )}

        {/* Reaction Picker Popup */}
        {showReactions && (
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

        {/* Main Action Card */}
        <div className="pointer-events-auto bg-slate-900/88 backdrop-blur-xl border border-white/15 rounded-3xl p-3 shadow-2xl space-y-2.5">
          {/* Jail Quick Actions */}
          {isHumanTurn && phase === 'idle' && currentPlayer?.inJail && (
            <div className="grid grid-cols-2 gap-2">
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

          {/* Primary Roll / End Turn Button */}
          <div className="flex items-center gap-2">
            {phase === 'idle' && (
              <button
                onPointerDown={startCharge}
                onPointerUp={releaseRoll}
                onPointerCancel={releaseRoll}
                disabled={!isHumanTurn}
                className="touch-none flex-1 py-3 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-500 disabled:opacity-50 text-slate-950 font-extrabold text-sm sm:text-base shadow-lg shadow-amber-500/25 active:scale-95 transition flex items-center justify-center gap-2 relative overflow-hidden"
              >
                {chargePower > 0 && (
                  <div
                    className="absolute inset-y-0 left-0 bg-white/35 transition-all"
                    style={{ width: `${((chargePower - 0.6) / 1.0) * 100}%` }}
                  />
                )}
                <Dices className="w-5 h-5 relative z-10" />
                <span className="relative z-10">
                  {!isHumanTurn
                    ? `รอ ${currentPlayer?.name} ทอย...`
                    : chargePower > 0
                      ? 'ปล่อยนิ้วเพื่อโยนลูกเต๋า!'
                      : 'กดค้าง / เขย่าเพื่อทอยลูกเต๋า 3D'}
                </span>
              </button>
            )}

            {(phase === 'rolling' || phase === 'moving') && (
              <div className="flex-1 py-3.5 rounded-2xl bg-slate-800 text-amber-300 font-extrabold text-sm text-center animate-pulse">
                {phase === 'rolling' ? '🎲 ลูกเต๋า 3D กำลังกลิ้ง...' : `🏃 กำลังเดิน ${dice[0] + dice[1]} ช่อง...`}
              </div>
            )}

            {phase === 'action' && (
              <button
                onClick={endTurn}
                disabled={!isHumanTurn || Boolean(pendingPurchase) || Boolean(activeCard)}
                className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 disabled:opacity-50 text-slate-950 font-extrabold text-base shadow-lg active:scale-95 transition"
              >
                {canRollAgain && !currentPlayer?.inJail ? '✨ ทอยเบิ้ลอีกรอบ!' : 'จบตา (ส่งต่อเพื่อน) ➡️'}
              </button>
            )}
          </div>

          {/* Quick Drawer Buttons */}
          <div className="grid grid-cols-5 gap-1.5">
            <button
              onClick={() => setOpenModal('deeds')}
              className="py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white flex flex-col items-center gap-0.5 text-[10px] font-semibold"
            >
              <ScrollText className="w-4 h-4 text-emerald-300" />
              โฉนด
            </button>
            <button
              onClick={() => setOpenModal('bank')}
              className="py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white flex flex-col items-center gap-0.5 text-[10px] font-semibold"
            >
              <Landmark className="w-4 h-4 text-amber-300" />
              ธนาคาร
            </button>
            <button
              onClick={() => setOpenModal('treasures')}
              className="py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white flex flex-col items-center gap-0.5 text-[10px] font-semibold"
            >
              <Sparkles className="w-4 h-4 text-yellow-300" />
              สมบัติ
            </button>
            <button
              onClick={() => setOpenModal('trade')}
              className="py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white flex flex-col items-center gap-0.5 text-[10px] font-semibold"
            >
              <Handshake className="w-4 h-4 text-sky-300" />
              แลกโฉนด
            </button>
            <button
              onClick={() => setShowReactions((v) => !v)}
              className="py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white flex flex-col items-center gap-0.5 text-[10px] font-semibold"
            >
              <Smile className="w-4 h-4 text-pink-300" />
              แซวเพื่อน
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <PurchaseModal />
      <EventCardModal />
      <TileDeedModal />
      <BankModal open={openModal === 'bank'} onClose={() => setOpenModal('none')} />
      <DeedsWalletModal open={openModal === 'deeds'} onClose={() => setOpenModal('none')} />
      <TreasuresModal open={openModal === 'treasures'} onClose={() => setOpenModal('none')} />
      <TradeModal open={openModal === 'trade'} onClose={() => setOpenModal('none')} />
    </>
  );
};
