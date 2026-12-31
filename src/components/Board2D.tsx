import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getBoardTiles } from '../data/boardData';
import { getMapById } from '../data/mapsData';
import { useGameStore } from '../store/gameStore';
import { fmtBaht } from '../utils/format';
import { ChibiAvatar } from './ChibiAvatar';
import { Dice2D } from './Dice2D';

const BOARD_PX = 960;
const GRID_DIM = 13;

// Map tile ID (0..47) to 1-based CSS Grid (col, row) on a 13x13 straight 48-tile board
function getTileGridPos(id: number): { col: number; row: number } {
  if (id === 0) return { col: 13, row: 13 };
  if (id > 0 && id < 12) return { col: 13 - id, row: 13 };
  if (id === 12) return { col: 1, row: 13 };
  if (id > 12 && id < 24) return { col: 1, row: 13 - (id - 12) };
  if (id === 24) return { col: 1, row: 1 };
  if (id > 24 && id < 36) return { col: 1 + (id - 24), row: 1 };
  if (id === 36) return { col: 13, row: 1 };
  return { col: 13, row: 1 + (id - 36) };
}

export const Board2D: React.FC = () => {
  const rules = useGameStore((s) => s.rules);
  const properties = useGameStore((s) => s.properties);
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const phase = useGameStore((s) => s.phase);
  const freeParkingPot = useGameStore((s) => s.freeParkingPot);
  const activeFestival = useGameStore((s) => s.activeFestival);
  const boardCommand = useGameStore((s) => s.boardCommand);
  const autoFollow = useGameStore((s) => s.autoFollow);
  const setSelectedTileId = useGameStore((s) => s.setSelectedTileId);

  const tiles = useMemo(() => getBoardTiles(rules.mapId), [rules.mapId]);
  const mapCfg = useMemo(() => getMapById(rules.mapId), [rules.mapId]);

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
    const padX = 12;
    const padY = 125; // extra room now that HUD is ultra-clean!
    const availW = Math.max(240, rect.width - padX);
    const availH = Math.max(240, rect.height - padY);
    const scale = Math.min(availW / BOARD_PX, availH / BOARD_PX, 1.0);
    return { x: 0, y: -6, scale };
  }, []);

  const focusOnTile = useCallback((tileId: number, zoomScale?: number) => {
    const el = containerRef.current;
    const rect = el?.getBoundingClientRect();
    const isSmallPhone = (rect?.width ?? 400) < 480;
    const targetScale = zoomScale ?? (isSmallPhone ? 0.92 : 1.05);

    const { col, row } = getTileGridPos(tileId);
    const normX = (col - 0.5) / GRID_DIM - 0.5;
    const normY = (row - 0.5) / GRID_DIM - 0.5;
    const tileX = normX * (BOARD_PX - 28);
    const tileY = normY * (BOARD_PX - 28);

    setSmooth(true);
    setTransform({
      x: -tileX * targetScale,
      y: -tileY * targetScale - 10,
      scale: targetScale,
    });
  }, []);

  // Fit cleanly on mount & resize
  useEffect(() => {
    const updateFit = () => {
      setSmooth(false);
      setTransform(computeFitTransform());
    };
    updateFit();
    window.addEventListener('resize', updateFit);
    return () => window.removeEventListener('resize', updateFit);
  }, [computeFitTransform]);

  // AUTO-FOCUS: Smoothly follow the active player on their turn & while walking!
  const activePlayer = players[currentPlayerIndex];
  const activePos = activePlayer?.position ?? 0;

  useEffect(() => {
    if (!autoFollow || isUserDraggingRef.current) return;

    if (phase === 'rolling') {
      const el = containerRef.current;
      const isSmall = (el?.getBoundingClientRect().width ?? 400) < 480;
      setSmooth(true);
      setTransform({ x: 0, y: -6, scale: isSmall ? 0.68 : 0.85 });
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
      focusOnTile(boardCommand.tileId, 1.15);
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
      {/* Cheerful Daytime Thai Backdrop */}
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-80"
        style={{ backgroundImage: "url('/bg-thailand.jpg')" }}
      />
      <div className="pointer-events-none absolute inset-0 bg-white/15" />

      {/* Straight, Flat, Kid-Friendly 2D Board */}
      <div
        style={{
          width: BOARD_PX,
          height: BOARD_PX,
          transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
          transition: smooth ? 'transform 0.34s cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
        }}
        className="relative shrink-0 rounded-[32px] bg-gradient-to-br from-[#38BDF8] via-[#2563EB] to-[#1D4ED8] p-3.5 shadow-[0_14px_0_#1E3A8A,0_28px_60px_rgba(15,23,42,0.45)] border-[5px] border-white"
      >
        {/* Inner 13x13 Straight Grid (48 Tiles!) */}
        <div
          style={{
            gridTemplateColumns: 'repeat(13, minmax(0, 1fr))',
            gridTemplateRows: 'repeat(13, minmax(0, 1fr))',
          }}
          className="w-full h-full grid gap-[3px] bg-sky-200/90 p-1 rounded-[22px] relative shadow-inner"
        >
          {/* Clean, Bright Center Park & 2D Dice Tray */}
          <div
            style={{ gridColumn: '2 / 13', gridRow: '2 / 13' }}
            className="bg-[radial-gradient(circle_at_center,#FFFDF7_0%,#ECFDF5_60%,#DBEAFE_100%)] rounded-2xl relative flex flex-col items-center justify-center gap-4 p-6 overflow-hidden border-2 border-white shadow-inner"
          >
            {/* Cute corner illustrations */}
            <div className="absolute top-4 left-5 text-4xl opacity-85 pointer-events-none">🛕</div>
            <div className="absolute top-4 right-5 text-4xl opacity-85 pointer-events-none">🏔️</div>
            <div className="absolute bottom-4 left-5 text-4xl opacity-85 pointer-events-none">🏮</div>
            <div className="absolute bottom-4 right-5 text-4xl opacity-85 pointer-events-none">🏝️</div>

            {/* Crisp Title */}
            <div className="text-center">
              <div className="text-4xl leading-none drop-shadow">👑</div>
              <h2 className="text-5xl font-black tracking-tight text-[#1D3557] drop-shadow-sm mt-1">
                ซุปเปอร์เศรษฐี
              </h2>
              <div className="inline-block px-4 py-1 mt-1.5 rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow border-2 border-white">
                {mapCfg.emoji} {mapCfg.name} • 48 ช่อง
              </div>
            </div>

            {/* Big Crisp 2D Bouncing Dice */}
            <Dice2D />

            {/* Bank & Free Parking Pot Badges (Targets for Flying Cash!) */}
            <div className="flex items-center gap-3 mt-1">
              <div
                id="cash-target-bank"
                className="px-4 py-2 rounded-2xl bg-[#1D3557] text-amber-200 text-sm font-black shadow-md border-2 border-white flex items-center gap-1.5"
              >
                🏦 ธนาคารกลาง
              </div>
              <div
                id="cash-target-pot"
                className="px-4 py-2 rounded-2xl bg-emerald-500 text-white text-sm font-black shadow-md border-2 border-white flex items-center gap-1.5"
              >
                🅿️ กองกลาง {fmtBaht(freeParkingPot)}
              </div>
            </div>
          </div>

          {/* 48 Super Clear, Kid-Friendly Straight Tiles */}
          {tiles.map((tile) => {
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
                ? 'bg-gradient-to-b from-amber-200 to-yellow-300'
                : tile.type === 'go_to_jail'
                  ? 'bg-gradient-to-b from-rose-200 to-red-300'
                  : tile.type === 'free_parking'
                    ? 'bg-gradient-to-b from-emerald-200 to-teal-200'
                    : tile.type === 'jail'
                      ? 'bg-gradient-to-b from-indigo-100 to-slate-200'
                      : tile.type === 'chance'
                        ? 'bg-gradient-to-b from-orange-100 to-rose-200'
                        : tile.type === 'treasure'
                          ? 'bg-gradient-to-b from-yellow-100 to-amber-200'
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
                className={`${bgClass} relative flex flex-col items-center justify-between p-0.5 text-center rounded-lg overflow-hidden shadow-sm border border-slate-300/80 hover:brightness-95 transition ${
                  isActiveTile
                    ? 'ring-[3.5px] ring-amber-400 border-amber-500 z-10'
                    : isFestivalBoosted
                      ? 'ring-2 ring-orange-400'
                      : ''
                }`}
              >
                {/* Property Color Header + Houses / Hotel */}
                {tile.colorHex ? (
                  <div
                    className="w-full h-4 rounded-t-[5px] shrink-0 flex items-center justify-center shadow-inner"
                    style={{ backgroundColor: tile.colorHex }}
                  >
                    {prop && prop.houses > 0 && prop.houses < 5 && (
                      <span className="text-[9px] leading-none drop-shadow">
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

                {/* Big Cute Tile Emoji */}
                <div className="text-2xl leading-none drop-shadow-sm">{tile.emoji}</div>

                {/* Big Clear Thai Name */}
                <div className="text-[10.5px] font-black text-slate-900 leading-tight px-0.5 line-clamp-1 w-full">
                  {tile.shortName}
                </div>

                {/* Clear Price / Tax Pill */}
                <div className="text-[9.5px] font-black leading-none pb-1">
                  {tile.price ? (
                    <span className="text-emerald-700">
                      {(tile.price / 1000).toFixed(tile.price % 1000 === 0 ? 0 : 1)}K
                    </span>
                  ) : tile.taxAmount ? (
                    <span className="text-rose-600">-{tile.taxAmount / 1000}K</span>
                  ) : tile.type === 'start' ? (
                    <span className="text-amber-950">+20K</span>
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

          {/* Centered Cute Chibi Pawns */}
          {players.map((p, idx) => {
            if (p.bankrupt) return null;
            const { col, row } = getTileGridPos(p.position);
            const sameTile = players.filter((other) => !other.bankrupt && other.position === p.position);
            const slot = Math.max(0, sameTile.findIndex((o) => o.id === p.id));
            const isActive = idx === currentPlayerIndex;

            const centerLeftPct = ((col - 0.5) / GRID_DIM) * 100;
            const centerTopPct = ((row - 0.5) / GRID_DIM) * 100;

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
                  zIndex: isActive ? 40 : 20 + slot,
                }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-150 ease-out"
              >
                {/* Name Tag directly above pawn */}
                <div
                  className={`absolute -top-4 left-1/2 -translate-x-1/2 px-1.5 py-[1px] rounded-full text-[8.5px] font-black whitespace-nowrap shadow-md border ${
                    isActive
                      ? 'bg-amber-400 text-slate-950 border-white'
                      : 'bg-slate-900/90 text-white border-white/60'
                  }`}
                >
                  {p.name.slice(0, 8)}
                </div>

                {/* Centered Chibi Pawn Circle */}
                <div
                  className={`rounded-full shadow-[0_4px_10px_rgba(0,0,0,0.4)] ${
                    isActive ? 'ring-4 ring-amber-300 scale-110' : ''
                  }`}
                >
                  <ChibiAvatar token={p.token} color={p.color} size={38} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
