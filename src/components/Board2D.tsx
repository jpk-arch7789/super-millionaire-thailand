import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BOARD_TILES } from '../data/boardData';
import { useGameStore } from '../store/gameStore';
import { TokenStyle } from '../types/game';
import { Dice2D } from './Dice2D';

const BOARD_PX = 760;
const CELL_PX = BOARD_PX / 11;

const TOKEN_EMOJI: Record<TokenStyle, string> = {
  tuktuk: '🛺',
  elephant: '🐘',
  longtail: '🛶',
  chada: '👑',
  coconut: '🥥',
  star: '⭐',
};

// Map tile ID (0..39) to 1-based CSS Grid (col, row) on an 11x11 board
function getTileGridPos(id: number): { col: number; row: number } {
  if (id === 0) return { col: 11, row: 11 };
  if (id > 0 && id < 10) return { col: 11 - id, row: 11 };
  if (id === 10) return { col: 1, row: 11 };
  if (id > 10 && id < 20) return { col: 1, row: 11 - (id - 10) };
  if (id === 20) return { col: 1, row: 1 };
  if (id > 20 && id < 30) return { col: 1 + (id - 20), row: 1 };
  if (id === 30) return { col: 11, row: 1 };
  return { col: 11, row: 1 + (id - 30) };
}

