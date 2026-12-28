import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BOARD_TILES } from '../data/boardData';
import { useGameStore } from '../store/gameStore';
import { ChibiAvatar } from './ChibiAvatar';
import { Dice2D } from './Dice2D';

const BOARD_PX = 820;
const ISO_ROT_X = 44; // degrees
const ISO_ROT_Z = -40; // degrees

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
  const isometric = useGameStore((s) => s.isometric);
  const setSelectedTileId = useGameStore((s) => s.setSelectedTileId);

  const containerRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 0.5 });
  const [smooth, setSmooth] = useState(true);

  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const isUserDraggingRef = useRef(false);
  const lastPinchDistRef = useRef<number | null>(null);
  const lastDragPosRef = useRef<{ x: number; y: number } | null>(null);

  const computeFitTransform = useCallback(() => {
    const el = containerRef.current;
    if (!el) return { x: 0, y: 0, scale: 0.5 };
    const rect = el.getBoundingClientRect();
    const padX = isometric ? 10 : 18;
    const padY = isometric ? 120 : 160;
    const availW = Math.max(240, rect.width - padX);
    const availH = Math.max(240, rect.height - padY);
    // In isometric diamond view, visual width is ~1.25 * BOARD_PX, height ~0.92 * BOARD_PX
    const effW = isometric ? BOARD_PX * 1.18 : BOARD_PX;
    const effH = isometric ? BOARD_PX * 0.88 : BOARD_PX;
    const scale = Math.min(availW / effW, availH / effH, 1.02);
    return { x: 0, y: -4, scale };
  }, [isometric]);

  const focusOnTile = useCallback(
    (tileId: number, zoomScale?: number) => {
      const el = containerRef.current;
      const rect = el?.getBoundingClientRect();
      const isSmallPhone = (rect?.width ?? 400) < 480;
      const targetScale = zoomScale ?? (isSmallPhone ? 0.86 : 1.0);

      const { col, row } = getTileGridPos(tileId);
      const normX = (col - 0.5) / 11 - 0.5;
      const normY = (row - 0.5) / 11 - 0.5;
      const rawX = normX * (BOARD_PX - 24);
      const rawY = normY * (BOARD_PX - 24);

      let screenX = rawX;
      let screenY = rawY;
      if (isometric) {
        const radZ = (ISO_ROT_Z * Math.PI) / 180;
        const radX = (ISO_ROT_X * Math.PI) / 180;
        const rotX = rawX * Math.cos(radZ) - rawY * Math.sin(radZ);
        const rotY = rawX * Math.sin(radZ) + rawY * Math.cos(radZ);
        screenX = rotX;
        screenY = rotY * Math.cos(radX);
      }

      setSmooth(true);
      setTransform({
        x: -screenX * targetScale,
        y: -screenY * targetScale - 10,
        scale: targetScale,
      });
    },
    [isometric]
  );

  // Fit on mount, resize, or isometric toggle
  useEffect(() => {
    const updateFit = () => {
      setSmooth(true);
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
      const el = containerRef.current;
      const isSmall = (el?.getBoundingClientRect().width ?? 400) < 480;
      setSmooth(true);
      setTransform({ x: 0, y: -4, scale: isSmall ? 0.65 : 0.85 });
      return;
    }

    if (activePlayer && !activePlayer.bankrupt) {
      focusOnTile(activePos);
    }
  }, [autoFollow, phase, currentPlayerIndex, activePos, activePlayer, focusOnTile]);

  // Explicit camera commands (+, -, reset, tap friend)
  useEffect(() => {
    if (boardCommand.seq === 0) return;
    setSmooth(true);

    if (boardCommand.type === 'reset') {
      setTransform(computeFitTransform());
      return;
    }

    if (boardCommand.type === 'zoom_in') {
      setTransform((t) => ({ ...t, scale: Math.min(2.1, t.scale * 1.25) }));
      return;
    }

    if (boardCommand.type === 'zoom_out') {
      setTransform((t) => ({ ...t, scale: Math.max(0.32, t.scale * 0.78) }));
      return;
    }

    if (boardCommand.type === 'focus_tile' && typeof boardCommand.tileId === 'number') {
      focusOnTile(boardCommand.tileId, 1.08);
    }
  }, [boardCommand.seq, boardCommand.type, boardCommand.tileId, computeFitTransform, focusOnTile]);

  const playerColorMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const p of players) map[p.id] = p.color;
    return map;
  }, [players]);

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
          scale: Math.min(2.2, Math.max(0.32, t.scale * ratio)),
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
      scale: Math.min(2.2, Math.max(0.32, t.scale * factor)),
    }));
  };

  // Counter-rotation CSS so upright pawns & center emblem stand straight up on the tilted isometric board!
  const uprightStyle: React.CSSProperties = isometric
    ? {
        transform: `rotateZ(${-ISO_ROT_Z}deg) rotateX(${-ISO_ROT_X}deg)`,
        transformStyle: 'preserve-3d',
      }
    : {};

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
      className="w-full h-full relative overflow-hidden touch-none flex items-center justify-center bg-gradient-to-b from-[#7DD3FC] via-[#BAE6FD] to-[#86EFAC] select-none"
    >
      {/* Cute Daytime Thai World Backdrop Image */}
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-90"
        style={{ backgroundImage: "url('/bg-thailand.jpg')" }}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-sky-200/20 via-transparent to-emerald-900/15" />

      {/* Pan & Zoom Outer Wrapper */}
      <div
        style={{
          transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
          transition: smooth ? 'transform 0.36s cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
          perspective: '1300px',
        }}
        className="relative flex items-center justify-center"
      >
        {/* Isometric 2.5D / Flat 2D Tilted Board Slab */}
        <div
          style={{
            width: BOARD_PX,
            height: BOARD_PX,
            transform: isometric ? `rotateX(${ISO_ROT_X}deg) rotateZ(${ISO_ROT_Z}deg)` : 'none',
            transformStyle: 'preserve-3d',
            transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="relative shrink-0 rounded-[34px] bg-gradient-to-br from-[#38BDF8] via-[#2563EB] to-[#1D4ED8] p-3.5 shadow-[0_18px_0_#1E3A8A,0_34px_65px_rgba(15,23,42,0.45)] border-[5px] border-white"
        >
          {/* Inner 11x11 Classic Board Grid */}
          <div
            style={{ transformStyle: 'preserve-3d' }}
            className="w-full h-full grid grid-cols-11 grid-rows-11 gap-[3px] bg-slate-300 rounded-[22px] relative shadow-inner"
          >
            {/* Center Miniature City Park & Upright GO + Dice */}
            <div
              style={{ gridColumn: '2 / 11', gridRow: '2 / 11', transformStyle: 'preserve-3d' }}
              className="bg-[radial-gradient(circle_at_center,#FEF9C3_0%,#DCFCE7_55%,#BAE6FD_100%)] relative flex flex-col items-center justify-center p-4 rounded-xl"
            >
              {/* Soft Park Roads */}
              <div className="pointer-events-none absolute inset-6 rounded-3xl border-[10px] border-slate-300/60" />

              {/* Upright Center Emblem & Bouncing Dice */}
              <div style={uprightStyle} className="flex flex-col items-center justify-center gap-3 z-10">
                <div className="text-center">
                  <div className="text-3xl leading-none drop-shadow">👑</div>
                  <div className="text-4xl font-black tracking-tight text-amber-400 drop-shadow-[0_3px_0_#92400E] stroke-amber-900">
                    ซุปเปอร์เศรษฐี
                  </div>
                  <div className="inline-block px-3 py-0.5 mt-0.5 rounded-full bg-slate-900/85 text-amber-200 text-[11px] font-extrabold shadow">
                    🇹🇭 ท่องเที่ยวทั่วไทย
                  </div>
                </div>

                {/* 2D Bouncing Dice */}
                <Dice2D />

                {/* Center Bank & Free Parking Pot targets for Flying Cash */}
                <div className="flex items-center gap-2.5 mt-1">
                  <div
                    id="cash-target-bank"
                    className="px-3.5 py-1.5 rounded-2xl bg-[#1D3557] text-amber-200 text-xs font-extrabold shadow-lg border-2 border-white/80 flex items-center gap-1"
                  >
                    🏦 ธนาคาร
                  </div>
                  <div
                    id="cash-target-pot"
                    className="px-3.5 py-1.5 rounded-2xl bg-emerald-500 text-white text-xs font-extrabold shadow-lg border-2 border-white flex items-center gap-1"
                  >
                    🅿️ กองกลาง {freeParkingPot.toLocaleString('th-TH')}฿
                  </div>
                </div>
              </div>
            </div>

            {/* 40 Vibrant Glossy Board Tiles */}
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
                  ? 'bg-gradient-to-br from-amber-200 to-yellow-300'
                  : tile.type === 'go_to_jail'
                    ? 'bg-gradient-to-br from-rose-200 to-red-300'
                    : tile.type === 'free_parking'
                      ? 'bg-gradient-to-br from-emerald-200 to-teal-200'
                      : tile.type === 'jail'
                        ? 'bg-gradient-to-br from-slate-200 to-indigo-200'
                        : tile.type === 'chance'
                          ? 'bg-gradient-to-br from-orange-100 to-rose-200'
                          : tile.type === 'treasure'
                            ? 'bg-gradient-to-br from-yellow-100 to-amber-200'
                            : 'bg-white';

              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedTileId(tile.id);
                  }}
                  style={{ gridColumn: col, gridRow: row }}
                  className={`${bgClass} relative flex flex-col items-center justify-between p-0.5 text-center rounded-[5px] overflow-hidden shadow-sm hover:brightness-95 transition ${
                    isActiveTile
                      ? 'ring-[3px] ring-inset ring-amber-400 z-10'
                      : isFestivalBoosted
                        ? 'ring-2 ring-inset ring-orange-400'
                        : ''
                  }`}
                >
                  {/* Glossy Property Color Header + Houses/Hotel */}
                  {tile.colorHex ? (
                    <div
                      className="w-full h-4 rounded-t-[4px] shrink-0 flex items-center justify-center shadow-inner"
                      style={{ backgroundColor: tile.colorHex }}
                    >
                      {prop && prop.houses > 0 && prop.houses < 5 && (
                        <span className="text-[8.5px] leading-none drop-shadow">
                          {'🏠'.repeat(prop.houses)}
                        </span>
                      )}
                      {prop && prop.houses === 5 && (
                        <span className="text-[11px] leading-none drop-shadow">🏨</span>
                      )}
                    </div>
                  ) : (
                    <div className="h-1 shrink-0" />
                  )}

                  {/* Tile Emoji */}
                  <div className="text-xl leading-none drop-shadow-sm">{tile.emoji}</div>

                  {/* Bold Thai Name */}
                  <div className="text-[9.5px] font-black text-slate-900 leading-tight px-0.5 line-clamp-1 w-full">
                    {tile.shortName}
                  </div>

                  {/* Price Tag */}
                  <div className="text-[8.5px] font-black leading-none pb-1">
                    {tile.price ? (
                      <span className="text-emerald-700">
                        {(tile.price / 1000).toFixed(tile.price % 1000 === 0 ? 0 : 1)}K
                      </span>
                    ) : tile.taxAmount ? (
                      <span className="text-rose-600">-{tile.taxAmount / 1000}K</span>
                    ) : tile.type === 'start' ? (
                      <span className="text-amber-900">+20K</span>
                    ) : (
                      <span className="opacity-0">.</span>
                    )}
                  </div>

                  {/* Owner Color Strip */}
                  {ownerColor && (
                    <div
                      className="absolute bottom-0 left-0 right-0 h-2"
                      style={{ backgroundColor: prop?.mortgaged ? '#64748B' : ownerColor }}
                    />
                  )}
                </button>
              );
            })}

            {/* UPRIGHT CHIBI PLAYER PAWNS — EXACTLY CENTERED ON EVERY TILE */}
            {players.map((p, idx) => {
              if (p.bankrupt) return null;
              const { col, row } = getTileGridPos(p.position);
              const sameTile = players.filter((other) => !other.bankrupt && other.position === p.position);
              const slot = Math.max(0, sameTile.findIndex((o) => o.id === p.id));
              const isActive = idx === currentPlayerIndex;

              const centerLeftPct = ((col - 0.5) / 11) * 100;
              const centerTopPct = ((row - 0.5) / 11) * 100;

              const offsetAngle = (slot / Math.max(1, sameTile.length)) * Math.PI * 2 - Math.PI / 4;
              const offsetPx = sameTile.length > 1 ? 11 : 0;
              const dx = Math.cos(offsetAngle) * offsetPx;
              const dy = Math.sin(offsetAngle) * offsetPx;

              return (
                <div
                  key={p.id}
                  style={{
                    left: `calc(${centerLeftPct}% + ${dx}px)`,
                    top: `calc(${centerTopPct}% + ${dy}px)`,
                    zIndex: isActive ? 45 : 25 + slot,
                    transformStyle: 'preserve-3d',
                  }}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-150 ease-out"
                >
                  {/* Colored Pedestal Disc lying flat on the tile center */}
                  <div
                    style={{ backgroundColor: p.color }}
                    className={`w-10 h-10 rounded-full border-[3px] border-white shadow-[0_4px_10px_rgba(0,0,0,0.4)] flex items-center justify-center ${
                      isActive ? 'ring-4 ring-amber-300' : ''
                    }`}
                  >
                    {/* Upright Standing Chibi Pawn */}
                    <div
                      style={uprightStyle}
                      className={`relative -mt-6 flex flex-col items-center ${isActive ? 'scale-110' : ''}`}
                    >
                      {/* Floating Name Badge */}
                      <div
                        className={`px-2 py-[1px] rounded-full text-[9px] font-black whitespace-nowrap shadow-md mb-0.5 border ${
                          isActive
                            ? 'bg-amber-400 text-slate-950 border-white'
                            : 'bg-slate-900/90 text-white border-white/50'
                        }`}
                      >
                        {p.name.slice(0, 8)}
                      </div>
                      <ChibiAvatar
                        token={p.token}
                        color={p.color}
                        size={44}
                        className="drop-shadow-[0_6px_6px_rgba(0,0,0,0.35)]"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
