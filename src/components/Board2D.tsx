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

      {/* Straight, Flat, Kawaii Pastel 48-Tile 2D Board */}
      <div
        style={{
          width: BOARD_PX,
          height: BOARD_PX,
          transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
          transition: smooth ? 'transform 0.34s cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
        }}
        className="relative shrink-0 rounded-[36px] bg-gradient-to-b from-[#60A5FA] via-[#3B82F6] to-[#2563EB] p-3.5 shadow-[0_12px_0_#1D4ED8,0_24px_50px_rgba(30,58,138,0.4)] border-[5px] border-white"
      >
        {/* Inner 13x13 Straight Grid (48 Tiles!) */}
        <div
          style={{
            gridTemplateColumns: 'repeat(13, minmax(0, 1fr))',
            gridTemplateRows: 'repeat(13, minmax(0, 1fr))',
          }}
          className="w-full h-full grid gap-[3px] bg-[#BFDBFE] p-1.5 rounded-[26px] relative shadow-inner"
        >
          {/* Bright Pastel Daytime Thailand Center Park & Cartoon Logo */}
          <div
            style={{ gridColumn: '2 / 13', gridRow: '2 / 13' }}
            className="rounded-2xl relative flex flex-col items-center justify-center gap-4 p-6 overflow-hidden border-[3px] border-white shadow-inner bg-gradient-to-b from-[#BAE6FD] via-[#E0F2FE] to-[#DCFCE7]"
          >
            {/* Scenic Thailand Pastel Backdrop inside center park */}
            <div
              className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-55"
              style={{ backgroundImage: "url('/bg-thailand.jpg')" }}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-sky-200/40 via-white/20 to-emerald-100/45" />

            {/* Glossy Cartoon Title Banner (matches reference image #2!) */}
            <div className="relative z-10 text-center flex flex-col items-center">
              <div className="text-4xl leading-none drop-shadow -mb-1">👑</div>
              <div className="flex items-center gap-2">
                <span className="text-3xl drop-shadow -rotate-12">🎲</span>
                <h2 className="text-5xl font-bold tracking-tight kawaii-stroke">
                  <span className="text-[#38BDF8]">ซุปเปอร์</span>
                  <span className="text-[#FACC15]">เศรษฐี</span>
                </h2>
                <span className="text-3xl drop-shadow rotate-12">🎲</span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-5 py-1 mt-1 rounded-full bg-gradient-to-b from-[#A16207] to-[#78350F] text-amber-100 text-xs font-bold shadow-md border-2 border-[#FDE68A]">
                <span>{mapCfg.emoji}</span>
                <span>{mapCfg.name}</span>
              </div>
            </div>

            {/* Big Crisp 2D Bouncing Dice */}
            <div className="relative z-10">
              <Dice2D />
            </div>

            {/* Bank & Free Parking Pot Badges */}
            <div className="relative z-10 flex items-center gap-3 mt-1">
              <div
                id="cash-target-bank"
                className="px-4 py-1.5 rounded-full bg-white/95 text-[#1D3557] text-xs font-bold shadow-md border-2 border-sky-300 flex items-center gap-1.5"
              >
                🏦 ธนาคารกลาง
              </div>
              <div
                id="cash-target-pot"
                className="px-4 py-1.5 rounded-full bg-gradient-to-b from-emerald-400 to-emerald-500 text-white text-xs font-bold shadow-md border-2 border-white flex items-center gap-1.5"
              >
                🅿️ กองกลาง {fmtBaht(freeParkingPot)}
              </div>
            </div>
          </div>

          {/* 48 Kawaii Pastel Tiles (Clean single-line names, zero clipping!) */}
          {tiles.map((tile) => {
            const { col, row } = getTileGridPos(tile.id);
            const prop = properties[tile.id];
            const ownerColor = prop?.ownerId ? playerColorMap[prop.ownerId] : null;
            const isActiveTile = activePlayer && !activePlayer.bankrupt && activePlayer.position === tile.id;
            const isFestivalBoosted =
              activeFestival &&
              (activeFestival.targetTileIds?.includes(tile.id) ||
                (tile.colorGroup && activeFestival.targetGroups?.includes(tile.colorGroup)));

            const isCorner =
              tile.type === 'start' ||
              tile.type === 'jail' ||
              tile.type === 'free_parking' ||
              tile.type === 'go_to_jail';

            const cornerBg =
              tile.type === 'start'
                ? 'bg-gradient-to-b from-[#FDE047] to-[#F59E0B] text-[#451A03]'
                : tile.type === 'go_to_jail'
                  ? 'bg-gradient-to-b from-[#FB7185] to-[#E11D48] text-white'
                  : tile.type === 'free_parking'
                    ? 'bg-gradient-to-b from-[#38BDF8] to-[#0284C7] text-white'
                    : 'bg-gradient-to-b from-[#4ADE80] to-[#16A34A] text-white';

            const pastelTopBg =
              tile.type === 'chance'
                ? '#FEF08A'
                : tile.type === 'treasure'
                  ? '#FDE68A'
                  : tile.type === 'tax'
                    ? '#FECDD3'
                    : tile.type === 'station'
                      ? '#BAE6FD'
                      : tile.type === 'utility'
                        ? '#DDD6FE'
                        : tile.colorHex
                          ? `${tile.colorHex}33`
                          : '#F1F5F9';

            return (
              <button
                key={tile.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedTileId(tile.id);
                }}
                style={{ gridColumn: col, gridRow: row }}
                className={`${isCorner ? cornerBg : 'bg-white'} relative flex flex-col items-center justify-between text-center rounded-[10px] overflow-hidden shadow-sm border-[1.5px] border-white/95 hover:brightness-95 transition ${
                  isActiveTile
                    ? 'ring-[3.5px] ring-amber-400 border-amber-500 z-10'
                    : isFestivalBoosted
                      ? 'ring-2 ring-orange-400'
                      : ''
                }`}
              >
                {isCorner ? (
                  <div className="w-full h-full flex flex-col items-center justify-center p-0.5 gap-0.5">
                    <div className="text-2xl leading-none drop-shadow">{tile.emoji}</div>
                    <div className="text-[8.5px] font-bold leading-none whitespace-nowrap">
                      {tile.shortName}
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Pastel Top Half with Color Bar + Cute Emoji + Houses */}
                    <div
                      className="w-full flex-1 flex flex-col items-center justify-center relative pt-1 pb-0.5"
                      style={{ backgroundColor: pastelTopBg }}
                    >
                      {tile.colorHex && (
                        <div
                          className="absolute top-0 left-0 right-0 h-1.5"
                          style={{ backgroundColor: tile.colorHex }}
                        />
                      )}
                      {prop && prop.houses > 0 && (
                        <div className="absolute top-1.5 right-0.5 text-[7.5px] leading-none bg-white/85 rounded px-0.5 shadow-sm">
                          {prop.houses === 5 ? '🏨' : `🏠${prop.houses}`}
                        </div>
                      )}
                      <div className="text-[19px] leading-none drop-shadow-sm">{tile.emoji}</div>
                    </div>

                    {/* Clean White Bottom Half: Compact Single-Line Name + Price (Zero Clipping!) */}
                    <div className="w-full bg-white px-0.5 py-[2px] flex flex-col items-center justify-center border-t border-slate-100 shrink-0">
                      <div className="text-[7.5px] font-bold text-slate-800 leading-tight whitespace-nowrap overflow-hidden text-ellipsis w-full">
                        {tile.shortName}
                      </div>
                      <div className="text-[8px] font-bold leading-none mt-[1px]">
                        {tile.price ? (
                          <span className="text-sky-700">{fmtBaht(tile.price).replace('฿', '')}</span>
                        ) : tile.taxAmount ? (
                          <span className="text-rose-600">-{tile.taxAmount / 1000}K</span>
                        ) : (
                          <span className="text-amber-600 text-[7px]">ลุ้นโชค</span>
                        )}
                      </div>
                    </div>

                    {/* Owner Color Strip */}
                    {ownerColor && (
                      <div
                        className="absolute bottom-0 left-0 right-0 h-1.5"
                        style={{ backgroundColor: prop?.mortgaged ? '#64748B' : ownerColor }}
                      />
                    )}
                  </>
                )}
              </button>
            );
          })}

          {/* Centered Kawaii Animal Pawns on Glossy Pedestals */}
          {players.map((p, idx) => {
            if (p.bankrupt) return null;
            const { col, row } = getTileGridPos(p.position);
            const sameTile = players.filter((other) => !other.bankrupt && other.position === p.position);
            const slot = Math.max(0, sameTile.findIndex((o) => o.id === p.id));
            const isActive = idx === currentPlayerIndex;

            const centerLeftPct = ((col - 0.5) / GRID_DIM) * 100;
            const centerTopPct = ((row - 0.5) / GRID_DIM) * 100;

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
                  zIndex: isActive ? 40 : 20 + slot,
                }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-150 ease-out"
              >
                {/* Name Tag directly above pawn */}
                <div
                  className={`absolute -top-4 left-1/2 -translate-x-1/2 px-1.5 py-[1px] rounded-full text-[8px] font-bold whitespace-nowrap shadow border ${
                    isActive
                      ? 'bg-amber-400 text-slate-950 border-white'
                      : 'bg-white/95 text-slate-800 border-sky-300'
                  }`}
                >
                  {p.name.slice(0, 7)}
                </div>

                {/* Kawaii Animal Pawn */}
                <div className={isActive ? 'scale-110 drop-shadow-[0_0_8px_rgba(250,204,21,0.9)]' : ''}>
                  <ChibiAvatar token={p.token} color={p.color} size={42} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
