import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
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
import { getCareerById } from '../data/careersData';
import { useGameStore } from '../store/gameStore';
import { fmtBaht } from '../utils/format';
import { BankruptcyModal } from './BankruptcyModal';
import { CashTransferOverlay } from './CashTransferOverlay';
import { ChibiAvatar } from './ChibiAvatar';
import { ElectionModal } from './ElectionModal';
import { EndgameVoteModal } from './EndgameVoteModal';
import { FinanceModal } from './FinanceModal';
import { HiLoModal } from './HiLoModal';
import { KangModal } from './KangModal';
import { LedgerModal } from './LedgerModal';
import { PlayerProfileModal } from './PlayerProfileModal';
import {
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
    properties,
    currentPlayerIndex,
    roundNumber,
    turnCount,
    nextEndgameVoteTurn,
    phase,
    dice,
    activeFestival,
    activePolicy,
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
    autoFollow,
    triggerDiceRoll,
    payBail,
    useJailCard,
    respondTrade,
    sendReaction,
    triggerBoardCommand,
    toggleAutoFollow,
    toggleMute,
    leaveGame,
    skipDisconnectedTurn,
    toggleMyAutoPlay,
  } = useGameStore();

  const [openModal, setOpenModal] = useState<'none' | 'bank' | 'deeds' | 'treasures' | 'trade' | 'rules' | 'ledger' | 'crisis'>('none');
  const [profilePlayerId, setProfilePlayerId] = useState<string | null>(null);
  const [showReactions, setShowReactions] = useState(false);
  const [topMinimized, setTopMinimized] = useState(false);
  const [dockMinimized, setDockMinimized] = useState(false);
  const [chargePower, setChargePower] = useState(0);
  const holdTimerRef = useRef<number | null>(null);

  const currentPlayer = players[currentPlayerIndex];
  const myPlayer =
    playMode === 'online'
      ? players.find((p) => p.id === myPlayerId)
      : currentPlayer && !currentPlayer.isAI
        ? currentPlayer
        : players.find((p) => !p.isAI);
  const isHumanTurn = Boolean(
    currentPlayer &&
      !currentPlayer.isAI &&
      !currentPlayer.autoPlay &&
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

      {/* TOP BAR: Glossy Colorful Chibi Player Cards */}
      <div className="pointer-events-none fixed top-0 left-0 right-0 z-20 p-2 flex flex-col gap-1.5">
        <div className="flex items-start justify-between gap-1.5">
          {topMinimized ? (
            <button
              onClick={() => setTopMinimized(false)}
              className="pointer-events-auto flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 border-2 border-sky-400 text-slate-900 text-[11px] font-extrabold shadow-md"
            >
              {currentPlayer && <ChibiAvatar token={currentPlayer.token} color={currentPlayer.color} size={20} />}
              <span>{currentPlayer?.name}</span>
              <span className="text-emerald-700">{fmtBaht(currentPlayer?.cash ?? 0)}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
            </button>
          ) : (
            <div className="pointer-events-auto flex gap-1 overflow-x-auto no-scrollbar flex-1 min-w-0 pr-1">
              {players.map((p, idx) => {
                const active = idx === currentPlayerIndex;
                const tileName = BOARD_TILES[p.position]?.shortName || 'START';
                const offline = playMode === 'online' && p.connected === false;
                const ownedCount = Object.values(properties).filter((pr) => pr.ownerId === p.id).length;
                const career = getCareerById(p.careerId);

                return (
                  <button
                    key={p.id}
                    id={`cash-target-${p.id}`}
                    onClick={() => setProfilePlayerId(p.id)}
                    title={career ? `แตะดูโปรไฟล์ & ${career.emoji} ${career.name}` : `แตะดูโปรไฟล์ ${p.name}`}
                    style={{ borderColor: active ? '#FACC15' : p.color }}
                    className={`flex items-center gap-1 px-1.5 py-0.5 rounded-xl bg-white/95 border-2 shadow-sm shrink-0 active:scale-95 ${
                      active ? 'ring-2 ring-amber-400' : ''
                    } ${p.bankrupt ? 'opacity-45 grayscale' : ''}`}
                  >
                    <ChibiAvatar token={p.token} color={p.color} size={24} className="shrink-0" />
                    <div className="text-left min-w-0">
                      <div className="flex items-center gap-0.5 text-[9px] font-black text-slate-900 leading-none">
                        <span
                          className="px-1 py-[1px] rounded-full text-white truncate max-w-[46px]"
                          style={{ backgroundColor: p.color }}
                        >
                          {p.name}
                        </span>
                        {career && <span className="text-[10px]">{career.emoji}</span>}
                        {p.autoPlay && <span className="text-[8px]">🤖</span>}
                        {p.inJail && <span className="text-[9px]">🚔</span>}
                        {offline && <span className="text-[8px] text-rose-600">หลุด</span>}
                      </div>
                      <div className="flex items-center gap-1 mt-0.5 leading-none">
                        <span className={`text-[10.5px] font-black ${p.cash < 0 ? 'text-rose-600' : 'text-slate-900'}`}>
                          {fmtBaht(p.cash)}
                        </span>
                        <span className="text-[8.5px] font-bold text-slate-500">🏠{ownedCount}</span>
                      </div>
                      <div className="flex items-center text-[8px] font-bold text-sky-700 leading-none mt-0.5 truncate max-w-[74px]">
                        <MapPin className="w-2 h-2 shrink-0" />
                        {tileName}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Glossy Top-Right Utility Buttons */}
          <div className="pointer-events-auto flex items-center gap-1 shrink-0">
            <div className="hidden sm:flex items-center px-2.5 py-1 rounded-xl bg-slate-900/80 border-2 border-white/60 text-white text-[11px] font-black shadow">
              รอบ {roundNumber}
            </div>
            {myPlayer && !myPlayer.isAI && (
              <button
                onClick={toggleMyAutoPlay}
                title={myPlayer.autoPlay ? 'ปิดโหมดเล่นอัตโนมัติ' : 'เปิดโหมดเล่นอัตโนมัติ (AUTO)'}
                className={`px-2 py-1.5 rounded-xl border-2 text-[10px] font-black flex items-center gap-1 shadow active:scale-95 transition ${
                  myPlayer.autoPlay
                    ? 'bg-indigo-600 border-amber-300 text-amber-200 animate-pulse'
                    : 'bg-white/95 border-indigo-300 text-indigo-700'
                }`}
              >
                <Bot className="w-3.5 h-3.5" />
                <span>AUTO</span>
              </button>
            )}
            <button
              onClick={() => setTopMinimized((v) => !v)}
              title={topMinimized ? 'แสดงแถบผู้เล่น' : 'ย่อแถบด้านบน'}
              className="p-1.5 rounded-xl bg-white/95 border-2 border-sky-400 text-sky-700 shadow active:scale-95"
            >
              {topMinimized ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setOpenModal('rules')}
              title="คู่มือกติกาเกม"
              className="p-1.5 rounded-xl bg-amber-400 border-2 border-white text-slate-950 shadow active:scale-95"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
            <button
              onClick={toggleMute}
              title="เปิด/ปิดเสียง"
              className="p-1.5 rounded-xl bg-white/95 border-2 border-emerald-400 text-emerald-700 shadow active:scale-95"
            >
              {muted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              onClick={leaveGame}
              title="ออกจากเกม"
              className="p-1.5 rounded-xl bg-white/95 border-2 border-slate-300 text-slate-700 shadow active:scale-95"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Slim Room / Festival / Policy / Inflation Pills */}
        {!topMinimized && (
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            <div className="px-2 py-0.5 rounded-full bg-slate-900/85 border border-white/40 text-white text-[9.5px] font-black shrink-0">
              รอบ {roundNumber} • ตา {turnCount}/{nextEndgameVoteTurn}
            </div>
            {roundNumber >= 10 && (
              <div className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[9.5px] font-black shrink-0">
                📈 เงินเฟ้อ +{Math.floor((roundNumber - 5) / 5) * 10}%
              </div>
            )}
            {roomCode && (
              <div className="px-2 py-0.5 rounded-full bg-indigo-600 border border-white text-white text-[9.5px] font-extrabold shrink-0">
                ห้อง #{roomCode}
              </div>
            )}
            {activePolicy && (
              <div className="px-2 py-0.5 rounded-full bg-slate-900 border border-amber-300 text-amber-200 text-[9.5px] font-extrabold shrink-0">
                🗳️ {activePolicy.emoji} {activePolicy.description}
              </div>
            )}
            {activeFestival && (
              <div className="px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-rose-500 border border-white text-white text-[9.5px] font-extrabold shrink-0">
                {activeFestival.emoji} {activeFestival.name}
              </div>
            )}
          </div>
        )}

        {/* Turn Banner */}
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
            className="self-center px-3.5 py-1 rounded-full bg-slate-900/90 border-2 border-amber-300 text-amber-100 text-[11px] font-bold shadow-lg max-w-[92%] text-center"
          >
            {toast.emoji} {toast.text}
          </div>
        )}
      </div>

      {/* Floating Compact One-Thumb Camera Controls (no heavy backdrop-blur for 60fps) */}
      <div className="pointer-events-auto fixed right-2 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-1 bg-white/95 border-2 border-white p-1 rounded-2xl shadow-lg">
        <button
          onClick={() => triggerBoardCommand('zoom_in')}
          title="ซูมเข้าใกล้"
          className="w-8 h-8 rounded-xl bg-sky-100 active:scale-90 text-sky-800 flex items-center justify-center"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={() => triggerBoardCommand('zoom_out')}
          title="ซูมออก"
          className="w-8 h-8 rounded-xl bg-sky-100 active:scale-90 text-sky-800 flex items-center justify-center"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={() => triggerBoardCommand('reset')}
          title="ดูทั้งกระดาน"
          className="w-8 h-8 rounded-xl bg-emerald-100 active:scale-90 text-emerald-800 flex items-center justify-center"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={toggleAutoFollow}
          title={autoFollow ? 'กำลังตามคนเดิน (กดเพื่อปิด)' : 'เปิดโหมดตามคนเดิน'}
          className={`w-8 h-8 rounded-xl active:scale-90 flex items-center justify-center transition ${
            autoFollow ? 'bg-amber-400 text-slate-950 shadow' : 'bg-slate-100 text-slate-500'
          }`}
        >
          <Camera className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Floating Cash Popups */}
      {cashPopups.length > 0 && (
        <div className="pointer-events-none fixed left-1/2 top-1/3 -translate-x-1/2 z-30 flex flex-col items-center gap-1.5">
          {cashPopups.map((cp) => {
            const isGain = cp.amount > 0;
            return (
              <div
                key={cp.id}
                className={`animate-float-cash px-4 py-1.5 rounded-full font-black text-sm shadow-2xl border-2 whitespace-nowrap ${
                  isGain
                    ? 'bg-emerald-500 text-white border-white'
                    : 'bg-rose-500 text-white border-white'
                }`}
              >
                {isGain ? '🤑 +' : '💸 '}
                {fmtBaht(Math.abs(cp.amount))}
                <span className="text-xs font-bold opacity-95 ml-1.5">({cp.playerName})</span>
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
              className="px-3 py-1 rounded-2xl bg-white/95 text-slate-900 text-xs font-extrabold shadow-lg flex items-center gap-1.5 border-2 border-amber-400"
            >
              <span className="text-base">{r.emoji}</span>
              <span className="truncate">{r.playerName}: {r.text}</span>
            </div>
          ))}
        </div>
      )}

      {/* Incoming Trade Notification */}
      {pendingTrade && (playMode === 'local' || pendingTrade.toPlayerId === myPlayerId) && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-30 w-[90%] max-w-sm bg-white text-slate-900 rounded-3xl p-4 shadow-2xl border-4 border-sky-400 space-y-2">
          <div className="font-black text-sm">🤝 มีข้อเสนอแลกเปลี่ยนใหม่!</div>
          <p className="text-xs text-slate-600">
            เสนอเงิน {fmtBaht(pendingTrade.offerCash)} + {pendingTrade.offerTileIds.length} โฉนด
            แลกกับเงิน {fmtBaht(pendingTrade.requestCash)} + {pendingTrade.requestTileIds.length} โฉนด
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => respondTrade(false)} className="py-2 rounded-xl bg-slate-200 font-bold text-xs">
              ปฏิเสธ
            </button>
            <button onClick={() => respondTrade(true)} className="py-2 rounded-xl bg-emerald-500 text-white font-extrabold text-xs">
              ตกลงแลกเลย!
            </button>
          </div>
        </div>
      )}

      {/* BOTTOM GLOSSY ARCADE DOCK (Minimizable!) */}
      <div className="pointer-events-none fixed bottom-0 left-0 right-0 z-20 p-2.5 flex flex-col items-center">
        <div className="w-full max-w-md flex flex-col gap-1.5">
          {showReactions && !dockMinimized && (
            <div className="pointer-events-auto grid grid-cols-2 gap-1.5 bg-white/95 p-2 rounded-2xl border-2 border-pink-300 shadow-xl">
              {REACTIONS.map((r) => (
                <button
                  key={r.text}
                  onClick={() => {
                    sendReaction(r.emoji, r.text);
                    setShowReactions(false);
                  }}
                  className="px-2.5 py-2 rounded-xl bg-pink-50 hover:bg-pink-100 text-slate-900 text-xs font-bold flex items-center gap-1.5"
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
              className="pointer-events-auto px-3.5 py-0.5 rounded-full bg-white/90 border-2 border-sky-300 text-[10px] font-black text-slate-800 flex items-center gap-1 shadow"
            >
              {dockMinimized ? (
                <>
                  <ChevronUp className="w-3 h-3 text-sky-600" /> เปิดเมนู
                </>
              ) : (
                <>
                  <ChevronDown className="w-3 h-3 text-slate-500" /> ย่อเมนูดูเต็มจอ
                </>
              )}
            </button>
          </div>

          {/* Jail Quick Actions */}
          {!dockMinimized && isHumanTurn && phase === 'idle' && currentPlayer?.inJail && (
            <div className="pointer-events-auto grid grid-cols-2 gap-1.5">
              <button
                onClick={payBail}
                disabled={currentPlayer.cash < 5000}
                className="py-2 rounded-2xl bg-amber-400 border-2 border-white disabled:opacity-40 text-slate-950 font-black text-xs shadow"
              >
                จ่ายประกัน 5,000฿
              </button>
              <button
                onClick={useJailCard}
                disabled={currentPlayer.getOutOfJailCards <= 0}
                className="py-2 rounded-2xl bg-emerald-500 border-2 border-white disabled:opacity-40 text-white font-black text-xs shadow"
              >
                ใช้บัตร VIP ({currentPlayer.getOutOfJailCards})
              </button>
            </div>
          )}

          {/* Host Rescue Button if active player disconnected */}
          {isActivePlayerOffline && isHost && (
            <button
              onClick={skipDisconnectedTurn}
              className="pointer-events-auto w-full py-2 rounded-2xl bg-rose-500 border-2 border-white text-white font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-lg"
            >
              <FastForward className="w-3.5 h-3.5" /> {currentPlayer?.name} เน็ตหลุด — กดข้ามตาชั่วคราว
            </button>
          )}

          {/* BIG JUICY GOLDEN-YELLOW ARCADE ROLL BUTTON (just like reference image!) */}
          <div className="pointer-events-auto flex items-center justify-center">
            {phase === 'idle' && (
              <button
                onPointerDown={startCharge}
                onPointerUp={releaseRoll}
                onPointerCancel={releaseRoll}
                disabled={!isHumanTurn}
                className="touch-none w-full py-3 rounded-full bg-gradient-to-b from-[#FFE066] via-[#FACC15] to-[#F59E0B] disabled:opacity-65 text-slate-950 font-black text-base shadow-[0_5px_0_#B45309,0_10px_20px_rgba(0,0,0,0.3)] border-[3px] border-white active:translate-y-1 active:shadow-[0_2px_0_#B45309] transition flex items-center justify-center gap-2.5 relative overflow-hidden"
              >
                {chargePower > 0 && (
                  <div
                    className="absolute inset-y-0 left-0 bg-white/40 transition-all"
                    style={{ width: `${((chargePower - 0.6) / 1.0) * 100}%` }}
                  />
                )}
                <Dices className="w-6 h-6 relative z-10 shrink-0" />
                <div className="relative z-10 text-left leading-tight">
                  <div className="text-sm sm:text-base font-black">
                    {!isHumanTurn
                      ? `รอ ${currentPlayer?.name} ทอยลูกเต๋า...`
                      : chargePower > 0
                        ? 'ปล่อยนิ้วเลย!'
                        : 'ทอยลูกเต๋า'}
                  </div>
                  {isHumanTurn && chargePower === 0 && (
                    <div className="text-[10px] font-bold text-amber-950/80">(กดเพื่อเริ่มเดิน / เขย่ามือถือ)</div>
                  )}
                </div>
              </button>
            )}

            {(phase === 'rolling' || phase === 'moving') && (
              <div className="w-full py-3 rounded-full bg-slate-900/90 border-2 border-amber-300 text-amber-300 font-black text-sm text-center shadow-lg animate-pulse">
                {phase === 'rolling' ? '🎲 กำลังทอยลูกเต๋า...' : `🏃 กำลังเดิน ${dice[0] + dice[1]} ช่อง...`}
              </div>
            )}

            {phase === 'action' && isNegativeCashBlocked && (
              <button
                onClick={() => setOpenModal('crisis')}
                className="w-full py-3 rounded-full bg-rose-600 border-2 border-white text-white font-black text-sm shadow-xl animate-pulse"
              >
                🚨 วิกฤตเงินติดลบ! กดเลือกทางรอด / เสี่ยงดวงล้างหนี้
              </button>
            )}

            {phase === 'action' && !isNegativeCashBlocked && (
              <div className="w-full py-2.5 rounded-full bg-white/95 border-2 border-emerald-400 text-emerald-800 font-extrabold text-xs text-center shadow-lg">
                {canRollAgain && !currentPlayer?.inJail
                  ? '✨ ออกเบิ้ล! กำลังเตรียมทอยต่อ...'
                  : '⏳ กำลังสลับตาอัตโนมัติ...'}
              </div>
            )}
          </div>

          {/* 6 Glossy Arcade Action Badges */}
          {!dockMinimized && (
            <div className="pointer-events-auto grid grid-cols-6 gap-1.5 bg-white/95 p-1.5 rounded-2xl border-2 border-white shadow-lg">
              <button
                onClick={() => setOpenModal('deeds')}
                className="py-1.5 rounded-xl bg-emerald-500 text-white shadow-sm active:scale-95 flex flex-col items-center gap-0.5 text-[9.5px] font-extrabold"
              >
                <ScrollText className="w-4 h-4" />
                โฉนด
              </button>
              <button
                onClick={() => setOpenModal('bank')}
                className="py-1.5 rounded-xl bg-amber-500 text-white shadow-sm active:scale-95 flex flex-col items-center gap-0.5 text-[9.5px] font-extrabold"
              >
                <Landmark className="w-4 h-4" />
                ลงทุน
              </button>
              <button
                onClick={() => setOpenModal('ledger')}
                className="py-1.5 rounded-xl bg-teal-500 text-white shadow-sm active:scale-95 flex flex-col items-center gap-0.5 text-[9.5px] font-extrabold"
              >
                <ReceiptText className="w-4 h-4" />
                บัญชี
              </button>
              <button
                onClick={() => setOpenModal('treasures')}
                className="py-1.5 rounded-xl bg-purple-500 text-white shadow-sm active:scale-95 flex flex-col items-center gap-0.5 text-[9.5px] font-extrabold"
              >
                <Sparkles className="w-4 h-4" />
                สมบัติ
              </button>
              <button
                onClick={() => setOpenModal('trade')}
                className="py-1.5 rounded-xl bg-sky-500 text-white shadow-sm active:scale-95 flex flex-col items-center gap-0.5 text-[9.5px] font-extrabold"
              >
                <Handshake className="w-4 h-4" />
                แลก
              </button>
              <button
                onClick={() => setShowReactions((v) => !v)}
                className="py-1.5 rounded-xl bg-pink-500 text-white shadow-sm active:scale-95 flex flex-col items-center gap-0.5 text-[9.5px] font-extrabold"
              >
                <Smile className="w-4 h-4" />
                แซว
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <PurchaseModal />
      <BuildPromptModal />
      <EventCardModal />
      <TileDeedModal />
      <FinanceModal open={openModal === 'bank'} onClose={() => setOpenModal('none')} />
      <DeedsWalletModal open={openModal === 'deeds'} onClose={() => setOpenModal('none')} />
      <LedgerModal open={openModal === 'ledger'} onClose={() => setOpenModal('none')} />
      <TreasuresModal open={openModal === 'treasures'} onClose={() => setOpenModal('none')} />
      <TradeModal open={openModal === 'trade'} onClose={() => setOpenModal('none')} />
      <RulesModal open={openModal === 'rules'} onClose={() => setOpenModal('none')} />
      <PlayerProfileModal playerId={profilePlayerId} onClose={() => setProfilePlayerId(null)} />
      <ElectionModal />
      <KangModal />
      <HiLoModal />
      <EndgameVoteModal />
      <BankruptcyModal
        openCrisis={openModal === 'crisis'}
        onCloseCrisis={() => setOpenModal('none')}
        onOpenFinance={() => setOpenModal('bank')}
        onOpenDeeds={() => setOpenModal('deeds')}
      />
    </>
  );
};
