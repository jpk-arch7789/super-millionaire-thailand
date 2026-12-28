import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BOARD_TILES } from '../data/boardData';
import { useGameStore } from '../store/gameStore';
import { TokenStyle } from '../types/game';
import { Dice2D } from './Dice2D';

const BOARD_PX = 820;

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
  const phase = useGameStore((s) => s.phase);
  const freeParkingPot = useGameStore((s) => s.freeParkingPot);
  const activeFestival = useGameStore((s) => s.activeFestival);
  const boardCommand = useGameStore((s) => s.boardCommand);
  const autoFollow = useGameStore((s) => s.autoFollow);
  const setSelectedTileId = useGameStore((s) => s.setSelectedTileId);

  const containerRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 0.48 });
  const [smooth, setSmooth] = useState(true);

  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const isUserDraggingRef = useRef(false);
  const lastPinchDistRef = useRef<number | null>(null);
  const lastDragPosRef = useRef<{ x: number; y: number } | null>(null);

  const computeFitTransform = useCallback(() => {
    const el = containerRef.current;
    if (!el) return { x: 0, y: 0, scale: 0.48 };
    const rect = el.getBoundingClientRect();
    const padX = 16;
    const padY = 165; // comfortable clearance for top bar & bottom dock
    const availW = Math.max(240, rect.width - padX);
    const availH = Math.max(240, rect.height - padY);
    const scale = Math.min(availW / BOARD_PX, availH / BOARD_PX, 1.0);
    return { x: 0, y: -8, scale };
  }, []);

  const focusOnTile = useCallback((tileId: number, zoomScale?: number) => {
    const el = containerRef.current;
    const rect = el?.getBoundingClientRect();
    const isSmallPhone = (rect?.width ?? 400) < 460;
    const targetScale = zoomScale ?? (isSmallPhone ? 0.92 : 1.05);

    const { col, row } = getTileGridPos(tileId);
    // Exact center of tile relative to board center (normalized -0.5..+0.5)
    const normX = (col - 0.5) / 11 - 0.5;
    const normY = (row - 0.5) / 11 - 0.5;
    const tileX = normX * (BOARD_PX - 24);
    const tileY = normY * (BOARD_PX - 24);

    setSmooth(true);
    setTransform({
      x: -tileX * targetScale,
      y: -tileY * targetScale - 12,
      scale: targetScale,
    });
  }, []);

  // Initial fit on mount / resize
  useEffect(() => {
    const updateFit = () => {
      setSmooth(false);
      setTransform(computeFitTransform());
    };
    updateFit();
    window.addEventListener('resize', updateFit);
    return () => window.removeEventListener('resize', updateFit);
  }, [computeFitTransform]);

  // AUTO-FOCUS: Follow the active player smoothly when their turn starts & as they walk!
  const activePlayer = players[currentPlayerIndex];
  const activePos = activePlayer?.position ?? 0;

  useEffect(() => {
    if (!autoFollow || isUserDraggingRef.current) return;

    if (phase === 'rolling') {
      // Focus cleanly on the center Dice Tray when rolling
      const el = containerRef.current;
      const isSmall = (el?.getBoundingClientRect().width ?? 400) < 460;
      setSmooth(true);
      setTransform({ x: 0, y: -8, scale: isSmall ? 0.68 : 0.85 });
      return;
    }

    if (activePlayer && !activePlayer.bankrupt) {
      focusOnTile(activePos);
    }
  }, [autoFollow, phase, currentPlayerIndex, activePos, activePlayer, focusOnTile]);

  // Respond to explicit Zoom In / Zoom Out / Reset / Focus Friend commands
  useEffect(() => {
    if (boardCommand.seq === 0) return;
    setSmooth(true);

    if (boardCommand.type === 'reset') {
      setTransform(computeFitTransform());
      return;
    }

    if (boardCommand.type === 'zoom_in') {
      setTransform((t) => ({ ...t, scale: Math.min(2.2, t.scale * 1.25) }));
      return;
    }

    if (boardCommand.type === 'zoom_out') {
      setTransform((t) => ({ ...t, scale: Math.max(0.35, t.scale * 0.78) }));
      return;
    }

    if (boardCommand.type === 'focus_tile' && typeof boardCommand.tileId === 'number') {
      focusOnTile(boardCommand.tileId, 1.15);
    }
  }, [boardCommand.seq, boardCommand.type, boardCommand.tileId, computeFitTransform, focusOnTile]);

  const playerColorMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const p of players) map[p.id] = p.color;
    return map;
  }, [players]);

  // Touch pan & pinch-to-zoom handlers
  const handlePointerDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    isUserDraggingRef.current = true;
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
        x: Math.max(-560, Math.min(560, t.x + dx)),
        y: Math.max(-560, Math.min(560, t.y + dy)),
      }));
    } else if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (lastPinchDistRef.current && lastPinchDistRef.current > 0) {
        const ratio = dist / lastPinchDistRef.current;
        setTransform((t) => ({
          ...t,
          scale: Math.min(2.3, Math.max(0.34, t.scale * ratio)),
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
      isUserDraggingRef.current = false;
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    setSmooth(false);
    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    setTransform((t) => ({
      ...t,
      scale: Math.min(2.3, Math.max(0.34, t.scale * factor)),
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
      className="w-full h-full relative overflow-hidden touch-none flex items-center justify-center bg-[radial-gradient(circle_at_center,#1E3A5F_0%,#0B1324_100%)] select-none"
    >
      {/* Pan & Zoom Transform Layer */}
      <div
        style={{
          width: BOARD_PX,
          height: BOARD_PX,
          transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
          transition: smooth ? 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
        }}
        className="relative shrink-0 rounded-[32px] bg-gradient-to-br from-[#D49A6A] via-[#C68B59] to-[#A66E3E] p-3 shadow-[0_28px_70px_rgba(0,0,0,0.6)] border-4 border-[#F2CFA0]"
      >
        {/* Inner 11x11 Classic Board Grid (Tokens use exact % inside this exact container!) */}
        <div className="w-full h-full grid grid-cols-11 grid-rows-11 gap-[2px] bg-slate-300/90 rounded-[22px] overflow-hidden relative shadow-inner">
          {/* Center Thailand Park & 2D Dice Arena */}
          <div
            style={{ gridColumn: '2 / 11', gridRow: '2 / 11' }}
            className="bg-[radial-gradient(circle_at_center,#FFFDF7_0%,#ECFDF5_65%,#DBEAFE_100%)] relative flex flex-col items-center justify-center gap-3.5 p-5 overflow-hidden"
          >
            {/* Subtle decorative Thai accents */}
            <div className="absolute top-4 left-5 text-3xl opacity-80 pointer-events-none select-none">🛕</div>
            <div className="absolute top-4 right-5 text-3xl opacity-80 pointer-events-none select-none">🏔️</div>
            <div className="absolute bottom-4 left-5 text-3xl opacity-80 pointer-events-none select-none">🏮</div>
            <div className="absolute bottom-4 right-5 text-3xl opacity-80 pointer-events-none select-none">🏝️</div>

            {/* Title Plaque */}
            <div className="text-center">
              <div className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-amber-400/25 border border-amber-500/40 text-amber-900 text-xs font-extrabold">
                🇹🇭 ท่องเที่ยวทั่วไทย
              </div>
              <h2 className="text-4xl font-black tracking-tight text-[#1D3557] drop-shadow-sm mt-0.5">
                ซุปเปอร์เศรษฐี
              </h2>
            </div>

            {/* 2D Bouncing Dice Tray */}
            <Dice2D />

            {/* Bank & Free Parking Pot targets for Flying Cash animation */}
            <div className="flex items-center gap-3 mt-1">
              <div
                id="cash-target-bank"
                className="px-4 py-1.5 rounded-2xl bg-[#1D3557] text-amber-200 text-xs font-extrabold shadow-md flex items-center gap-1.5 border border-amber-300/40"
              >
                🏦 ธนาคารกลาง
              </div>
              <div
                id="cash-target-pot"
                className="px-4 py-1.5 rounded-2xl bg-emerald-600 text-white text-xs font-extrabold shadow-md flex items-center gap-1.5 border border-emerald-300/60"
              >
                🅿️ กองกลาง {freeParkingPot.toLocaleString('th-TH')}฿
              </div>
            </div>
          </div>

          {/* 40 Clickable Cute Board Tiles */}
          {BOARD_TILES.map((tile) => {
            const { col, row } = getTileGridPos(tile.id);
            const prop = properties[tile.id];
            const ownerColor = prop?.ownerId ? playerColorMap[prop.ownerId] : null;
            const isActiveTile = activePlayer && !activePlayer.bankrupt && activePlayer.position === tile.id;
            const isFestivalBoosted =
              activeFestival &&
              (activeFestival.targetTileIds?.includes(tile.id) ||
                (tile.colorGroup && activeFestival.targetGroups?.includes(tile.colorGroup)));

            const bgClass =
              tile.type === 'start'
                ? 'bg-gradient-to-br from-amber-100 to-amber-200'
                : tile.type === 'go_to_jail'
                  ? 'bg-gradient-to-br from-rose-100 to-rose-200'
                  : tile.type === 'free_parking'
                    ? 'bg-gradient-to-br from-emerald-100 to-teal-100'
                    : tile.type === 'jail'
                      ? 'bg-gradient-to-br from-indigo-100 to-slate-200'
                      : tile.type === 'chance'
                        ? 'bg-gradient-to-br from-rose-50 to-orange-100'
                        : tile.type === 'treasure'
                          ? 'bg-gradient-to-br from-amber-50 to-yellow-100'
                          : 'bg-[#FFFDF9]';

            return (
              <button
                key={tile.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedTileId(tile.id);
                }}
                style={{ gridColumn: col, gridRow: row }}
                className={`${bgClass} relative flex flex-col items-center justify-between p-0.5 text-center overflow-hidden hover:brightness-95 transition ${
                  isActiveTile
                    ? 'ring-[3px] ring-inset ring-amber-400 z-10'
                    : isFestivalBoosted
                      ? 'ring-2 ring-inset ring-orange-400'
                      : ''
                }`}
              >
                {/* Property Color Header + Houses/Hotel */}
                {tile.colorHex ? (
                  <div
                    className="w-full h-3.5 rounded-t-[4px] shrink-0 flex items-center justify-center shadow-inner"
                    style={{ backgroundColor: tile.colorHex }}
                  >
                    {prop && prop.houses > 0 && prop.houses < 5 && (
                      <span className="text-[8px] leading-none drop-shadow">
                        {'🏠'.repeat(prop.houses)}
                      </span>
                    )}
                    {prop && prop.houses === 5 && (
                      <span className="text-[10px] leading-none drop-shadow">🏨</span>
                    )}
                  </div>
                ) : (
                  <div className="h-1 shrink-0" />
                )}

                {/* Tile Emoji */}
                <div className="text-xl leading-none drop-shadow-sm">{tile.emoji}</div>

                {/* Crisp Thai Short Name */}
                <div className="text-[9.5px] font-extrabold text-slate-900 leading-tight px-0.5 line-clamp-1 w-full">
                  {tile.shortName}
                </div>

                {/* Price / Tax Pill */}
                <div className="text-[8.5px] font-black leading-none pb-1">
                  {tile.price ? (
                    <span className="text-emerald-700">
                      {(tile.price / 1000).toFixed(tile.price % 1000 === 0 ? 0 : 1)}K
                    </span>
                  ) : tile.taxAmount ? (
                    <span className="text-rose-600">-{tile.taxAmount / 1000}K</span>
                  ) : tile.type === 'start' ? (
                    <span className="text-amber-800">+20K</span>
                  ) : (
                    <span className="opacity-0">.</span>
                  )}
                </div>

                {/* Owner Color Bar */}
                {ownerColor && (
                  <div
                    className="absolute bottom-0 left-0 right-0 h-1.5"
                    style={{ backgroundColor: prop?.mortgaged ? '#64748B' : ownerColor }}
                  />
                )}
              </button>
            );
          })}

          {/* EXACTLY CENTERED 2D Player Tokens Overlay */}
          {players.map((p, idx) => {
            if (p.bankrupt) return null;
            const { col, row } = getTileGridPos(p.position);
            const sameTile = players.filter((other) => !other.bankrupt && other.position === p.position);
            const slot = Math.max(0, sameTile.findIndex((o) => o.id === p.id));
            const isActive = idx === currentPlayerIndex;

            // Exact % center of the tile inside the 11x11 grid!
            const centerLeftPct = ((col - 0.5) / 11) * 100;
            const centerTopPct = ((row - 0.5) / 11) * 100;

            // Tight symmetric offset when 2+ players stand on the same tile
            const offsetAngle = (slot / Math.max(1, sameTile.length)) * Math.PI * 2 - Math.PI / 4;
            const offsetPx = sameTile.length > 1 ? 10 : 0;
            const dx = Math.cos(offsetAngle) * offsetPx;
            const dy = Math.sin(offsetAngle) * offsetPx;

            return (
              <div
                key={p.id}
                style={{
                  left: `calc(${centerLeftPct}% + ${dx}px)`,
                  top: `calc(${centerTopPct}% + ${dy}px)`,
                  zIndex: isActive ? 35 : 20 + slot,
                }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-150 ease-out"
              >
                {/* Name Tag positioned ABOVE the circle so the circle stays dead-center in the tile! */}
                <div
                  className={`absolute -top-4 left-1/2 -translate-x-1/2 px-1.5 py-[1px] rounded-full text-[8px] font-black whitespace-nowrap shadow-md border ${
                    isActive
                      ? 'bg-amber-400 text-slate-950 border-white'
                      : 'bg-slate-900/90 text-white border-white/30'
                  }`}
                >
                  {p.name.slice(0, 8)}
                </div>

                {/* Centered Token Circle */}
                <div
                  style={{ backgroundColor: p.color }}
                  className={`w-9 h-9 rounded-full border-[2.5px] border-white shadow-[0_4px_10px_rgba(0,0,0,0.4)] flex items-center justify-center text-lg ${
                    isActive ? 'ring-4 ring-amber-300/90 scale-110' : ''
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
