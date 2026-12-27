import React, { useEffect, useState } from 'react';
import { BookOpen, ChevronDown, Copy, Play, Settings2, Share2, Sparkles, Users, Wifi } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { TokenStyle } from '../types/game';
import { RulesModal } from './RulesModal';

const TOKENS: { id: TokenStyle; label: string; emoji: string }[] = [
  { id: 'tuktuk', label: 'ตุ๊กตุ๊ก', emoji: '🛺' },
  { id: 'elephant', label: 'ช้างน้อย', emoji: '🐘' },
  { id: 'longtail', label: 'เรือหางยาว', emoji: '🛶' },
  { id: 'chada', label: 'ชฎา', emoji: '👑' },
  { id: 'coconut', label: 'มะพร้าว', emoji: '🥥' },
  { id: 'star', label: 'ดาวทอง', emoji: '⭐' },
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
    <div className="h-dvh w-full overflow-y-auto overscroll-contain bg-gradient-to-b from-[#1D3557] via-[#162C46] to-[#0F172A] text-white">
      <div className="min-h-full w-full flex flex-col items-center justify-start sm:justify-center px-3.5 py-4 pb-8">
        <div className="w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-4 shadow-2xl space-y-3.5">
          {/* Compact Header */}
          <div className="text-center space-y-0.5 relative">
            <button
              onClick={() => setShowGuideModal(true)}
              className="absolute right-0 top-0 px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-[11px] font-bold text-amber-200 flex items-center gap-1 active:scale-95 transition"
            >
              <BookOpen className="w-3 h-3" /> กติกา
            </button>
            <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[11px] font-semibold">
              <Sparkles className="w-3 h-3" /> รุ่นคลาสสิค 2D • ท่องเที่ยวทั่วไทย
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-amber-200 via-yellow-300 to-emerald-300 bg-clip-text text-transparent">
              ซุปเปอร์เศรษฐี
            </h1>
            <p className="text-[11px] text-slate-300">
              เบา ลื่น ประหยัดแบต • เซียมซี • หีบสมบัติ 3 ใบ • กู้ธนาคารครบ
            </p>
            {reconnectMessage && (
              <div className="mt-2 px-3 py-1.5 rounded-xl bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 text-xs font-bold animate-pulse">
                🔄 {reconnectMessage}
              </div>
            )}
          </div>

          {/* Mode Switcher */}
          <div className="grid grid-cols-2 gap-1.5 bg-slate-900/50 p-1 rounded-2xl">
            <button
              onClick={() => setTab('local')}
              className={`py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${
                tab === 'local' ? 'bg-amber-400 text-slate-900 shadow-md' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Users className="w-4 h-4" /> เล่นทันที
            </button>
            <button
              onClick={() => setTab('online')}
              className={`py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${
                tab === 'online' ? 'bg-emerald-400 text-slate-900 shadow-md' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Wifi className="w-4 h-4" /> ออนไลน์กับเพื่อน
            </button>
          </div>

          {/* Player Name & 6-Column Compact Token Selector */}
          <div className="space-y-2.5">
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              maxLength={16}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900/60 border border-white/15 text-sm text-white font-semibold focus:outline-none focus:border-amber-400"
              placeholder="ตั้งชื่อเศรษฐีของคุณ..."
            />

            <div>
              <div className="text-[11px] text-slate-300 font-medium mb-1">เลือกตัวหมาก 3D</div>
              <div className="grid grid-cols-6 gap-1.5">
                {TOKENS.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setSelectedToken(t.id)}
                    className={`py-1.5 px-1 rounded-xl border text-center transition ${
                      selectedToken === t.id
                        ? 'bg-amber-400/25 border-amber-400 text-amber-200 scale-105'
                        : 'bg-slate-900/40 border-white/10 text-slate-300'
                    }`}
                  >
                    <div className="text-xl leading-none">{t.emoji}</div>
                    <div className="text-[9px] font-medium mt-1 truncate">{t.label}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Local Mode Options & Primary CTA */}
          {tab === 'local' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between bg-slate-900/40 px-3 py-2 rounded-xl border border-white/10">
                <span className="text-xs text-slate-200 font-medium">จำนวนคู่แข่ง ({aiCount} คน)</span>
                <div className="flex gap-1.5">
                  {[1, 2, 3].map((n) => (
                    <button
                      key={n}
                      onClick={() => setAiCount(n)}
                      className={`w-7 h-7 rounded-lg font-bold text-xs ${
                        aiCount === n ? 'bg-amber-400 text-slate-900' : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-300 px-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={passAndPlay}
                  onChange={(e) => setPassAndPlay(e.target.checked)}
                  className="accent-emerald-400 w-4 h-4"
                />
                <span>ผลัดกันเล่นเครื่องเดียวกับเพื่อน (ปิดบอท AI)</span>
              </label>

              <button
                onClick={handleStartLocal}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold text-base shadow-lg shadow-amber-500/25 active:scale-95 transition flex items-center justify-center gap-2"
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
                  className="flex-1 px-3 py-2.5 rounded-xl bg-slate-900/60 border border-white/15 text-center tracking-widest font-bold text-sm text-white uppercase focus:outline-none focus:border-emerald-400"
                />
                <button
                  onClick={() => joinCode.length >= 4 && joinOnlineRoom(joinCode, playerName.trim() || 'เพื่อน', selectedToken)}
                  className="px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 font-bold text-sm"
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
            <div className="space-y-2.5 bg-emerald-950/50 border border-emerald-400/30 rounded-2xl p-3.5">
              <div className="text-center">
                <div className="text-[11px] text-emerald-300">รหัสห้องของคุณ</div>
                <div className="text-2xl font-black tracking-[0.2em] text-amber-300">{roomCode}</div>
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
                  className="py-2 rounded-xl bg-white/15 text-white font-bold text-xs flex items-center justify-center gap-1.5"
                >
                  <Copy className="w-4 h-4" /> {copied ? 'คัดลอกแล้ว!' : 'คัดลอกลิงก์'}
                </button>
              </div>

              <div className="space-y-1">
                <div className="text-[11px] text-slate-300">ผู้เล่นในห้อง ({players.length}/6)</div>
                {players.map((p) => (
                  <div key={p.id} className="flex items-center gap-2 bg-slate-900/50 px-2.5 py-1.5 rounded-lg text-xs">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                    <span className="font-semibold">{p.name}</span>
                  </div>
                ))}
              </div>

              {isHost ? (
                <button
                  onClick={startOnlineMatch}
                  disabled={players.length < 2}
                  className="w-full py-2.5 rounded-xl bg-amber-400 disabled:opacity-40 text-slate-950 font-extrabold text-sm"
                >
                  {players.length < 2 ? 'รอเพื่อนเข้าห้องอย่างน้อย 1 คน...' : '🚀 เริ่มเกมออนไลน์เลย!'}
                </button>
              ) : (
                <p className="text-center text-xs text-emerald-200 animate-pulse">รอหัวหน้าห้องกดเริ่มเกม...</p>
              )}
            </div>
          )}

          {/* Collapsible House Rules (keeps lobby clean & fits 1 screen!) */}
          <div className="bg-slate-900/40 rounded-2xl border border-white/10 overflow-hidden">
            <button
              onClick={() => setShowRules((v) => !v)}
              className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold text-slate-200"
            >
              <span className="flex items-center gap-1.5">
                <Settings2 className="w-3.5 h-3.5 text-amber-300" />
                ตั้งค่ากติกาห้อง (ทุน {rules.startingCash / 1000}K • สมบัติ • กู้เงิน)
              </span>
              <ChevronDown className={`w-4 h-4 transition-transform ${showRules ? 'rotate-180' : ''}`} />
            </button>

            {showRules && (
              <div className="px-3.5 pb-3 pt-1 space-y-2.5 border-t border-white/10">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300">เงินทุนเริ่มต้น</span>
                  <div className="flex gap-1.5">
                    {[150000, 200000].map((amt) => (
                      <button
                        key={amt}
                        onClick={() => setRules({ startingCash: amt })}
                        className={`px-2.5 py-1 rounded-lg font-bold ${
                          rules.startingCash === amt ? 'bg-amber-400 text-slate-900' : 'bg-white/10 text-slate-300'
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
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <RulesModal open={showGuideModal} onClose={() => setShowGuideModal(false)} />
    </div>
  );
};