export const Board2D: React.FC = () => {
  const properties = useGameStore((s) => s.properties);
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const freeParkingPot = useGameStore((s) => s.freeParkingPot);
  const activeFestival = useGameStore((s) => s.activeFestival);
  const boardCommand = useGameStore((s) => s.boardCommand);
  const setSelectedTileId = useGameStore((s) => s.setSelectedTileId);

  const containerRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 0.5 });
  const [smooth, setSmooth] = useState(true);

  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const lastPinchDistRef = useRef<number | null>(null);
  const lastDragPosRef = useRef<{ x: number; y: number } | null>(null);

  const computeFitTransform = () => {
    const el = containerRef.current;
    if (!el) return { x: 0, y: 0, scale: 0.5 };
    const rect = el.getBoundingClientRect();
    const padX = 18;
    const padY = 140; // leave comfortable space for top & bottom HUD
    const availW = Math.max(240, rect.width - padX);
    const availH = Math.max(240, rect.height - padY);
    const scale = Math.min(availW / BOARD_PX, availH / BOARD_PX, 1.05);
    return { x: 0, y: -6, scale };
  };

  useEffect(() => {
    const updateFit = () => {
      setSmooth(false);
      setTransform(computeFitTransform());
    };
    updateFit();
    window.addEventListener('resize', updateFit);
    return () => window.removeEventListener('resize', updateFit);
  }, []);

  // Respond to Zoom In / Zoom Out / Reset / Focus Friend Tile commands
  useEffect(() => {
    if (boardCommand.seq === 0) return;
    setSmooth(true);

    if (boardCommand.type === 'reset') {
      setTransform(computeFitTransform());
      return;
    }

    if (boardCommand.type === 'zoom_in') {
      setTransform((t) => ({ ...t, scale: Math.min(2.2, t.scale * 1.28) }));
      return;
    }

    if (boardCommand.type === 'zoom_out') {
      setTransform((t) => ({ ...t, scale: Math.max(0.38, t.scale * 0.78) }));
      return;
    }

    if (boardCommand.type === 'focus_tile' && typeof boardCommand.tileId === 'number') {
      const { col, row } = getTileGridPos(boardCommand.tileId);
      const tileCenterX = (col - 0.5) * CELL_PX - BOARD_PX / 2;
      const tileCenterY = (row - 0.5) * CELL_PX - BOARD_PX / 2;
      const targetScale = 1.25;
      setTransform({
        x: -tileCenterX * targetScale,
        y: -tileCenterY * targetScale,
        scale: targetScale,
      });
    }
  }, [boardCommand.seq, boardCommand.type, boardCommand.tileId]);

  const playerColorMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const p of players) map[p.id] = p.color;
    return map;
  }, [players]);

  // Smooth touch pan & pinch-to-zoom handlers
  const handlePointerDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    setSmooth(false);

    if (pointersRef.current.size === 1) {
      lastDragPosRef.current = { x: e.clientX, y: e.clientY };
    } else if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      lastPinchDistRef.current = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1 && lastDragPosRef.current) {
      const dx = e.clientX - lastDragPosRef.current.x;
      const dy = e.clientY - lastDragPosRef.current.y;
      lastDragPosRef.current = { x: e.clientX, y: e.clientY };
      setTransform((t) => ({
        ...t,
        x: Math.max(-520, Math.min(520, t.x + dx)),
        y: Math.max(-520, Math.min(520, t.y + dy)),
      }));
    } else if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (lastPinchDistRef.current && lastPinchDistRef.current > 0) {
        const ratio = dist / lastPinchDistRef.current;
        setTransform((t) => ({
          ...t,
          scale: Math.min(2.3, Math.max(0.36, t.scale * ratio)),
        }));
      }
      lastPinchDistRef.current = dist;
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) lastPinchDistRef.current = null;
    if (pointersRef.current.size === 1) {
      const only = Array.from(pointersRef.current.values())[0];
      lastDragPosRef.current = { x: only.x, y: only.y };
    } else {
      lastDragPosRef.current = null;
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    setSmooth(false);
    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    setTransform((t) => ({
      ...t,
      scale: Math.min(2.3, Math.max(0.36, t.scale * factor)),
    }));
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
      className="w-full h-full relative overflow-hidden touch-none flex items-center justify-center bg-[radial-gradient(circle_at_center,#1E3A5F_0%,#0F172A_100%)] select-none"
    >
      {/* Pan & Zoom Transform Layer */}
      <div
        style={{
          width: BOARD_PX,
          height: BOARD_PX,
          transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
          transition: smooth ? 'transform 0.32s cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
        }}
        className="relative shrink-0 rounded-[28px] bg-[#C68B59] p-2.5 shadow-[0_24px_60px_rgba(0,0,0,0.55)] border-4 border-[#E6B88A]"
      >
        {/* 11x11 Classic Thai Board Grid */}
        <div className="w-full h-full grid grid-cols-11 grid-rows-11 gap-[2px] bg-slate-400/80 rounded-2xl overflow-hidden relative">
          {/* Center Thailand Diorama & 2D Dice Arena */}
          <div
            style={{ gridColumn: '2 / 11', gridRow: '2 / 11' }}
            className="bg-gradient-to-br from-[#ECFDF5] via-[#FFFBEB] to-[#E0F2FE] relative flex flex-col items-center justify-center gap-3 p-4 overflow-hidden"
          >
            {/* Cute decorative corner landmarks */}
            <div className="absolute top-3 left-4 text-3xl opacity-80 pointer-events-none">🛕</div>
            <div className="absolute top-3 right-4 text-3xl opacity-80 pointer-events-none">🏔️</div>
            <div className="absolute bottom-3 left-4 text-3xl opacity-80 pointer-events-none">🎁</div>
            <div className="absolute bottom-3 right-4 text-3xl opacity-80 pointer-events-none">🏝️</div>

            {/* Title Banner */}
            <div className="text-center">
              <div className="inline-block px-3 py-0.5 rounded-full bg-amber-400/30 border border-amber-500/40 text-amber-900 text-[11px] font-extrabold">
                🇹🇭 ท่องเที่ยวทั่วไทย 2D
              </div>
              <h2 className="text-3xl font-black tracking-tight text-[#1D3557] drop-shadow-sm mt-0.5">
                ซุปเปอร์เศรษฐี
              </h2>
            </div>

            {/* 2D Bouncing Dice Tray */}
            <Dice2D />

            {/* Center Bank & Free Parking Pot targets for Flying Cash animation */}
            <div className="flex items-center gap-3 mt-1">
              <div
                id="cash-target-bank"
                className="px-3.5 py-1.5 rounded-2xl bg-indigo-900 text-amber-200 text-xs font-extrabold shadow-md flex items-center gap-1.5 border border-indigo-400/40"
              >
                🏦 ธนาคารกลาง
              </div>
              <div
                id="cash-target-pot"
                className="px-3.5 py-1.5 rounded-2xl bg-emerald-700 text-white text-xs font-extrabold shadow-md flex items-center gap-1.5 border border-emerald-300/50"
              >
                🅿️ กองกลาง {freeParkingPot.toLocaleString('th-TH')}฿
              </div>
            </div>
          </div>

          {/* 40 Clickable Board Tiles */}
          {BOARD_TILES.map((tile) => {
            const { col, row } = getTileGridPos(tile.id);
            const prop = properties[tile.id];
            const ownerColor = prop?.ownerId ? playerColorMap[prop.ownerId] : null;
            const isFestivalBoosted =
              activeFestival &&
              (activeFestival.targetTileIds?.includes(tile.id) ||
                (tile.colorGroup && activeFestival.targetGroups?.includes(tile.colorGroup)));

            const bgClass =
              tile.type === 'start'
                ? 'bg-amber-100'
                : tile.type === 'go_to_jail'
                  ? 'bg-rose-100'
                  : tile.type === 'free_parking'
                    ? 'bg-emerald-100'
                    : tile.type === 'jail'
                      ? 'bg-indigo-100'
                      : tile.type === 'chance'
                        ? 'bg-orange-100'
                        : tile.type === 'treasure'
                          ? 'bg-yellow-100'
                          : 'bg-[#FFFDF7]';

            return (
              <button
                key={tile.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedTileId(tile.id);
                }}
                style={{ gridColumn: col, gridRow: row }}
                className={`${bgClass} relative flex flex-col items-center justify-between p-0.5 text-center overflow-hidden hover:brightness-95 active:scale-95 transition ${
                  isFestivalBoosted ? 'ring-2 ring-inset ring-amber-400' : ''
                }`}
              >
                {/* Property Color Header */}
                {tile.colorHex ? (
                  <div
                    className="w-full h-2.5 rounded-t-[3px] shrink-0 flex items-center justify-center gap-0.5"
                    style={{ backgroundColor: tile.colorHex }}
                  >
                    {prop && prop.houses > 0 && prop.houses < 5 && (
                      <span className="text-[7px] leading-none tracking-tighter">
                        {'🏠'.repeat(prop.houses)}
                      </span>
                    )}
                    {prop && prop.houses === 5 && <span className="text-[8px] leading-none">🏨</span>}
                  </div>
                ) : (
                  <div className="h-1 shrink-0" />
                )}

                {/* Emoji */}
                <div className="text-lg leading-none">{tile.emoji}</div>

                {/* Short Thai Name */}
                <div className="text-[8.5px] font-extrabold text-slate-900 leading-tight px-0.5 line-clamp-1 w-full">
                  {tile.shortName}
                </div>

                {/* Price / Tax */}
                <div className="text-[8px] font-bold leading-none pb-0.5">
                  {tile.price ? (
                    <span className="text-emerald-700">{(tile.price / 1000).toFixed(tile.price % 1000 === 0 ? 0 : 1)}K</span>
                  ) : tile.taxAmount ? (
                    <span className="text-rose-600">-{tile.taxAmount / 1000}K</span>
                  ) : tile.type === 'start' ? (
                    <span className="text-amber-700">+20K</span>
                  ) : (
                    <span className="opacity-0">.</span>
                  )}
                </div>

                {/* Owner Strip Indicator */}
                {ownerColor && (
                  <div
                    className="absolute bottom-0 left-0 right-0 h-1.5"
                    style={{ backgroundColor: prop?.mortgaged ? '#64748B' : ownerColor }}
                  />
                )}
              </button>
            );
          })}

          {/* Animated 2D Player Tokens Overlay */}
          {players.map((p, idx) => {
            if (p.bankrupt) return null;
            const { col, row } = getTileGridPos(p.position);
            const sameTile = players.filter((other) => !other.bankrupt && other.position === p.position);
            const slot = Math.max(0, sameTile.findIndex((o) => o.id === p.id));
            const isActive = idx === currentPlayerIndex;

            const offsetAngle = (slot / Math.max(1, sameTile.length)) * Math.PI * 2;
            const offsetR = sameTile.length > 1 ? 12 : 0;
            const leftPx = (col - 0.5) * CELL_PX + Math.cos(offsetAngle) * offsetR;
            const topPx = (row - 0.5) * CELL_PX + Math.sin(offsetAngle) * offsetR;

            return (
              <div
                key={p.id}
                style={{
                  left: leftPx,
                  top: topPx,
                  zIndex: isActive ? 30 : 20 + slot,
                }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-150 ease-out flex flex-col items-center"
              >
                {/* Floating Name Tag */}
                <div
                  className={`px-1.5 py-0.5 rounded-full text-[8px] font-black whitespace-nowrap shadow-md mb-0.5 border ${
                    isActive
                      ? 'bg-amber-400 text-slate-950 border-white scale-105'
                      : 'bg-slate-900/90 text-white border-white/30'
                  }`}
                >
                  {p.name.slice(0, 8)}
                </div>
                {/* Cute Token Badge */}
                <div
                  style={{ backgroundColor: p.color }}
                  className={`w-8 h-8 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-base ${
                    isActive ? 'ring-4 ring-amber-300/80 animate-bounce' : ''
                  }`}
                >
                  {TOKEN_EMOJI[p.token] || '⭐'}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
