import * as THREE from 'three';
import { BoardTile } from '../../types/game';

const textureCache = new Map<string, THREE.CanvasTexture>();

export function getTileTexture(tile: BoardTile, isCorner: boolean): THREE.CanvasTexture {
  const key = `tile-${tile.id}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const width = isCorner ? 384 : 280;
  const height = 384;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Base cream paper background
  ctx.fillStyle = tile.type === 'start'
    ? '#FEF3C7'
    : tile.type === 'go_to_jail'
      ? '#FEE2E2'
      : tile.type === 'free_parking'
        ? '#DCFCE7'
        : tile.type === 'jail'
          ? '#E0E7FF'
          : tile.type === 'chance'
            ? '#FFEDD5'
            : tile.type === 'treasure'
              ? '#FEF9C3'
              : '#FFFDF7';
  ctx.fillRect(0, 0, width, height);

  // Crisp border
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, width - 8, height - 8);

  // Color header band for properties
  if (tile.type === 'property' && tile.colorHex) {
    ctx.fillStyle = tile.colorHex;
    ctx.fillRect(8, 8, width - 16, 86);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(8, 8, width - 16, 28);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Emoji
  ctx.font = isCorner ? '92px sans-serif' : '74px sans-serif';
  ctx.fillText(tile.emoji, width / 2, tile.type === 'property' ? 166 : isCorner ? 132 : 126);

  // Short Thai Name
  ctx.fillStyle = '#0F172A';
  ctx.font = `800 ${isCorner ? 42 : 38}px "Prompt", sans-serif`;
  ctx.fillText(tile.shortName, width / 2, tile.type === 'property' ? 256 : isCorner ? 248 : 234, width - 26);

  // Price or subtitle
  if (tile.price) {
    ctx.fillStyle = '#047857';
    ctx.font = '800 34px "Prompt", sans-serif';
    ctx.fillText(`${tile.price.toLocaleString('th-TH')}฿`, width / 2, 326);
  } else if (tile.taxAmount) {
    ctx.fillStyle = '#DC2626';
    ctx.font = '800 32px "Prompt", sans-serif';
    ctx.fillText(`-${tile.taxAmount.toLocaleString('th-TH')}฿`, width / 2, 326);
  } else if (tile.type === 'start') {
    ctx.fillStyle = '#B45309';
    ctx.font = '800 32px "Prompt", sans-serif';
    ctx.fillText('+20,000฿', width / 2, 326);
  } else if (tile.type === 'free_parking') {
    ctx.fillStyle = '#15803D';
    ctx.font = '800 30px "Prompt", sans-serif';
    ctx.fillText('รับกองกลาง!', width / 2, 326);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  textureCache.set(key, tex);
  return tex;
}

const nameTagCache = new Map<string, THREE.CanvasTexture>();

export function getNameTagTexture(name: string, color: string, isActive: boolean): THREE.CanvasTexture {
  const key = `${name}-${color}-${isActive ? '1' : '0'}`;
  const cached = nameTagCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 76;
  const ctx = canvas.getContext('2d')!;

  // Rounded pill background
  const r = 28;
  ctx.beginPath();
  ctx.roundRect(8, 10, 240, 56, r);
  ctx.fillStyle = isActive ? '#FACC15' : 'rgba(15, 23, 42, 0.88)';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = isActive ? '#FFFFFF' : color;
  ctx.stroke();

  // Color dot
  ctx.beginPath();
  ctx.arc(38, 38, 11, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();

  // Player Name
  ctx.fillStyle = isActive ? '#0F172A' : '#FFFFFF';
  ctx.font = '700 26px "Prompt", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(name.slice(0, 10), 58, 39, 178);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  nameTagCache.set(key, tex);
  return tex;
}

const dieFaceCache = new Map<number, THREE.CanvasTexture>();

export function getDieFaceTexture(face: number): THREE.CanvasTexture {
  const cached = dieFaceCache.get(face);
  if (cached) return cached;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Glossy ivory die surface
  ctx.fillStyle = '#FFFDF9';
  ctx.fillRect(0, 0, size, size);

  // Soft recessed inner border
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, size - 24, size - 24);

  const pipPositions: Record<number, [number, number][]> = {
    1: [[0.5, 0.5]],
    2: [[0.28, 0.28], [0.72, 0.72]],
    3: [[0.28, 0.28], [0.5, 0.5], [0.72, 0.72]],
    4: [[0.28, 0.28], [0.72, 0.28], [0.28, 0.72], [0.72, 0.72]],
    5: [[0.28, 0.28], [0.72, 0.28], [0.5, 0.5], [0.28, 0.72], [0.72, 0.72]],
    6: [[0.28, 0.24], [0.72, 0.24], [0.28, 0.5], [0.72, 0.5], [0.28, 0.76], [0.72, 0.76]],
  };

  const radius = face === 1 ? 34 : 22;
  ctx.fillStyle = face === 1 || face === 4 ? '#E11D48' : '#1E293B';

  for (const [px, py] of pipPositions[face] || []) {
    ctx.beginPath();
    ctx.arc(px * size, py * size, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  dieFaceCache.set(face, tex);
  return tex;
}
