import React, { useEffect, useState } from 'react';
import { BookOpen, ChevronDown, Copy, Map as MapIcon, Play, Settings2, Share2, Sparkles, Users, Wifi } from 'lucide-react';
import { GAME_MAPS, getMapById, MapCategory } from '../data/mapsData';
import { useGameStore } from '../store/gameStore';
import { TokenStyle } from '../types/game';
import { ChibiAvatar } from './ChibiAvatar';
import { RulesModal } from './RulesModal';
import { WelcomeGuideModal } from './WelcomeGuideModal';

const TOKENS: { id: TokenStyle; label: string; emoji: string }[] = [
  { id: 'tuktuk', label: 'น้องเหมียว', emoji: '🐱' },
  { id: 'elephant', label: 'หมีน้อย', emoji: '🐻' },
  { id: 'longtail', label: 'กระต่าย', emoji: '🐰' },
  { id: 'chada', label: 'แพนด้า', emoji: '🐼' },
  { id: 'coconut', label: 'ลูกเจี๊ยบ', emoji: '🐥' },
  { id: 'star', label: 'ไดโนน้อย', emoji: '🦖' },
];

const PLAYER_COLORS = ['#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#A855F7', '#EC4899'];

export const Lobby: React.FC = () => {
  const {
    rules,
    setRules,
    startLocalGame,
    createOnlineRoom,
    joinOnlineRoom,
    tryAutoReconnect,
    startOnlineMatch,
    roomCode,
    players,
    isHost,
    connectionStatus,
    reconnectMessage,
  } = useGameStore();

  const [tab, setTab] = useState<'local' | 'online'>('local');
  const [playerName, setPlayerName] = useState('เศรษฐีมือใหม่');
  const [selectedToken, setSelectedToken] = useState<TokenStyle>('tuktuk');
  const [aiCount, setAiCount] = useState(3);
  const [passAndPlay, setPassAndPlay] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [mapCat, setMapCat] = useState<MapCategory>('thailand');
  const [joinCode, setJoinCode] = useState('');
  const [copied, setCopied] = useState(false);

  // Auto-detect ?room=XXXXXX from LINE invite link OR auto-reconnect to saved active room!
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('room');
    if (code) {
      setTab('online');
      setJoinCode(code.toUpperCase());
    } else {
      tryAutoReconnect();
    }
  }, [tryAutoReconnect]);

  const handleStartLocal = () => {
    const aiNames = ['น้องมะลิ', 'พี่สมชาย', 'คุณนายฟ้า', 'เสี่ยป๋อง', 'เจ๊หมวย'];
    const remainingTokens = TOKENS.map((t) => t.id).filter((t) => t !== selectedToken);

    const configs = [
      {
        name: playerName.trim() || 'ผู้เล่น 1',
        token: selectedToken,
        color: PLAYER_COLORS[0],
        isAI: false,
      },
    ];

    for (let i = 0; i < aiCount; i++) {
      const tok = remainingTokens[i % remainingTokens.length];
      configs.push({
        name: passAndPlay ? `เพื่อนคนที่ ${i + 2}` : aiNames[i % aiNames.length],
        token: tok,
        color: PLAYER_COLORS[(i + 1) % PLAYER_COLORS.length],
        isAI: !passAndPlay,
      });
    }

    startLocalGame(configs);
  };

  const shareToLine = () => {
    if (!roomCode) return;
    const url = `${window.location.origin}${window.location.pathname}?room=${roomCode}`;
    const text = `🎲 มาเล่น "ซุปเปอร์เศรษฐี: ท่องเที่ยวทั่วไทย 3D" กัน!\nรหัสห้อง: ${roomCode}\nกดลิงก์เข้าห้องได้เลย 👉 ${url}`;
    const lineUrl = `https://line.me/R/msg/text/?${encodeURIComponent(text)}`;
    window.open(lineUrl, '_blank');
  };

  const copyRoomLink = () => {
    if (!roomCode) return;
    const url = `${window.location.origin}${window.location.pathname}?room=${roomCode}`;
    navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="h-dvh w-full overflow-y-auto overscroll-contain bg-gradient-to-b from-[#38BDF8] via-[#7DD3FC] to-[#4ADE80] text-slate-900 relative"
      style={{ backgroundImage: "url('/bg-thailand.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}
    >
      <div className="min-h-full w-full flex flex-col items-center justify-start sm:justify-center px-3 py-3 pb-8 bg-sky-300/25">
        <div className="w-full max-w-md space-y-3">
          {/* Kawaii Pastel Cartoon Header (matches reference image #3!) */}
          <div className="text-center space-y-1 relative pt-1">
            <div className="flex items-center justify-end gap-1.5 mb-1">
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/95 border-2 border-sky-200 text-sky-800 text-[10.5px] font-bold shadow-sm">
                <Sparkles className="w-3 h-3 text-amber-500" /> เกมกระดานน่ารัก
              </div>
              <button
                onClick={() => setShowGuideModal(true)}
                className="px-2.5 py-0.5 rounded-full bg-gradient-to-b from-[#FFE066] to-[#F59E0B] border-2 border-white text-[10.5px] font-bold text-slate-950 flex items-center gap-1 shadow active:scale-95"
              >
                <BookOpen className="w-3 h-3" /> กติกา
              </button>
            </div>

            <div className="flex items-center justify-center gap-1.5">
              <span className="text-2xl -rotate-12 drop-shadow">🎲</span>
              <h1 className="text-4xl font-bold tracking-tight kawaii-stroke leading-none">
                <span className="text-[#38BDF8]">ซุปเปอร์</span>
                <span className="text-[#FACC15]">เศรษฐี</span>
              </h1>
              <span className="text-2xl rotate-12 drop-shadow">🎲</span>
            </div>

            <div className="inline-block px-3.5 py-1 rounded-full bg-gradient-to-b from-[#A16207] to-[#78350F] border-2 border-[#FDE68A] text-amber-100 text-[10.5px] font-bold shadow">
              เบา ลื่น ประหยัดแบต • เซียมซี • หีบสมบัติ • กู้ธนาคารครบ
            </div>

            {reconnectMessage && (
              <div className="mt-1.5 px-3 py-1.5 rounded-2xl bg-emerald-100 border-2 border-emerald-400 text-emerald-800 text-xs font-bold animate-pulse">
                🔄 {reconnectMessage}
              </div>
            )}
          </div>

          {/* Glossy Pastel Mode Switcher */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setTab('local')}
              className={`py-2.5 rounded-full text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 border-[3px] transition active:translate-y-0.5 ${
                tab === 'local'
                  ? 'bg-gradient-to-b from-[#FFE066] via-[#FACC15] to-[#F59E0B] border-white text-slate-950 shadow-[0_4px_0_#D97706]'
                  : 'bg-white/95 border-sky-200 text-sky-900 shadow-[0_3px_0_#BAE6FD]'
              }`}
            >
              <Users className="w-4 h-4" /> เล่นทันที
            </button>
            <button
              onClick={() => setTab('online')}
              className={`py-2.5 rounded-full text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 border-[3px] transition active:translate-y-0.5 ${
                tab === 'online'
                  ? 'bg-gradient-to-b from-[#34D399] to-[#059669] border-white text-white shadow-[0_4px_0_#047857]'
                  : 'bg-white/95 border-sky-200 text-sky-900 shadow-[0_3px_0_#BAE6FD]'
              }`}
            >
              <Wifi className="w-4 h-4" /> ออนไลน์กับเพื่อน
            </button>
          </div>

          {/* Main Pastel Card Container */}
          <div className="bg-white/95 border-[3px] border-sky-200 rounded-[28px] p-3.5 shadow-[0_6px_0_#93C5FD,0_14px_30px_rgba(14,165,233,0.2)] space-y-3">
            {/* Player Name Input */}
            <div className="relative flex items-center">
              <span className="absolute left-3 text-lg">🏆</span>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                maxLength={16}
                className="w-full pl-10 pr-3.5 py-2 rounded-full bg-sky-50/80 border-2 border-sky-200 text-sm text-slate-900 font-bold focus:outline-none focus:border-amber-400"
                placeholder="ตั้งชื่อเศรษฐีของคุณ..."
              />
            </div>

            {/* 6 Kawaii Animal Pawn Selector with Wooden Ribbon Header */}
            <div className="relative pt-3">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 px-3.5 py-0.5 rounded-full bg-gradient-to-b from-[#D97706] to-[#92400E] border-2 border-[#FDE68A] text-amber-50 text-[10.5px] font-bold shadow whitespace-nowrap z-10">
                ⭐ เลือกตัวละครน่ารัก
              </div>
              <div className="grid grid-cols-6 gap-1 bg-sky-50/70 border-2 border-sky-100 rounded-2xl pt-4 pb-2 px-1.5">
                {TOKENS.map((t, idx) => (
                  <button
                    key={t.id}
                    onClick={() => setSelectedToken(t.id)}
                    className={`py-1 px-0.5 rounded-xl border-2 flex flex-col items-center transition ${
                      selectedToken === t.id
                        ? 'bg-amber-100 border-amber-400 scale-105 shadow-md'
                        : 'bg-white border-sky-100'
                    }`}
                  >
                    <ChibiAvatar token={t.id} color={PLAYER_COLORS[idx % PLAYER_COLORS.length]} size={40} />
                    <div className="text-[8.5px] font-bold text-slate-700 mt-0.5 truncate w-full text-center">
                      {t.label}
                    </div>
                  </button>
                ))}
              </div>
            </div>

          {/* 20-Map Selector (48 Tiles per Map!) */}
          <div className="bg-sky-50 border-2 border-sky-200 rounded-2xl p-2.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-sky-900 flex items-center gap-1">
                <MapIcon className="w-3.5 h-3.5 text-sky-600" /> เลือกแมพ (20 แมพ • 48 ช่อง)
              </span>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-400 text-slate-950">
                {getMapById(rules.mapId).emoji} {getMapById(rules.mapId).shortName}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  { id: 'thailand', label: '🇹🇭 ไทย/ภาค (7)' },
                  { id: 'district', label: '🏘️ อำเภอ/ตลาด (5)' },
                  { id: 'world', label: '✈️ ต่างประเทศ (8)' },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setMapCat(c.id)}
                  className={`py-1 rounded-xl text-[10px] font-black transition ${
                    mapCat === c.id ? 'bg-sky-600 text-white shadow' : 'bg-white text-slate-600 border border-sky-100'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {GAME_MAPS.filter((m) => m.category === mapCat).map((m) => {
                const selected = rules.mapId === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setRules({ mapId: m.id })}
                    className={`px-2.5 py-1.5 rounded-xl border-2 text-left shrink-0 transition ${
                      selected
                        ? 'bg-amber-100 border-amber-500 text-slate-950 shadow'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    <div className="text-xs font-black whitespace-nowrap">
                      {m.emoji} {m.shortName}
                    </div>
                    <div className="text-[9px] text-slate-500 truncate max-w-[115px]">{m.subtitle}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Local Mode Options & Primary CTA */}
          {tab === 'local' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between bg-slate-100 px-3 py-2 rounded-xl border border-slate-200">
                <span className="text-xs text-slate-700 font-bold">จำนวนคู่แข่ง ({aiCount} คน)</span>
                <div className="flex gap-1.5">
                  {[1, 2, 3].map((n) => (
                    <button
                      key={n}
                      onClick={() => setAiCount(n)}
                      className={`w-7 h-7 rounded-lg font-black text-xs ${
                        aiCount === n ? 'bg-amber-400 text-slate-950 shadow' : 'bg-white text-slate-600 border border-slate-200'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-700 font-semibold px-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={passAndPlay}
                  onChange={(e) => setPassAndPlay(e.target.checked)}
                  className="accent-emerald-500 w-4 h-4"
                />
                <span>ผลัดกันเล่นเครื่องเดียวกับเพื่อน (ปิดบอท AI)</span>
              </label>

              <button
                onClick={handleStartLocal}
                className="w-full py-3 rounded-full bg-gradient-to-b from-[#FFE066] via-[#FACC15] to-[#F59E0B] text-slate-950 font-black text-base shadow-[0_4px_0_#B45309] border-2 border-white active:translate-y-0.5 transition flex items-center justify-center gap-2"
              >
                <Play className="w-5 h-5 fill-current" /> เริ่มท่องเที่ยวทั่วไทยเลย!
              </button>
            </div>
          )}

          {/* Online Mode Options */}
          {tab === 'online' && !roomCode && (
            <div className="space-y-2.5">
              <button
                onClick={() => createOnlineRoom(playerName.trim() || 'หัวหน้าห้อง', selectedToken)}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 font-extrabold text-sm shadow-lg active:scale-95 transition"
              >
                {connectionStatus === 'connecting' ? 'กำลังสร้างห้อง...' : '✨ สร้างห้องออนไลน์ใหม่ (รับลิงก์ LINE)'}
              </button>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="ใส่รหัสห้อง 6 หลัก"
                  maxLength={6}
                  className="flex-1 px-3 py-2.5 rounded-xl bg-slate-100 border-2 border-slate-200 text-center tracking-widest font-black text-sm text-slate-900 uppercase focus:outline-none focus:border-emerald-500"
                />
                <button
                  onClick={() => joinCode.length >= 4 && joinOnlineRoom(joinCode, playerName.trim() || 'เพื่อน', selectedToken)}
                  className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-black text-sm shadow"
                >
                  เข้าห้อง
                </button>
              </div>
              {connectionStatus === 'error' && (
                <p className="text-[11px] text-rose-300 text-center">
                  กำลังเชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองกดสร้างห้องอีกครั้ง หรือเล่นโหมด "เล่นทันที" ก่อนได้ครับ
                </p>
              )}
            </div>
          )}

          {/* Online Waiting Room */}
          {tab === 'online' && roomCode && (
            <div className="space-y-2.5 bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-3.5">
              <div className="text-center">
                <div className="text-[11px] font-bold text-emerald-700">รหัสห้องของคุณ</div>
                <div className="text-2xl font-black tracking-[0.2em] text-emerald-950">{roomCode}</div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={shareToLine}
                  className="py-2 rounded-xl bg-[#06C755] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow"
                >
                  <Share2 className="w-4 h-4" /> ส่งเข้า LINE
                </button>
                <button
                  onClick={copyRoomLink}
                  className="py-2 rounded-xl bg-white border border-slate-300 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5"
                >
                  <Copy className="w-4 h-4" /> {copied ? 'คัดลอกแล้ว!' : 'คัดลอกลิงก์'}
                </button>
              </div>

              <div className="space-y-1">
                <div className="text-[11px] font-bold text-slate-600">ผู้เล่นในห้อง ({players.length}/6)</div>
                {players.map((p) => (
                  <div key={p.id} className="flex items-center gap-2 bg-white border border-emerald-200 px-2.5 py-1.5 rounded-lg text-xs text-slate-900">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                    <span className="font-bold">{p.name}</span>
                  </div>
                ))}
              </div>

              {isHost ? (
                <button
                  onClick={startOnlineMatch}
                  disabled={players.length < 2}
                  className="w-full py-2.5 rounded-xl bg-amber-400 disabled:opacity-40 text-slate-950 font-black text-sm shadow"
                >
                  {players.length < 2 ? 'รอเพื่อนเข้าห้องอย่างน้อย 1 คน...' : '🚀 เริ่มเกมออนไลน์เลย!'}
                </button>
              ) : (
                <p className="text-center text-xs font-bold text-emerald-700 animate-pulse">รอหัวหน้าห้องกดเริ่มเกม...</p>
              )}
            </div>
          )}

          {/* Collapsible House Rules */}
          <div className="bg-slate-100 rounded-2xl border border-slate-200 overflow-hidden">
            <button
              onClick={() => setShowRules((v) => !v)}
              className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-bold text-slate-700"
            >
              <span className="flex items-center gap-1.5">
                <Settings2 className="w-3.5 h-3.5 text-amber-600" />
                ตั้งค่ากติกาห้อง (ทุน {rules.startingCash / 1000}K • สมบัติ • กู้เงิน)
              </span>
              <ChevronDown className={`w-4 h-4 transition-transform ${showRules ? 'rotate-180' : ''}`} />
            </button>

            {showRules && (
              <div className="px-3.5 pb-3 pt-2 space-y-2.5 border-t border-slate-200 text-slate-700">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold">เงินทุนเริ่มต้น</span>
                  <div className="flex gap-1.5">
                    {[150000, 200000].map((amt) => (
                      <button
                        key={amt}
                        onClick={() => setRules({ startingCash: amt })}
                        className={`px-2.5 py-1 rounded-lg font-black ${
                          rules.startingCash === amt ? 'bg-amber-400 text-slate-950' : 'bg-white text-slate-600 border border-slate-200'
                        }`}
                      >
                        {(amt / 1000).toLocaleString()}K
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rules.enableTreasures}
                      onChange={(e) => setRules({ enableTreasures: e.target.checked })}
                      className="accent-amber-400 w-4 h-4"
                    />
                    <span>สมบัติประจำภาค</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rules.enableFestivals}
                      onChange={(e) => setRules({ enableFestivals: e.target.checked })}
                      className="accent-amber-400 w-4 h-4"
                    />
                    <span>เทศกาลยุคใหม่</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rules.enableBankLoan}
                      onChange={(e) => setRules({ enableBankLoan: e.target.checked })}
                      className="accent-amber-400 w-4 h-4"
                    />
                    <span>กู้เงินธนาคาร</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rules.freeParkingJackpot}
                      onChange={(e) => setRules({ freeParkingJackpot: e.target.checked })}
                      className="accent-amber-400 w-4 h-4"
                    />
                    <span>กองกลางพักรถฟรี</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer col-span-2 pt-0.5">
                    <input
                      type="checkbox"
                      checked={rules.allowBuildWithoutMonopoly}
                      onChange={(e) => setRules({ allowBuildWithoutMonopoly: e.target.checked })}
                      className="accent-emerald-400 w-4 h-4"
                    />
                    <span>สร้างบ้าน/โรงแรมได้เลย (ไม่ต้องรอครบสี)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer col-span-2">
                    <input
                      type="checkbox"
                      checked={rules.enableElection}
                      onChange={(e) => setRules({ enableElection: e.target.checked })}
                      className="accent-rose-500 w-4 h-4"
                    />
                    <span>🗳️ อีเวนต์เลือกตั้ง (10 โหวต + แจกเงิน + สุ่มจับเข้าคุก)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer col-span-2">
                    <input
                      type="checkbox"
                      checked={rules.enableKangMinigame}
                      onChange={(e) => setRules({ enableKangMinigame: e.target.checked })}
                      className="accent-emerald-500 w-4 h-4"
                    />
                    <span>🃏 มินิเกมไพ่แคง 52 ใบเมื่อตก 4 มุม (ชนะรับคนละ 10K!)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer col-span-2">
                    <input
                      type="checkbox"
                      checked={rules.unlimitedRounds}
                      onChange={(e) => setRules({ unlimitedRounds: e.target.checked })}
                      className="accent-sky-500 w-4 h-4"
                    />
                    <span>♾️ เล่นแบบไม่จำกัดรอบ (ปิดโหวตจบเกมตาที่ 150)</span>
                  </label>
                </div>
              </div>
            )}
          </div>
          </div>
        </div>
      </div>
      <RulesModal open={showGuideModal} onClose={() => setShowGuideModal(false)} />
      <WelcomeGuideModal />
    </div>
  );
};
