import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Camera,
  Dices,
  FastForward,
  HelpCircle,
  LogOut,
  Maximize2,
  Menu,
  Smile,
  Volume2,
  VolumeX,
  Wallet,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { getCareerById } from '../data/careersData';
import { getCreditGrade } from '../data/financeData';
import { useGameStore } from '../store/gameStore';
import { fmtBaht } from '../utils/format';
import { BankruptcyModal } from './BankruptcyModal';
import { CashTransferOverlay } from './CashTransferOverlay';
import { ChibiAvatar } from './ChibiAvatar';
import { ElectionModal } from './ElectionModal';
import { EndgameVoteModal } from './EndgameVoteModal';
import { KangModal } from './KangModal';
import {
  BuildPromptModal,
  EventCardModal,
  PurchaseModal,
  TileDeedModal,
  TradeModal,
} from './Modals';
import { PlayerProfileModal } from './PlayerProfileModal';
import { RulesModal } from './RulesModal';
import { WalletModal, WalletTab } from './WalletModal';

const REACTIONS = [
  { emoji: '😱', text: 'อย่าสร้างโรงแรมนะ!' },
  { emoji: '🤑', text: 'รวยไม่ไหวแล้ว!' },
  { emoji: '🙏', text: 'ขอส่วนลดหน่อย!' },
  { emoji: '😂', text: 'ตกบ้านเราซะงั้น!' },
];

