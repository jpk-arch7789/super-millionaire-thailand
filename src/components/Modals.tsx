import React, { useState } from 'react';
import { Building2, Handshake, Landmark, ScrollText, Sparkles, X } from 'lucide-react';
import { getBoardTiles, getGroupTileIds } from '../data/boardData';
import { REGIONAL_TREASURES } from '../data/treasuresData';
import { useGameStore } from '../store/gameStore';
import { fmtBaht } from '../utils/format';
import { sound } from '../utils/sound';

const fmt = (n: number) => fmtBaht(n);
const getTiles = () => getBoardTiles(useGameStore.getState().rules.mapId);

export const PurchaseModal: React.FC = () => {
  const pendingPurchase = useGameStore((s) => s.pendingPurchase);
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const playMode = useGameStore((s) => s.playMode);
  const myPlayerId = useGameStore((s) => s.myPlayerId);
  const buyProperty = useGameStore((s) => s.buyProperty);
  const skipPurchase = useGameStore((s) => s.skipPurchase);

  if (!pendingPurchase) return null;
  const tile = getTiles()[pendingPurchase.tileId];
  const player = players[currentPlayerIndex];
  if (!tile || !player || player.isAI) return null;
  // In online mode, ONLY the player whose turn it is can see & click the purchase modal!
  if (playMode === 'online' && player.id !== myPlayerId) return null;

  const canAfford = player.cash >= pendingPurchase.price;

  return (
    <div className="fixed inset-0 z-40 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-[#FFFDF7] text-slate-900 rounded-3xl shadow-2xl overflow-hidden border-4 border-amber-300 animate-in zoom-in-95 duration-150">
        <div
          className="p-4 text-center text-white"
          style={{ backgroundColor: tile.colorHex || '#1D3557' }}
        >
          <div className="text-4xl">{tile.emoji}</div>
          <h2 className="text-xl font-extrabold mt-1">{tile.name}</h2>
          <p className="text-xs opacity-90">{tile.regionName || 'โฉนดพิเศษ'}</p>
        </div>

        <div className="p-4 space-y-3">
          <div className="flex justify-between items-center bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3">
            <span className="text-sm font-semibold text-slate-600">ราคาซื้อโฉนด</span>
            <span className="text-2xl font-black text-emerald-700">{fmt(pendingPurchase.price)}</span>
          </div>

          {tile.rent && (
            <div className="text-xs bg-slate-50 rounded-2xl p-3 space-y-1 border border-slate-200">
              <div className="flex justify-between"><span>ค่าผ่านทางเปล่า</span><b>{fmt(tile.rent[0])}</b></div>
              <div className="flex justify-between"><span>มี 1–4 บ้าน</span><b>{fmt(tile.rent[1])} – {fmt(tile.rent[4])}</b></div>
              <div className="flex justify-between text-rose-600"><span>โรงแรม 🏨</span><b>{fmt(tile.rent[5])}</b></div>
              <div className="flex justify-between text-slate-500 pt-1 border-t"><span>ค่าสร้างบ้าน/หลัง</span><span>{fmt(tile.houseCost || 0)}</span></div>
            </div>
          )}

          {!canAfford && (
            <p className="text-xs text-rose-600 font-semibold text-center">
              เงินสดไม่พอ (มี {fmt(player.cash)}) — ปิดไปกู้ธนาคารก่อนได้นะ
            </p>
          )}

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              onClick={skipPurchase}
              className="py-3 rounded-2xl bg-slate-200 text-slate-700 font-bold text-sm active:scale-95"
            >
              ผ่านก่อน
            </button>
            <button
              onClick={() => buyProperty(tile.id)}
              disabled={!canAfford}
              className="py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 disabled:opacity-40 text-white font-extrabold text-sm shadow-lg active:scale-95"
            >
              ซื้อโฉนดเลย!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const BuildPromptModal: React.FC = () => {
  const pendingBuild = useGameStore((s) => s.pendingBuild);
  const properties = useGameStore((s) => s.properties);
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const playMode = useGameStore((s) => s.playMode);
  const myPlayerId = useGameStore((s) => s.myPlayerId);
  const buildHouse = useGameStore((s) => s.buildHouse);
  const skipBuildPrompt = useGameStore((s) => s.skipBuildPrompt);

  if (!pendingBuild) return null;
  const tile = getTiles()[pendingBuild.tileId];
  const prop = properties[pendingBuild.tileId];
  const player = players[currentPlayerIndex];
  if (!tile || !prop || !player || player.isAI) return null;
  if (playMode === 'online' && player.id !== myPlayerId) return null;

  const nextLevel = prop.houses + 1;
  const isHotel = nextLevel >= 5;
  const canAfford = player.cash >= pendingBuild.cost;
  const nextRent = tile.rent ? tile.rent[Math.min(5, nextLevel)] : 0;

  return (
    <div className="fixed inset-0 z-40 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-[#FFFDF7] text-slate-900 rounded-3xl shadow-2xl overflow-hidden border-4 border-emerald-400">
        <div
          className="p-4 text-center text-white"
          style={{ backgroundColor: tile.colorHex || '#10B981' }}
        >
          <div className="text-4xl">{isHotel ? '🏨' : '🏠'}</div>
          <h2 className="text-xl font-extrabold mt-1">
            {isHotel ? `อัปเกรดเป็นโรงแรมที่ ${tile.shortName}!` : `สร้างบ้านหลังที่ ${nextLevel} ที่ ${tile.shortName}`}
          </h2>
          <p className="text-xs opacity-90">คุณเดินกลับมาหยุดที่ที่ดินของตัวเองแล้ว!</p>
        </div>

        <div className="p-4 space-y-3">
          <div className="flex justify-between items-center bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-3">
            <span className="text-sm font-semibold text-slate-600">ค่าก่อสร้าง</span>
            <span className="text-2xl font-black text-emerald-700">{fmt(pendingBuild.cost)}</span>
          </div>

          {nextRent > 0 && (
            <div className="flex justify-between items-center bg-amber-50 border border-amber-200 rounded-2xl px-4 py-2 text-xs">
              <span className="font-semibold text-amber-900">ค่าผ่านทางใหม่หลังสร้าง</span>
              <span className="font-black text-rose-600 text-sm">{fmt(nextRent)}</span>
            </div>
          )}

          {!canAfford && (
            <p className="text-xs text-rose-600 font-semibold text-center">
              เงินสดไม่พอ (มี {fmt(player.cash)}) — กดข้ามไปกู้ธนาคารก่อนได้
            </p>
          )}

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              onClick={skipBuildPrompt}
              className="py-3 rounded-2xl bg-slate-200 text-slate-700 font-bold text-sm active:scale-95"
            >
              ยังไม่สร้าง
            </button>
            <button
              onClick={() => buildHouse(tile.id)}
              disabled={!canAfford}
              className="py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 disabled:opacity-40 text-white font-extrabold text-sm shadow-lg active:scale-95"
            >
              {isHotel ? 'สร้างโรงแรมเลย! 🏨' : 'สร้างบ้านเลย! 🏠'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const EventCardModal: React.FC = () => {
  const cardDraw = useGameStore((s) => s.cardDraw);
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const playMode = useGameStore((s) => s.playMode);
  const myPlayerId = useGameStore((s) => s.myPlayerId);
  const pickCardChoice = useGameStore((s) => s.pickCardChoice);
  const dismissCard = useGameStore((s) => s.dismissCard);

  const [shuffling, setShuffling] = React.useState(false);
  const [siamsiShaking, setSiamsiShaking] = React.useState(false);
  const [stickDropped, setStickDropped] = React.useState(false);

  React.useEffect(() => {
    if (cardDraw && cardDraw.pickedIndex === null) {
      setSiamsiShaking(false);
      setStickDropped(false);
      if (cardDraw.deck === 'treasure') {
        setShuffling(true);
        const t = setTimeout(() => setShuffling(false), 680);
        return () => clearTimeout(t);
      }
    }
  }, [cardDraw?.deck, cardDraw?.choices]);

  if (!cardDraw) return null;
  const player = players[currentPlayerIndex];
  if (player?.isAI && cardDraw.pickedIndex === null) return null;

  const canInteract = !player?.isAI && (playMode === 'local' || player?.id === myPlayerId);
  const isTreasure = cardDraw.deck === 'treasure';
  const pickedCard = cardDraw.pickedIndex !== null ? cardDraw.choices[cardDraw.pickedIndex] : null;

  const handleShakeSiamSi = () => {
    if (!canInteract || siamsiShaking) return;
    setSiamsiShaking(true);
    sound.playSiamSiShake();
    setTimeout(() => {
      setStickDropped(true);
    }, 550);
    setTimeout(() => {
      setSiamsiShaking(false);
      pickCardChoice(Math.floor(Math.random() * cardDraw.choices.length));
    }, 1150);
  };

  // CHANCE DECK -> Thai Siam Si Fortune Stick Shaker!
  if (!isTreasure && !pickedCard) {
    return (
      <div className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-3xl p-5 text-center shadow-2xl border-4 border-amber-400 bg-gradient-to-b from-rose-50 via-amber-50 to-orange-100 text-slate-900">
          <div className="text-xs font-extrabold uppercase tracking-wider text-rose-700">
            🏮 เสี่ยงเซียมซีทั่วไทย
          </div>
          <h3 className="text-lg font-black text-slate-900 mt-1">
            {siamsiShaking
              ? stickDropped
                ? 'ติ้วเซียมซีหลุดออกมาแล้ว!'
                : 'กำลังเขย่ากระบอกเซียมซี...'
              : canInteract
                ? 'เขย่ากระบอกเซียมซีเสี่ยงดวง!'
                : `ลุ้น! ${player?.name} กำลังเขย่าเซียมซี...`}
          </h3>

          {/* Cute Illustrated Thai Siam Si Bamboo Cup */}
          <div className="relative h-44 flex items-end justify-center my-3">
            {/* Popping lucky bamboo stick */}
            {stickDropped && (
              <div className="animate-stick-drop absolute top-6 z-10 flex flex-col items-center">
                <div className="w-4 h-24 rounded-full bg-gradient-to-b from-rose-600 via-amber-200 to-amber-300 border-2 border-amber-700 shadow-lg flex items-center justify-center">
                  <span className="text-[9px] font-black text-rose-900 -rotate-90 whitespace-nowrap">โชค</span>
                </div>
              </div>
            )}

            <div className={`relative flex flex-col items-center ${siamsiShaking ? 'animate-siamsi-shake' : ''}`}>
              {/* Bundle of bamboo sticks poking out */}
              <div className="flex items-end justify-center gap-1 -mb-3">
                {[-18, -10, -3, 4, 11, 18].map((deg, i) => (
                  <div
                    key={i}
                    style={{ transform: `rotate(${deg}deg)` }}
                    className="w-2.5 h-14 rounded-t-full bg-gradient-to-b from-rose-500 via-amber-200 to-amber-300 border border-amber-700/60"
                  />
                ))}
              </div>
              {/* Red & Gold Siam Si Cup Body */}
              <div className="w-24 h-28 rounded-b-3xl rounded-t-xl bg-gradient-to-b from-rose-600 via-red-700 to-rose-900 border-4 border-amber-400 shadow-xl flex flex-col items-center justify-center relative overflow-hidden">
                <div className="w-full h-2.5 bg-amber-400/90 absolute top-2" />
                <div className="w-11 h-11 rounded-full bg-amber-300 border-2 border-amber-600 flex items-center justify-center shadow-inner mt-2">
                  <span className="text-lg font-black text-rose-900">เซียมซี</span>
                </div>
                <div className="w-full h-2 bg-amber-400/80 absolute bottom-2" />
              </div>
            </div>
          </div>

          {canInteract ? (
            <button
              onClick={handleShakeSiamSi}
              disabled={siamsiShaking}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-amber-500 disabled:opacity-60 text-white font-extrabold text-sm shadow-lg active:scale-95 transition"
            >
              {siamsiShaking ? '🥢 กำลังเขย่า...' : '🥢 กดเขย่ากระบอกเซียมซี!'}
            </button>
          ) : (
            <div className="w-full py-2.5 rounded-2xl bg-rose-900/10 text-rose-900 font-bold text-xs">
              รอ {player?.name} เขย่าเซียมซี...
            </div>
          )}
        </div>
      </div>
    );
  }

  // CHANCE DECK REVEAL -> Cute Thai Temple Fortune Slip (ใบคำทำนายเซียมซี)
  if (!isTreasure && pickedCard) {
    const fortuneNum = (Number(pickedCard.id.replace(/\D/g, '')) || 1);
    return (
      <div className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-3xl p-4 shadow-2xl bg-[#FFF4F2] border-4 border-rose-400 text-slate-900">
          <div className="border-2 border-dashed border-rose-300 rounded-2xl p-4 text-center bg-white/80">
            <div className="inline-block px-3 py-0.5 rounded-full bg-rose-600 text-amber-200 text-[11px] font-black tracking-wide">
              🏮 ใบคำทำนายเซียมซี • หมายเลข {fortuneNum}
            </div>
            <div className="text-5xl my-3 animate-bounce">{pickedCard.emoji}</div>
            <h3 className="text-lg font-black text-rose-950">{pickedCard.title}</h3>
            <p className="text-xs sm:text-sm text-slate-700 mt-1.5 leading-relaxed">{pickedCard.description}</p>
            <div className="mt-3 pt-2 border-t border-rose-200 text-[10px] font-semibold text-rose-500">
              “คำทำนายซุปเปอร์เศรษฐี • เก็บไว้เป็นสิริมงคล”
            </div>
          </div>

          {canInteract ? (
            <button
              onClick={dismissCard}
              className="mt-3.5 w-full py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-amber-500 text-white font-extrabold text-sm shadow-lg active:scale-95"
            >
              รับคำทำนาย! 🙏
            </button>
          ) : (
            <div className="mt-3.5 w-full py-2.5 rounded-2xl bg-rose-900/10 text-rose-900 font-bold text-xs text-center">
              รอ {player?.name} กดรับคำทำนาย...
            </div>
          )}
        </div>
      </div>
    );
  }

  // TREASURE DECK -> Stage 1 & 2: Shuffle and Pick 1 of 3 Face-Down Cards!
  if (!pickedCard) {
    return (
      <div className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
        <div
          className={`w-full max-w-sm rounded-3xl p-5 text-center shadow-2xl border-4 ${
            isTreasure
              ? 'bg-gradient-to-b from-amber-50 to-yellow-100 border-amber-400 text-slate-900'
              : 'bg-gradient-to-b from-orange-50 to-rose-100 border-orange-400 text-slate-900'
          }`}
        >
          <div className="text-xs font-extrabold uppercase tracking-wider text-amber-800">
            {isTreasure ? '🎁 หีบสมบัติยุคใหม่' : '❓ การ์ดเสี่ยงดวง 2026'}
          </div>
          <h3 className="text-lg font-black text-slate-900 mt-1">
            {shuffling
              ? 'กำลังสับไพ่...'
              : canInteract
                ? 'เลือกหยิบไพ่ 1 ใน 3 ใบ!'
                : `ลุ้น! ${player?.name} กำลังเลือกไพ่...`}
          </h3>
          <p className="text-[11px] text-slate-600 mt-0.5">
            {canInteract ? 'แตะไพ่ใบที่ถูกโฉลกเพื่อเปิดดูโชคของคุณ' : 'รอดูว่าเพื่อนจะหยิบได้ใบไหน'}
          </p>

          <div className="grid grid-cols-3 gap-2.5 my-5">
            {cardDraw.choices.map((c, idx) => (
              <button
                key={c.id}
                disabled={shuffling || !canInteract}
                onClick={() => pickCardChoice(idx)}
                className={`aspect-[2/3] rounded-2xl border-[3px] shadow-lg flex flex-col items-center justify-center gap-1.5 transition-all ${
                  shuffling ? 'animate-card-shuffle' : canInteract ? 'hover:-translate-y-2 active:scale-95 cursor-pointer' : 'opacity-90'
                } ${
                  isTreasure
                    ? 'bg-gradient-to-br from-amber-400 via-yellow-400 to-amber-500 border-white text-amber-950'
                    : 'bg-gradient-to-br from-orange-500 via-rose-500 to-pink-500 border-white text-white'
                }`}
              >
                <span className="text-3xl drop-shadow">{isTreasure ? '🎁' : '❓'}</span>
                <span className="text-[11px] font-black bg-black/15 px-2 py-0.5 rounded-full">
                  ใบที่ {idx + 1}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Stage 3: Revealed Picked Card + Teaser of the other 2 unpicked cards!
  const unpicked = cardDraw.choices.filter((_, i) => i !== cardDraw.pickedIndex);

  return (
    <div className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        className={`w-full max-w-sm rounded-3xl p-5 text-center shadow-2xl border-4 ${
          isTreasure
            ? 'bg-gradient-to-b from-amber-50 to-yellow-100 border-amber-400 text-slate-900'
            : 'bg-gradient-to-b from-orange-50 to-rose-100 border-orange-400 text-slate-900'
        }`}
      >
        <div className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
          {isTreasure ? '🎁 เปิดหีบสมบัติ!' : '❓ เปิดการ์ดเสี่ยงดวง!'} (ใบที่ {(cardDraw.pickedIndex ?? 0) + 1})
        </div>
        <div className="text-6xl my-3 animate-bounce">{pickedCard.emoji}</div>
        <h3 className="text-xl font-extrabold text-slate-900">{pickedCard.title}</h3>
        <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">{pickedCard.description}</p>

        {/* Teaser: show the other 2 unpicked cards so friends can laugh! */}
        <div className="mt-4 pt-3 border-t border-black/10">
          <div className="text-[10px] font-bold text-slate-500 mb-1.5">👀 แอบดูอีก 2 ใบที่ไม่ได้เลือก</div>
          <div className="grid grid-cols-2 gap-1.5">
            {unpicked.map((u) => (
              <div
                key={u.id}
                className="bg-white/65 border border-black/10 rounded-xl p-1.5 text-[10px] text-slate-600 flex items-center gap-1.5 text-left opacity-80"
              >
                <span className="text-base shrink-0">{u.emoji}</span>
                <span className="line-clamp-2 font-semibold leading-tight">{u.title}</span>
              </div>
            ))}
          </div>
        </div>

        {canInteract ? (
          <button
            onClick={dismissCard}
            className="mt-4 w-full py-3 rounded-2xl bg-slate-900 text-white font-extrabold text-sm shadow-lg active:scale-95"
          >
            รับทราบ!
          </button>
        ) : (
          <div className="mt-4 w-full py-2.5 rounded-2xl bg-slate-900/15 text-slate-700 font-bold text-xs">
            รอ {player?.name} กดรับทราบ...
          </div>
        )}
      </div>
    </div>
  );
};

export const TileDeedModal: React.FC = () => {
  const selectedTileId = useGameStore((s) => s.selectedTileId);
  const setSelectedTileId = useGameStore((s) => s.setSelectedTileId);
  const properties = useGameStore((s) => s.properties);
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const playMode = useGameStore((s) => s.playMode);
  const myPlayerId = useGameStore((s) => s.myPlayerId);
  const rules = useGameStore((s) => s.rules);
  const buildableTileId = useGameStore((s) => s.buildableTileId);
  const buildHouse = useGameStore((s) => s.buildHouse);
  const sellHouse = useGameStore((s) => s.sellHouse);
  const mortgageProperty = useGameStore((s) => s.mortgageProperty);
  const unmortgageProperty = useGameStore((s) => s.unmortgageProperty);
  const ownsFullGroup = useGameStore((s) => s.ownsFullGroup);
  const getBuildCost = useGameStore((s) => s.getBuildCost);

  if (selectedTileId === null) return null;
  const tile = getTiles()[selectedTileId];
  const prop = properties[selectedTileId];
  const currentPlayer = players[currentPlayerIndex];
  const owner = prop?.ownerId ? players.find((p) => p.id === prop.ownerId) : null;
  const isMyTurn = Boolean(currentPlayer && !currentPlayer.isAI && (playMode === 'local' || currentPlayer.id === myPlayerId));
  const isMyTile = Boolean(isMyTurn && prop?.ownerId === currentPlayer?.id);
  const hasMonopoly = Boolean(isMyTile && tile.colorGroup && ownsFullGroup(currentPlayer.id, tile.colorGroup));
  const isStandingHereToBuild = Boolean(isMyTile && buildableTileId === tile.id && currentPlayer?.position === tile.id);
  const canBuildHere = Boolean(isStandingHereToBuild && (rules.allowBuildWithoutMonopoly || hasMonopoly));
  const missingNames =
    tile.colorGroup && currentPlayer
      ? getGroupTileIds(tile.colorGroup)
          .filter((id) => properties[id]?.ownerId !== currentPlayer.id)
          .map((id) => getTiles()[id]?.shortName)
          .filter(Boolean)
      : [];
  const buildCost = currentPlayer ? getBuildCost(tile.id, currentPlayer.id) : tile.houseCost || 0;

  return (
    <div className="fixed inset-0 z-40 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSelectedTileId(null)}>
      <div
        className="w-full max-w-sm bg-[#FFFDF7] text-slate-900 rounded-3xl shadow-2xl overflow-hidden border-2 border-amber-300"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="p-4 text-white flex items-center justify-between"
          style={{ backgroundColor: tile.colorHex || '#1D3557' }}
        >
          <div className="flex items-center gap-2.5">
            <span className="text-3xl">{tile.emoji}</span>
            <div>
              <h3 className="font-extrabold text-lg leading-tight">{tile.name}</h3>
              <p className="text-xs opacity-90">
                {owner ? `เจ้าของ: ${owner.name}${prop?.mortgaged ? ' (จำนอง)' : ''}` : tile.description || 'ยังไม่มีเจ้าของ'}
              </p>
            </div>
          </div>
          <button onClick={() => setSelectedTileId(null)} className="p-1.5 rounded-full bg-black/20">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3 text-xs">
          {tile.price && (
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-slate-100 rounded-xl p-2.5">
                <div className="text-slate-500">ราคาที่ดิน</div>
                <div className="font-extrabold text-sm text-emerald-700">{fmt(tile.price)}</div>
              </div>
              <div className="bg-slate-100 rounded-xl p-2.5">
                <div className="text-slate-500">มูลค่าจำนอง</div>
                <div className="font-extrabold text-sm text-amber-700">{fmt(tile.mortgageValue || 0)}</div>
              </div>
            </div>
          )}

          {tile.rent && (
            <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-3 space-y-1">
              <div className="flex justify-between"><span>ที่ดินเปล่า (ครบสี ×2)</span><b>{fmt(tile.rent[0])}</b></div>
              <div className="flex justify-between"><span>🏠 1 บ้าน</span><b>{fmt(tile.rent[1])}</b></div>
              <div className="flex justify-between"><span>🏠🏠 2 บ้าน</span><b>{fmt(tile.rent[2])}</b></div>
              <div className="flex justify-between"><span>🏠🏠🏠 3 บ้าน</span><b>{fmt(tile.rent[3])}</b></div>
              <div className="flex justify-between"><span>🏠🏠🏠🏠 4 บ้าน</span><b>{fmt(tile.rent[4])}</b></div>
              <div className="flex justify-between text-rose-600 font-bold"><span>🏨 โรงแรม</span><span>{fmt(tile.rent[5])}</span></div>
            </div>
          )}

          {isMyTile && prop && (
            <div className="space-y-2 pt-1">
              {tile.type === 'property' && !prop.mortgaged && (
                <>
                  {!isStandingHereToBuild && prop.houses < 5 && (
                    <div className="text-[11px] bg-sky-50 border border-sky-200 text-sky-900 rounded-xl px-3 py-1.5 font-semibold text-center">
                      📍 ต้องเดินมาหยุดที่ช่องนี้ก่อนจึงจะสร้างบ้าน/โรงแรมเพิ่มได้ (ครั้งละ 1 ระดับ)
                    </div>
                  )}
                  {isStandingHereToBuild && !canBuildHere && missingNames.length > 0 && (
                    <div className="text-[11px] bg-amber-50 border border-amber-200 text-amber-800 rounded-xl px-3 py-1.5 font-semibold text-center">
                      🔒 ต้องถือครบสีถึงสร้างได้ (ขาด: {missingNames.join(', ')})
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => buildHouse(tile.id)}
                      disabled={!canBuildHere || prop.houses >= 5}
                      className="py-2.5 rounded-xl bg-emerald-600 disabled:opacity-40 text-white font-bold flex items-center justify-center gap-1"
                    >
                      <Building2 className="w-3.5 h-3.5" />
                      {prop.houses >= 4 ? `สร้างโรงแรม (${fmt(buildCost)})` : `สร้างบ้าน (${fmt(buildCost)})`}
                    </button>
                    <button
                      onClick={() => sellHouse(tile.id)}
                      disabled={prop.houses <= 0}
                      className="py-2.5 rounded-xl bg-amber-500 disabled:opacity-40 text-white font-bold"
                    >
                      ขายบ้าน (+{fmt(Math.round((tile.houseCost || 0) * 0.5))})
                    </button>
                  </div>
                </>
              )}

              {!prop.mortgaged ? (
                <button
                  onClick={() => mortgageProperty(tile.id)}
                  disabled={prop.houses > 0}
                  className="w-full py-2.5 rounded-xl bg-slate-800 disabled:opacity-40 text-white font-bold"
                >
                  จำนองโฉนดรับเงินสด +{fmt(tile.mortgageValue || 0)}
                </button>
              ) : (
                <button
                  onClick={() => unmortgageProperty(tile.id)}
                  className="w-full py-2.5 rounded-xl bg-blue-600 text-white font-bold"
                >
                  ไถ่ถอนโฉนดคืน (เงินต้น + ดอกเบี้ย)
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const BankModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const playMode = useGameStore((s) => s.playMode);
  const myPlayerId = useGameStore((s) => s.myPlayerId);
  const getPlayerNetWorth = useGameStore((s) => s.getPlayerNetWorth);
  const getMaxLoanAmount = useGameStore((s) => s.getMaxLoanAmount);
  const takeBankLoan = useGameStore((s) => s.takeBankLoan);
  const repayBankLoan = useGameStore((s) => s.repayBankLoan);
  const declareBankruptcy = useGameStore((s) => s.declareBankruptcy);

  if (!open) return null;
  const activePlayer = players[currentPlayerIndex];
  const player = playMode === 'online' ? players.find((p) => p.id === myPlayerId) || activePlayer : activePlayer;
  if (!player) return null;
  const canAct = Boolean(!player.isAI && (playMode === 'local' || activePlayer?.id === myPlayerId));

  const netWorth = getPlayerNetWorth(player.id);
  const maxLoan = getMaxLoanAmount(player.id);
  const remainingCredit = Math.max(0, maxLoan - player.loan);

  return (
    <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3" onClick={onClose}>
      <div
        className="w-full max-w-md bg-white text-slate-900 rounded-3xl p-5 shadow-2xl space-y-4 max-h-[85dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-lg flex items-center gap-2 text-indigo-900">
            <Landmark className="w-5 h-5 text-amber-500" /> ธนาคารซุปเปอร์เศรษฐี
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-full bg-slate-100"><X className="w-4 h-4" /></button>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-emerald-50 rounded-2xl p-2.5 border border-emerald-200">
            <div className="text-[11px] text-slate-500">เงินสด</div>
            <div className={`font-extrabold text-sm ${player.cash < 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
              {fmt(player.cash)}
            </div>
          </div>
          <div className="bg-blue-50 rounded-2xl p-2.5 border border-blue-200">
            <div className="text-[11px] text-slate-500">ทรัพย์สินรวม</div>
            <div className="font-extrabold text-sm text-blue-700">{fmt(netWorth)}</div>
          </div>
          <div className="bg-rose-50 rounded-2xl p-2.5 border border-rose-200">
            <div className="text-[11px] text-slate-500">หนี้ธนาคาร</div>
            <div className="font-extrabold text-sm text-rose-700">{fmt(player.loan)}</div>
          </div>
        </div>

        <div className="bg-slate-50 rounded-2xl p-3.5 space-y-2.5 border border-slate-200">
          <div className="flex justify-between text-xs">
            <span className="font-bold text-slate-700">วงเงินกู้คงเหลือ</span>
            <span className="font-extrabold text-emerald-700">{fmt(remainingCredit)}</span>
          </div>
          <p className="text-[11px] text-slate-500">
            กู้ได้สูงสุด 50% ของทรัพย์สิน (ขั้นต่ำ 50,000฿) • หักดอกเบี้ย 10% ทุกครั้งที่ผ่านจุด START (ถือสมบัติภาคเหนือลดเหลือ 5%)
          </p>
          <div className="grid grid-cols-3 gap-2">
            {[10000, 20000, 50000].map((amt) => (
              <button
                key={amt}
                onClick={() => takeBankLoan(amt)}
                disabled={remainingCredit < amt || !canAct}
                className="py-2.5 rounded-xl bg-indigo-600 disabled:opacity-35 text-white font-bold text-xs"
              >
                กู้ +{amt / 1000}K
              </button>
            ))}
          </div>
        </div>

        {player.loan > 0 && (
          <div className="bg-emerald-50 rounded-2xl p-3.5 space-y-2 border border-emerald-200">
            <div className="text-xs font-bold text-emerald-900">ชำระคืนหนี้ธนาคาร (เหลือ {player.loanRoundsLeft} รอบ)</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => repayBankLoan(10000)}
                disabled={player.cash < 10000 || !canAct}
                className="py-2 rounded-xl bg-emerald-600 disabled:opacity-40 text-white font-bold text-xs"
              >
                โปะหนี้ 10,000฿
              </button>
              <button
                onClick={() => repayBankLoan(player.loan)}
                disabled={player.cash < player.loan || !canAct}
                className="py-2 rounded-xl bg-emerald-800 disabled:opacity-40 text-white font-bold text-xs"
              >
                ปิดหนี้ทั้งหมด ({fmt(player.loan)})
              </button>
            </div>
          </div>
        )}

        {player.cash < 0 && canAct && (
          <button
            onClick={() => {
              declareBankruptcy();
              onClose();
            }}
            className="w-full py-2.5 rounded-xl bg-rose-600 text-white font-bold text-xs"
          >
            💀 ยอมแพ้ / ประกาศล้มละลาย
          </button>
        )}
      </div>
    </div>
  );
};

export const DeedsWalletModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const playMode = useGameStore((s) => s.playMode);
  const myPlayerId = useGameStore((s) => s.myPlayerId);
  const properties = useGameStore((s) => s.properties);
  const setSelectedTileId = useGameStore((s) => s.setSelectedTileId);

  if (!open) return null;
  const player =
    playMode === 'online'
      ? players.find((p) => p.id === myPlayerId) || players[currentPlayerIndex]
      : players[currentPlayerIndex];
  if (!player) return null;

  const myTiles = getTiles().filter((t) => properties[t.id]?.ownerId === player.id);

  return (
    <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3" onClick={onClose}>
      <div
        className="w-full max-w-md bg-white text-slate-900 rounded-3xl p-5 shadow-2xl space-y-3 max-h-[82dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-lg flex items-center gap-2">
            <ScrollText className="w-5 h-5 text-emerald-600" /> กระเป๋าโฉนดของ {player.name} ({myTiles.length})
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-full bg-slate-100"><X className="w-4 h-4" /></button>
        </div>

        {myTiles.length === 0 ? (
          <p className="text-center text-sm text-slate-400 py-8">ยังไม่มีโฉนดที่ดิน — ทอยลูกเต๋าออกไปจับจองทั่วไทยกันเลย!</p>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {myTiles.map((tile) => {
              const prop = properties[tile.id];
              return (
                <button
                  key={tile.id}
                  onClick={() => {
                    onClose();
                    setSelectedTileId(tile.id);
                  }}
                  className="text-left rounded-2xl border-2 border-slate-200 overflow-hidden hover:border-amber-400 transition"
                >
                  <div className="h-2.5" style={{ backgroundColor: tile.colorHex || '#1D3557' }} />
                  <div className="p-2.5">
                    <div className="font-bold text-xs flex items-center gap-1">
                      <span>{tile.emoji}</span> {tile.shortName}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {prop?.mortgaged
                        ? '🏷️ ติดจำนอง'
                        : prop?.houses === 5
                          ? '🏨 โรงแรม'
                          : prop?.houses
                            ? `🏠 ${prop.houses} บ้าน`
                            : 'ที่ดินเปล่า'}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export const TreasuresModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const players = useGameStore((s) => s.players);
  const properties = useGameStore((s) => s.properties);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const playMode = useGameStore((s) => s.playMode);
  const myPlayerId = useGameStore((s) => s.myPlayerId);

  if (!open) return null;
  const player =
    playMode === 'online'
      ? players.find((p) => p.id === myPlayerId) || players[currentPlayerIndex]
      : players[currentPlayerIndex];
  if (!player) return null;

  const unlockedCount = player.unlockedTreasures.length;

  return (
    <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3" onClick={onClose}>
      <div
        className="w-full max-w-md bg-gradient-to-b from-amber-50 to-white text-slate-900 rounded-3xl p-5 shadow-2xl space-y-3 max-h-[84dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-lg flex items-center gap-2 text-amber-800">
            <Sparkles className="w-5 h-5 text-amber-500" /> ตู้สมบัติ 8 ภูมิภาค ({unlockedCount}/8)
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-full bg-amber-100"><X className="w-4 h-4" /></button>
        </div>

        <div className="bg-amber-100/80 border border-amber-300 rounded-2xl p-2.5 text-[11px] text-amber-950 space-y-0.5 font-semibold">
          <div>🔓 <b>3 วิธีปลดล็อกง่ายๆ:</b></div>
          <div>1. สะสมโฉนดในสีเดียวกันแค่ <b>2 จังหวัด</b></div>
          <div>2. ลุ้นดรอปฟรี <b>35%</b> ทุกครั้งที่เปิดช่อง <b>หีบสมบัติ 🎁</b></div>
          <div>3. สร้าง <b>โรงแรม 🏨</b> บนจังหวัดใดก็ได้ ปลดล็อกสีนั้นทันที!</div>
          {unlockedCount >= 3 && (
            <div className="pt-1 text-emerald-700 font-black">
              🏆 ฉายานักล่าสมบัติเปิดใช้งานแล้ว! (+5,000฿ ทุกครั้งที่ผ่าน START)
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2">
          {REGIONAL_TREASURES.map((tr) => {
            const unlocked = player.unlockedTreasures.includes(tr.group);
            const groupIds = getGroupTileIds(tr.group);
            const ownedInGroup = groupIds.filter((id) => properties[id]?.ownerId === player.id).length;
            const pct = unlocked ? 100 : Math.min(100, Math.round((ownedInGroup / 2) * 100));

            return (
              <div
                key={tr.group}
                className={`flex items-center gap-3 p-3 rounded-2xl border-2 ${
                  unlocked ? 'bg-amber-100/75 border-amber-400 shadow-sm' : 'bg-white border-slate-200'
                }`}
              >
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center text-2xl shrink-0"
                  style={{ backgroundColor: `${tr.colorHex}28` }}
                >
                  {unlocked ? tr.emoji : '🔒'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-extrabold text-xs flex items-center gap-1.5">
                    <span>{tr.name}</span>
                    {unlocked ? (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500 text-white text-[10px]">ปลดล็อกแล้ว</span>
                    ) : (
                      <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px]">
                        {ownedInGroup}/2 จังหวัด
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-semibold text-amber-900 mt-0.5">{tr.bonusDescription}</div>
                  {!unlocked && (
                    <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mt-1.5">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: tr.colorHex }}
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const TradeModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const playMode = useGameStore((s) => s.playMode);
  const myPlayerId = useGameStore((s) => s.myPlayerId);
  const properties = useGameStore((s) => s.properties);
  const proposeTrade = useGameStore((s) => s.proposeTrade);
  const respondTrade = useGameStore((s) => s.respondTrade);

  const currentPlayer =
    playMode === 'online'
      ? players.find((p) => p.id === myPlayerId) || players[currentPlayerIndex]
      : players[currentPlayerIndex];
  const others = players.filter((p) => p.id !== currentPlayer?.id && !p.bankrupt);

  const [targetId, setTargetId] = useState(others[0]?.id || '');
  const [offerCash, setOfferCash] = useState(0);
  const [requestCash, setRequestCash] = useState(0);
  const [offerTiles, setOfferTiles] = useState<number[]>([]);
  const [requestTiles, setRequestTiles] = useState<number[]>([]);

  if (!open || !currentPlayer) return null;

  const effectiveTarget = targetId || others[0]?.id || '';
  const myTiles = getTiles().filter((t) => properties[t.id]?.ownerId === currentPlayer.id && (properties[t.id]?.houses ?? 0) === 0);
  const theirTiles = getTiles().filter((t) => properties[t.id]?.ownerId === effectiveTarget && (properties[t.id]?.houses ?? 0) === 0);

  const toggleId = (arr: number[], setArr: React.Dispatch<React.SetStateAction<number[]>>, id: number) => {
    setArr(arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]);
  };

  const handleSend = () => {
    if (!effectiveTarget) return;
    proposeTrade({
      fromPlayerId: currentPlayer.id,
      toPlayerId: effectiveTarget,
      offerCash,
      requestCash,
      offerTileIds: offerTiles,
      requestTileIds: requestTiles,
    });
    // If target is AI, auto-evaluate fairly
    const targetPlayer = players.find((p) => p.id === effectiveTarget);
    if (targetPlayer?.isAI) {
      const giveVal = offerCash + offerTiles.reduce((acc, id) => acc + (getTiles()[id]?.price ?? 0), 0);
      const getVal = requestCash + requestTiles.reduce((acc, id) => acc + (getTiles()[id]?.price ?? 0), 0);
      setTimeout(() => respondTrade(giveVal >= getVal * 0.9), 400);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3" onClick={onClose}>
      <div
        className="w-full max-w-md bg-white text-slate-900 rounded-3xl p-5 shadow-2xl space-y-3 max-h-[85dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-lg flex items-center gap-2">
            <Handshake className="w-5 h-5 text-blue-600" /> แลกเปลี่ยน / ยืมเงินเพื่อน
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-full bg-slate-100"><X className="w-4 h-4" /></button>
        </div>

        <div className="flex gap-1.5 overflow-x-auto">
          {others.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                setTargetId(p.id);
                setRequestTiles([]);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 ${
                effectiveTarget === p.id ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {p.name} ({fmt(p.cash)})
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="bg-emerald-50 rounded-2xl p-3 space-y-2">
            <div className="font-bold text-emerald-800">คุณเสนอให้</div>
            <input
              type="number"
              step={5000}
              min={0}
              max={currentPlayer.cash}
              value={offerCash}
              onChange={(e) => setOfferCash(Math.max(0, Number(e.target.value)))}
              className="w-full px-2.5 py-1.5 rounded-lg border bg-white font-bold"
              placeholder="เงินสด (฿)"
            />
            <div className="space-y-1 max-h-28 overflow-y-auto">
              {myTiles.map((t) => (
                <button
                  key={t.id}
                  onClick={() => toggleId(offerTiles, setOfferTiles, t.id)}
                  className={`w-full text-left px-2 py-1 rounded-lg ${
                    offerTiles.includes(t.id) ? 'bg-emerald-600 text-white' : 'bg-white'
                  }`}
                >
                  {t.emoji} {t.shortName}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-amber-50 rounded-2xl p-3 space-y-2">
            <div className="font-bold text-amber-800">คุณขอรับจากเพื่อน</div>
            <input
              type="number"
              step={5000}
              min={0}
              value={requestCash}
              onChange={(e) => setRequestCash(Math.max(0, Number(e.target.value)))}
              className="w-full px-2.5 py-1.5 rounded-lg border bg-white font-bold"
              placeholder="เงินสด (฿)"
            />
            <div className="space-y-1 max-h-28 overflow-y-auto">
              {theirTiles.map((t) => (
                <button
                  key={t.id}
                  onClick={() => toggleId(requestTiles, setRequestTiles, t.id)}
                  className={`w-full text-left px-2 py-1 rounded-lg ${
                    requestTiles.includes(t.id) ? 'bg-amber-500 text-white' : 'bg-white'
                  }`}
                >
                  {t.emoji} {t.shortName}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={handleSend}
          className="w-full py-3 rounded-2xl bg-blue-600 text-white font-extrabold text-sm"
        >
          ส่งข้อเสนอแลกเปลี่ยน
        </button>
      </div>
    </div>
  );
};