export const GameHUD: React.FC = () => {
  const {
    players,
    rules,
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

  const [walletOpen, setWalletOpen] = useState(false);
  const [walletTab, setWalletTab] = useState<WalletTab>('overview');
  const [openModal, setOpenModal] = useState<'none' | 'trade' | 'rules' | 'crisis'>('none');
  const [profilePlayerId, setProfilePlayerId] = useState<string | null>(null);
  const [showReactions, setShowReactions] = useState(false);
  const [showMiniMenu, setShowMiniMenu] = useState(false);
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

  const openWalletAt = (tab: WalletTab) => {
    setWalletTab(tab);
    setWalletOpen(true);
  };

  return (
    <>
      <CashTransferOverlay />

      {/* ULTRA-SLIM TOP BAR: Tiny Slim Player Pills + Single Mini Menu Button */}
      <div className="pointer-events-none fixed top-0 left-0 right-0 z-20 px-2 pt-1.5 flex flex-col gap-1">
        <div className="flex items-center justify-between gap-1.5">
          {/* Slim Horizontal Player Pills (never blocks the board!) */}
          <div className="pointer-events-auto flex gap-1 overflow-x-auto no-scrollbar flex-1 min-w-0">
            {players.map((p, idx) => {
              const active = idx === currentPlayerIndex;
              const offline = playMode === 'online' && p.connected === false;
              const career = getCareerById(p.careerId);
              const grade = getCreditGrade(p.creditScore ?? 700).grade;

              return (
                <button
                  key={p.id}
                  id={`cash-target-${p.id}`}
                  onClick={() => setProfilePlayerId(p.id)}
                  style={{ borderColor: active ? '#FACC15' : p.color }}
                  className={`flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-white/95 border-2 shadow-sm shrink-0 active:scale-95 ${
                    active ? 'ring-2 ring-amber-400' : ''
                  } ${p.bankrupt ? 'opacity-40 grayscale' : ''}`}
                >
                  <ChibiAvatar token={p.token} color={p.color} size={24} className="shrink-0" />
                  <div className="text-left leading-none">
                    <div className="flex items-center gap-0.5 text-[9px] font-black text-slate-900">
                      <span className="truncate max-w-[44px]">{p.name}</span>
                      {career && <span className="text-[9px]">{career.emoji}</span>}
                      {p.autoPlay && <span className="text-[8px]">🤖</span>}
                      {p.inJail && <span className="text-[8px]">🚔</span>}
                      {grade === 'BLACKLIST' && <span className="text-[8px]">🚫</span>}
                      {offline && <span className="text-[8px] text-rose-600">หลุด</span>}
                    </div>
                    <div className={`text-[10px] font-black ${p.cash < 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                      {fmtBaht(p.cash)}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Single Compact Top-Right Menu Trigger */}
          <div className="pointer-events-auto relative shrink-0 flex items-center gap-1">
            {myPlayer?.autoPlay && (
              <button
                onClick={toggleMyAutoPlay}
                className="px-1.5 py-1 rounded-full bg-indigo-600 text-amber-200 border border-white text-[9px] font-black shadow"
              >
                🤖 AUTO
              </button>
            )}
            <button
              onClick={() => setShowMiniMenu((v) => !v)}
              title="เมนูย่อ & ซูม"
              className="w-8 h-8 rounded-full bg-white/95 border-2 border-sky-400 text-slate-800 shadow flex items-center justify-center active:scale-90"
            >
              {showMiniMenu ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            {/* Collapsible Mini Control Drawer */}
            {showMiniMenu && (
              <div className="absolute right-0 top-10 w-44 bg-white rounded-2xl border-2 border-sky-300 shadow-2xl p-2 space-y-1.5 z-40 text-xs">
                <div className="text-[10px] font-black text-slate-500 px-1 flex justify-between">
                  <span>รอบ {roundNumber}</span>
                  <span>{rules.unlimitedRounds ? '♾️ ไม่จำกัดรอบ' : `ตา ${turnCount}/${nextEndgameVoteTurn}`}</span>
                </div>

                {/* Mini Camera Zoom Row */}
                <div className="grid grid-cols-4 gap-1">
                  <button onClick={() => triggerBoardCommand('zoom_in')} className="p-1.5 rounded-xl bg-sky-100 text-sky-800 flex justify-center">
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => triggerBoardCommand('zoom_out')} className="p-1.5 rounded-xl bg-sky-100 text-sky-800 flex justify-center">
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => triggerBoardCommand('reset')} className="p-1.5 rounded-xl bg-emerald-100 text-emerald-800 flex justify-center">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={toggleAutoFollow}
                    className={`p-1.5 rounded-xl flex justify-center ${autoFollow ? 'bg-amber-400 text-slate-950' : 'bg-slate-100 text-slate-500'}`}
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                </div>

                {myPlayer && !myPlayer.isAI && (
                  <button
                    onClick={() => {
                      toggleMyAutoPlay();
                      setShowMiniMenu(false);
                    }}
                    className={`w-full py-1.5 px-2.5 rounded-xl font-black flex items-center gap-2 ${
                      myPlayer.autoPlay ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-800'
                    }`}
                  >
                    <Bot className="w-3.5 h-3.5" /> {myPlayer.autoPlay ? 'ปิดโหมด AUTO' : 'เปิดโหมด AUTO'}
                  </button>
                )}

                <button
                  onClick={() => {
                    setOpenModal('rules');
                    setShowMiniMenu(false);
                  }}
                  className="w-full py-1.5 px-2.5 rounded-xl bg-amber-100 text-amber-900 font-black flex items-center gap-2"
                >
                  <HelpCircle className="w-3.5 h-3.5" /> คู่มือกติกาเกม
                </button>

                <button
                  onClick={toggleMute}
                  className="w-full py-1.5 px-2.5 rounded-xl bg-emerald-50 text-emerald-800 font-black flex items-center gap-2"
                >
                  {muted ? <VolumeX className="w-3.5 h-3.5 text-rose-500" /> : <Volume2 className="w-3.5 h-3.5" />}
                  {muted ? 'เปิดเสียงเกม' : 'ปิดเสียงเกม'}
                </button>

                <button
                  onClick={leaveGame}
                  className="w-full py-1.5 px-2.5 rounded-xl bg-rose-50 text-rose-700 font-black flex items-center gap-2"
                >
                  <LogOut className="w-3.5 h-3.5" /> ออกจากเกม
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Tiny Status Pills (Only when active event/room/inflation exists) */}
        {(roomCode || activeFestival || activePolicy || roundNumber >= 10) && (
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {roomCode && (
              <div className="px-2 py-0.5 rounded-full bg-indigo-600 text-white text-[9px] font-black shrink-0">
                #{roomCode}
              </div>
            )}
            {roundNumber >= 10 && (
              <div className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[9px] font-black shrink-0">
                📈 เงินเฟ้อ +{Math.floor((roundNumber - 5) / 5) * 10}%
              </div>
            )}
            {activePolicy && (
              <div className="px-2 py-0.5 rounded-full bg-slate-900 text-amber-200 text-[9px] font-black shrink-0">
                🗳️ {activePolicy.emoji} {activePolicy.description}
              </div>
            )}
            {activeFestival && (
              <div className="px-2 py-0.5 rounded-full bg-amber-500 text-white text-[9px] font-black shrink-0">
                {activeFestival.emoji} {activeFestival.name}
              </div>
            )}
          </div>
        )}

        {/* Turn Banner */}
        {turnBanner && (
          <div
            key={turnBanner.id}
            className="self-center px-3.5 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow-lg border-2 border-white animate-bounce"
          >
            {turnBanner.text}
          </div>
        )}

        {/* Auto-fading Toast */}
        {toast && !turnBanner && (
          <div
            key={toast.id}
            className="self-center px-3 py-1 rounded-full bg-slate-900/90 border border-amber-300 text-amber-100 text-[10.5px] font-bold shadow-lg max-w-[92%] text-center"
          >
            {toast.emoji} {toast.text}
          </div>
        )}
      </div>

      {/* Floating Cash Popups */}
      {cashPopups.length > 0 && (
        <div className="pointer-events-none fixed left-1/2 top-1/3 -translate-x-1/2 z-30 flex flex-col items-center gap-1">
          {cashPopups.map((cp) => {
            const isGain = cp.amount > 0;
            return (
              <div
                key={cp.id}
                className={`animate-float-cash px-3.5 py-1 rounded-full font-black text-xs shadow-xl border-2 whitespace-nowrap ${
                  isGain ? 'bg-emerald-500 text-white border-white' : 'bg-rose-500 text-white border-white'
                }`}
              >
                {isGain ? '🤑 +' : '💸 '}
                {fmtBaht(Math.abs(cp.amount))} ({cp.playerName})
              </div>
            );
          })}
        </div>
      )}

      {/* Auto-fading Reaction Bubbles */}
      {reactions.length > 0 && (
        <div className="pointer-events-none fixed left-2.5 top-20 z-20 flex flex-col gap-1 items-start max-w-[75%]">
          {reactions.slice(0, 2).map((r) => (
            <div
              key={r.id}
              className="px-2.5 py-1 rounded-2xl bg-white/95 text-slate-900 text-[11px] font-extrabold shadow border-2 border-amber-400 flex items-center gap-1"
            >
              <span>{r.emoji}</span>
              <span className="truncate">{r.playerName}: {r.text}</span>
            </div>
          ))}
        </div>
      )}

      {/* Incoming Trade Notification */}
      {pendingTrade && (playMode === 'local' || pendingTrade.toPlayerId === myPlayerId) && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-30 w-[90%] max-w-sm bg-white text-slate-900 rounded-3xl p-4 shadow-2xl border-4 border-sky-400 space-y-2">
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

      {/* ULTRA-CLEAN BOTTOM BAR: ONLY Roll Button centered + Mini Wallet (left) & Mini React (right)! */}
      <div className="pointer-events-none fixed bottom-0 left-0 right-0 z-20 px-3 pb-3 flex flex-col items-center gap-1.5">
        {/* Reaction Popover */}
        {showReactions && (
          <div className="pointer-events-auto grid grid-cols-2 gap-1.5 bg-white p-2 rounded-2xl border-2 border-pink-300 shadow-xl w-full max-w-xs">
            {REACTIONS.map((r) => (
              <button
                key={r.text}
                onClick={() => {
                  sendReaction(r.emoji, r.text);
                  setShowReactions(false);
                }}
                className="px-2 py-1.5 rounded-xl bg-pink-50 text-slate-900 text-[11px] font-bold flex items-center gap-1"
              >
                <span>{r.emoji}</span> <span className="truncate">{r.text}</span>
              </button>
            ))}
          </div>
        )}

        {/* Jail Quick Actions */}
        {isHumanTurn && phase === 'idle' && currentPlayer?.inJail && (
          <div className="pointer-events-auto flex gap-1.5">
            <button
              onClick={payBail}
              disabled={currentPlayer.cash < 5000}
              className="px-3 py-1.5 rounded-full bg-amber-400 border-2 border-white disabled:opacity-40 text-slate-950 font-black text-[11px] shadow"
            >
              🔓 ประกันตัว 5K
            </button>
            <button
              onClick={useJailCard}
              disabled={currentPlayer.getOutOfJailCards <= 0}
              className="px-3 py-1.5 rounded-full bg-emerald-500 border-2 border-white disabled:opacity-40 text-white font-black text-[11px] shadow"
            >
              🎟️ บัตร VIP ({currentPlayer.getOutOfJailCards})
            </button>
          </div>
        )}

        {/* Host Rescue Button if active player disconnected */}
        {isActivePlayerOffline && isHost && (
          <button
            onClick={skipDisconnectedTurn}
            className="pointer-events-auto px-4 py-1.5 rounded-full bg-rose-500 border-2 border-white text-white font-extrabold text-[11px] flex items-center gap-1 shadow-lg"
          >
            <FastForward className="w-3.5 h-3.5" /> ข้ามตา {currentPlayer?.name} (เน็ตหลุด)
          </button>
        )}

        {/* Main Minimal Row: [👜 Mini Wallet]  [🎲 BIG ROLL BUTTON]  [💬 Mini React] */}
        <div className="w-full max-w-md flex items-center justify-between gap-2">
          {/* Mini Floating Wallet Button */}
          <button
            onClick={() => openWalletAt('overview')}
            title="เปิดกระเป๋าตัง (เงิน, บูโร, โฉนด, 30 ธนาคาร, 30 หุ้น, 30 ธุรกิจ, สมบัติ)"
            className="pointer-events-auto relative w-12 h-12 rounded-2xl bg-gradient-to-b from-amber-400 to-orange-500 text-slate-950 border-2 border-white shadow-xl flex flex-col items-center justify-center active:scale-90 shrink-0"
          >
            <Wallet className="w-5 h-5" />
            <span className="text-[8.5px] font-black leading-none mt-0.5">กระเป๋า</span>
            {myPlayer && (myPlayer.cash < 0 || myPlayer.loan > 0) && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-rose-600 border border-white text-[8px] text-white font-black flex items-center justify-center">
                !
              </span>
            )}
          </button>

          {/* Center Primary Roll Button (ONLY main action!) */}
          <div className="pointer-events-auto flex-1 flex justify-center">
            {phase === 'idle' && (
              <button
                onPointerDown={startCharge}
                onPointerUp={releaseRoll}
                onPointerCancel={releaseRoll}
                disabled={!isHumanTurn}
                className="touch-none w-full max-w-[240px] py-3 rounded-full bg-gradient-to-b from-[#FFE066] via-[#FACC15] to-[#F59E0B] disabled:opacity-65 text-slate-950 font-black text-base shadow-[0_5px_0_#B45309,0_10px_20px_rgba(0,0,0,0.3)] border-[3px] border-white active:translate-y-1 transition flex items-center justify-center gap-2 relative overflow-hidden"
              >
                {chargePower > 0 && (
                  <div
                    className="absolute inset-y-0 left-0 bg-white/40 transition-all"
                    style={{ width: `${((chargePower - 0.6) / 1.0) * 100}%` }}
                  />
                )}
                <Dices className="w-5 h-5 relative z-10 shrink-0" />
                <span className="relative z-10 text-sm font-black">
                  {!isHumanTurn
                    ? `รอ ${currentPlayer?.name}...`
                    : chargePower > 0
                      ? 'ปล่อยเลย!'
                      : 'ทอยลูกเต๋า'}
                </span>
              </button>
            )}

            {(phase === 'rolling' || phase === 'moving') && (
              <div className="w-full max-w-[240px] py-2.5 rounded-full bg-slate-900/90 border-2 border-amber-300 text-amber-300 font-black text-xs text-center shadow-lg">
                {phase === 'rolling' ? '🎲 กำลังทอย...' : `🏃 เดิน ${dice[0] + dice[1]} ช่อง...`}
              </div>
            )}

            {phase === 'action' && isNegativeCashBlocked && (
              <button
                onClick={() => setOpenModal('crisis')}
                className="w-full max-w-[250px] py-2.5 rounded-full bg-rose-600 border-2 border-white text-white font-black text-xs shadow-xl animate-pulse"
              >
                🚨 เงินติดลบ! กดหาทางรอด
              </button>
            )}

            {phase === 'action' && !isNegativeCashBlocked && (
              <div className="w-full max-w-[240px] py-2 rounded-full bg-white/95 border-2 border-emerald-400 text-emerald-800 font-extrabold text-[11px] text-center shadow">
                {canRollAgain && !currentPlayer?.inJail ? '✨ ออกเบิ้ล! ทอยต่อ...' : '⏳ สลับตาอัตโนมัติ...'}
              </div>
            )}
          </div>

          {/* Mini Floating Reaction Button */}
          <button
            onClick={() => setShowReactions((v) => !v)}
            title="แซวเพื่อน"
            className="pointer-events-auto w-12 h-12 rounded-2xl bg-gradient-to-b from-pink-400 to-rose-500 text-white border-2 border-white shadow-xl flex flex-col items-center justify-center active:scale-90 shrink-0"
          >
            <Smile className="w-5 h-5" />
            <span className="text-[8.5px] font-black leading-none mt-0.5">แซว</span>
          </button>
        </div>
      </div>

      {/* Modals */}
      <PurchaseModal />
      <BuildPromptModal />
      <EventCardModal />
      <TileDeedModal />
      <WalletModal
        open={walletOpen}
        initialTab={walletTab}
        onClose={() => setWalletOpen(false)}
        onOpenTrade={() => setOpenModal('trade')}
      />
      <TradeModal open={openModal === 'trade'} onClose={() => setOpenModal('none')} />
      <RulesModal open={openModal === 'rules'} onClose={() => setOpenModal('none')} />
      <PlayerProfileModal playerId={profilePlayerId} onClose={() => setProfilePlayerId(null)} />
      <ElectionModal />
      <KangModal />
      <EndgameVoteModal />
      <BankruptcyModal
        openCrisis={openModal === 'crisis'}
        onCloseCrisis={() => setOpenModal('none')}
        onOpenFinance={() => openWalletAt('banks')}
        onOpenDeeds={() => openWalletAt('deeds')}
      />
    </>
  );
};
