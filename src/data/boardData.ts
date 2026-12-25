import { BoardTile, ColorGroup } from '../types/game';

export const GROUP_COLORS: Record<ColorGroup, string> = {
  brown: '#8D5524',
  lightblue: '#38BDF8',
  pink: '#EC4899',
  orange: '#F97316',
  red: '#EF4444',
  yellow: '#EAB308',
  green: '#10B981',
  darkblue: '#1D4ED8',
};

export const BOARD_TILES: BoardTile[] = [
  // BOTTOM ROW: 0 (START) -> 10 (JAIL)
  {
    id: 0,
    name: 'จุดเริ่มต้น (START)',
    shortName: 'START',
    type: 'start',
    emoji: '🏁',
    description: 'ผ่านรับ 20,000฿ • ลงพอดีรับโบนัส 40,000฿!',
  },
  {
    id: 1,
    name: 'หนองคาย',
    shortName: 'หนองคาย',
    type: 'property',
    colorGroup: 'brown',
    colorHex: GROUP_COLORS.brown,
    price: 6000,
    rent: [200, 1000, 3000, 9000, 16000, 25000],
    houseCost: 5000,
    mortgageValue: 3000,
    emoji: '🐉',
    regionName: 'ลุ่มน้ำโขง',
  },
  {
    id: 2,
    name: 'หีบสมบัติ',
    shortName: 'หีบสมบัติ',
    type: 'treasure',
    emoji: '🎁',
    description: 'เปิดหีบสมบัติลุ้นโชคยุคใหม่!',
  },
  {
    id: 3,
    name: 'สุโขทัย',
    shortName: 'สุโขทัย',
    type: 'property',
    colorGroup: 'brown',
    colorHex: GROUP_COLORS.brown,
    price: 6000,
    rent: [400, 2000, 6000, 18000, 32000, 45000],
    houseCost: 5000,
    mortgageValue: 3000,
    emoji: '🏛️',
    regionName: 'เมืองมรดกโลก',
  },
  {
    id: 4,
    name: 'ภาษีเงินได้',
    shortName: 'ภาษีเงินได้',
    type: 'tax',
    taxAmount: 20000,
    emoji: '🧾',
    description: 'จ่ายภาษี 20,000฿ (เข้ากองกลาง)',
  },
  {
    id: 5,
    name: 'สถานีกรุงเทพอภิวัฒน์',
    shortName: 'สถานีกลางฯ',
    type: 'station',
    price: 20000,
    mortgageValue: 10000,
    emoji: '🚄',
    description: 'ศูนย์กลางรถไฟความเร็วสูง',
  },
  {
    id: 6,
    name: 'ลพบุรี',
    shortName: 'ลพบุรี',
    type: 'property',
    colorGroup: 'lightblue',
    colorHex: GROUP_COLORS.lightblue,
    price: 10000,
    rent: [600, 3000, 9000, 27000, 40000, 55000],
    houseCost: 5000,
    mortgageValue: 5000,
    emoji: '🐒',
    regionName: 'ภาคกลาง',
  },
  {
    id: 7,
    name: 'เสี่ยงดวง',
    shortName: 'เสี่ยงดวง',
    type: 'chance',
    emoji: '❓',
    description: 'สุ่มเหตุการณ์สุดป่วนยุค 2026!',
  },
  {
    id: 8,
    name: 'พระนครศรีอยุธยา',
    shortName: 'อยุธยา',
    type: 'property',
    colorGroup: 'lightblue',
    colorHex: GROUP_COLORS.lightblue,
    price: 10000,
    rent: [600, 3000, 9000, 27000, 40000, 55000],
    houseCost: 5000,
    mortgageValue: 5000,
    emoji: '🛕',
    regionName: 'ภาคกลาง',
  },
  {
    id: 9,
    name: 'กาญจนบุรี',
    shortName: 'กาญจนบุรี',
    type: 'property',
    colorGroup: 'lightblue',
    colorHex: GROUP_COLORS.lightblue,
    price: 12000,
    rent: [800, 4000, 10000, 30000, 45000, 60000],
    houseCost: 5000,
    mortgageValue: 6000,
    emoji: '🌉',
    regionName: 'ภาคตะวันตก',
  },

  // LEFT COLUMN: 10 (JAIL) -> 20 (FREE PARKING)
  {
    id: 10,
    name: 'คุก / แค่มาเยี่ยม',
    shortName: 'คุก/เยี่ยม',
    type: 'jail',
    emoji: '🚔',
    description: 'ถ้าติดคุก จ่าย 5,000฿ หรือทอยเบิ้ลเพื่อออก',
  },
  {
    id: 11,
    name: 'บางแสน',
    shortName: 'บางแสน',
    type: 'property',
    colorGroup: 'pink',
    colorHex: GROUP_COLORS.pink,
    price: 14000,
    rent: [1000, 5000, 15000, 45000, 62500, 75000],
    houseCost: 10000,
    mortgageValue: 7000,
    emoji: '🏖️',
    regionName: 'ภาคตะวันออก',
  },
  {
    id: 12,
    name: 'สถานีชาร์จ EV',
    shortName: 'ชาร์จ EV',
    type: 'utility',
    price: 15000,
    mortgageValue: 7500,
    emoji: '⚡',
    description: 'ค่าผ่านทาง: แต้มลูกเต๋า × 400฿ (ครบ 2 แห่ง × 1,000฿)',
  },
  {
    id: 13,
    name: 'พัทยา',
    shortName: 'พัทยา',
    type: 'property',
    colorGroup: 'pink',
    colorHex: GROUP_COLORS.pink,
    price: 14000,
    rent: [1000, 5000, 15000, 45000, 62500, 75000],
    houseCost: 10000,
    mortgageValue: 7000,
    emoji: '🎆',
    regionName: 'ภาคตะวันออก',
  },
  {
    id: 14,
    name: 'เกาะเสม็ด',
    shortName: 'เกาะเสม็ด',
    type: 'property',
    colorGroup: 'pink',
    colorHex: GROUP_COLORS.pink,
    price: 16000,
    rent: [1200, 6000, 18000, 50000, 70000, 90000],
    houseCost: 10000,
    mortgageValue: 8000,
    emoji: '🏝️',
    regionName: 'ภาคตะวันออก',
  },
  {
    id: 15,
    name: 'สถานีขนส่งหมอชิต',
    shortName: 'หมอชิต',
    type: 'station',
    price: 20000,
    mortgageValue: 10000,
    emoji: '🚌',
    description: 'ศูนย์รวมรถทัวร์ทั่วไทย',
  },
  {
    id: 16,
    name: 'โคราช (เขาใหญ่)',
    shortName: 'เขาใหญ่',
    type: 'property',
    colorGroup: 'orange',
    colorHex: GROUP_COLORS.orange,
    price: 18000,
    rent: [1400, 7000, 20000, 55000, 75000, 95000],
    houseCost: 10000,
    mortgageValue: 9000,
    emoji: '⛰️',
    regionName: 'ภาคอีสาน',
  },
  {
    id: 17,
    name: 'หีบสมบัติ',
    shortName: 'หีบสมบัติ',
    type: 'treasure',
    emoji: '🎁',
    description: 'เปิดหีบสมบัติลุ้นโชคยุคใหม่!',
  },
  {
    id: 18,
    name: 'ขอนแก่น',
    shortName: 'ขอนแก่น',
    type: 'property',
    colorGroup: 'orange',
    colorHex: GROUP_COLORS.orange,
    price: 18000,
    rent: [1400, 7000, 20000, 55000, 75000, 95000],
    houseCost: 10000,
    mortgageValue: 9000,
    emoji: '🦕',
    regionName: 'ภาคอีสาน',
  },
  {
    id: 19,
    name: 'อุดรธานี',
    shortName: 'อุดรธานี',
    type: 'property',
    colorGroup: 'orange',
    colorHex: GROUP_COLORS.orange,
    price: 20000,
    rent: [1600, 8000, 22000, 60000, 80000, 100000],
    houseCost: 10000,
    mortgageValue: 10000,
    emoji: '🪷',
    regionName: 'ภาคอีสาน',
  },

  // TOP ROW: 20 (FREE PARKING) -> 30 (GO TO JAIL)
  {
    id: 20,
    name: 'ลานจอดรถฟรี',
    shortName: 'พักรถฟรี',
    type: 'free_parking',
    emoji: '🅿️',
    description: 'รับเงินกองกลางภาษีทั้งหมด!',
  },
  {
    id: 21,
    name: 'เชียงราย',
    shortName: 'เชียงราย',
    type: 'property',
    colorGroup: 'red',
    colorHex: GROUP_COLORS.red,
    price: 22000,
    rent: [1800, 9000, 25000, 70000, 87500, 105000],
    houseCost: 15000,
    mortgageValue: 11000,
    emoji: '⛩️',
    regionName: 'ภาคเหนือ',
  },
  {
    id: 22,
    name: 'เสี่ยงดวง',
    shortName: 'เสี่ยงดวง',
    type: 'chance',
    emoji: '❓',
    description: 'สุ่มเหตุการณ์สุดป่วนยุค 2026!',
  },
  {
    id: 23,
    name: 'ปาย (แม่ฮ่องสอน)',
    shortName: 'ปาย',
    type: 'property',
    colorGroup: 'red',
    colorHex: GROUP_COLORS.red,
    price: 22000,
    rent: [1800, 9000, 25000, 70000, 87500, 105000],
    houseCost: 15000,
    mortgageValue: 11000,
    emoji: '🌫️',
    regionName: 'ภาคเหนือ',
  },
  {
    id: 24,
    name: 'เชียงใหม่',
    shortName: 'เชียงใหม่',
    type: 'property',
    colorGroup: 'red',
    colorHex: GROUP_COLORS.red,
    price: 24000,
    rent: [2000, 10000, 30000, 75000, 92500, 110000],
    houseCost: 15000,
    mortgageValue: 12000,
    emoji: '🏮',
    regionName: 'ภาคเหนือ',
  },
  {
    id: 25,
    name: 'ท่าเรือแหลมบาลีฮาย',
    shortName: 'ท่าเรือฯ',
    type: 'station',
    price: 20000,
    mortgageValue: 10000,
    emoji: '⛴️',
    description: 'ท่าเรือท่องเที่ยวฝั่งอ่าวไทย',
  },
  {
    id: 26,
    name: 'หัวหิน',
    shortName: 'หัวหิน',
    type: 'property',
    colorGroup: 'yellow',
    colorHex: GROUP_COLORS.yellow,
    price: 26000,
    rent: [2200, 11000, 33000, 80000, 97500, 115000],
    houseCost: 15000,
    mortgageValue: 13000,
    emoji: '🐎',
    regionName: 'อ่าวไทย',
  },
  {
    id: 27,
    name: 'เกาะเต่า',
    shortName: 'เกาะเต่า',
    type: 'property',
    colorGroup: 'yellow',
    colorHex: GROUP_COLORS.yellow,
    price: 26000,
    rent: [2200, 11000, 33000, 80000, 97500, 115000],
    houseCost: 15000,
    mortgageValue: 13000,
    emoji: '🐢',
    regionName: 'อ่าวไทย',
  },
  {
    id: 28,
    name: 'เครือข่าย 5G Fiber',
    shortName: 'เน็ต 5G',
    type: 'utility',
    price: 15000,
    mortgageValue: 7500,
    emoji: '📡',
    description: 'ค่าผ่านทาง: แต้มลูกเต๋า × 400฿ (ครบ 2 แห่ง × 1,000฿)',
  },
  {
    id: 29,
    name: 'เกาะสมุย',
    shortName: 'เกาะสมุย',
    type: 'property',
    colorGroup: 'yellow',
    colorHex: GROUP_COLORS.yellow,
    price: 28000,
    rent: [2400, 12000, 36000, 85000, 102500, 120000],
    houseCost: 15000,
    mortgageValue: 14000,
    emoji: '🥥',
    regionName: 'อ่าวไทย',
  },

  // RIGHT COLUMN: 30 (GO TO JAIL) -> 39 (BANGKOK)
  {
    id: 30,
    name: 'เข้าคุกทันที!',
    shortName: 'เข้าคุก!',
    type: 'go_to_jail',
    emoji: '🚨',
    description: 'ไปเข้าคุกทันที ไม่ได้รับเงินผ่านจุดเริ่มต้น',
  },
  {
    id: 31,
    name: 'กระบี่',
    shortName: 'กระบี่',
    type: 'property',
    colorGroup: 'green',
    colorHex: GROUP_COLORS.green,
    price: 30000,
    rent: [2600, 13000, 39000, 90000, 110000, 127500],
    houseCost: 20000,
    mortgageValue: 15000,
    emoji: '🛶',
    regionName: 'อันดามัน',
  },
  {
    id: 32,
    name: 'พังงา',
    shortName: 'พังงา',
    type: 'property',
    colorGroup: 'green',
    colorHex: GROUP_COLORS.green,
    price: 30000,
    rent: [2600, 13000, 39000, 90000, 110000, 127500],
    houseCost: 20000,
    mortgageValue: 15000,
    emoji: '🪨',
    regionName: 'อันดามัน',
  },
  {
    id: 33,
    name: 'หีบสมบัติ',
    shortName: 'หีบสมบัติ',
    type: 'treasure',
    emoji: '🎁',
    description: 'เปิดหีบสมบัติลุ้นโชคยุคใหม่!',
  },
  {
    id: 34,
    name: 'ภูเก็ต',
    shortName: 'ภูเก็ต',
    type: 'property',
    colorGroup: 'green',
    colorHex: GROUP_COLORS.green,
    price: 32000,
    rent: [2800, 15000, 45000, 100000, 120000, 140000],
    houseCost: 20000,
    mortgageValue: 16000,
    emoji: '🌊',
    regionName: 'อันดามัน',
  },
  {
    id: 35,
    name: 'สนามบินสุวรรณภูมิ',
    shortName: 'สุวรรณภูมิ',
    type: 'station',
    price: 20000,
    mortgageValue: 10000,
    emoji: '✈️',
    description: 'ประตูสู่การท่องเที่ยวระดับโลก',
  },
  {
    id: 36,
    name: 'เสี่ยงดวง',
    shortName: 'เสี่ยงดวง',
    type: 'chance',
    emoji: '❓',
    description: 'สุ่มเหตุการณ์สุดป่วนยุค 2026!',
  },
  {
    id: 37,
    name: 'เยาวราช',
    shortName: 'เยาวราช',
    type: 'property',
    colorGroup: 'darkblue',
    colorHex: GROUP_COLORS.darkblue,
    price: 35000,
    rent: [3500, 17500, 50000, 110000, 130000, 150000],
    houseCost: 20000,
    mortgageValue: 17500,
    emoji: '🍜',
    regionName: 'เมืองหลวง',
  },
  {
    id: 38,
    name: 'ภาษีฟุ่มเฟือย',
    shortName: 'ภาษีช้อปปิ้ง',
    type: 'tax',
    taxAmount: 10000,
    emoji: '🛍️',
    description: 'ช้อปปิ้งแบรนด์เนม จ่ายภาษี 10,000฿',
  },
  {
    id: 39,
    name: 'กรุงเทพฯ (สยาม)',
    shortName: 'กรุงเทพฯ',
    type: 'property',
    colorGroup: 'darkblue',
    colorHex: GROUP_COLORS.darkblue,
    price: 40000,
    rent: [5000, 20000, 60000, 140000, 170000, 200000],
    houseCost: 20000,
    mortgageValue: 20000,
    emoji: '🏙️',
    regionName: 'เมืองหลวง',
  },
];

// Helper to get tile IDs in a color group
export function getGroupTileIds(group: ColorGroup): number[] {
  return BOARD_TILES.filter((t) => t.colorGroup === group).map((t) => t.id);
}

// 3D Board Layout Constants (total board size: 13 x 13 units)
export const CORNER_SIZE = 1.7;
export const TILE_WIDTH = 1.06;
export const TILE_DEPTH = 1.7;
export const BOARD_HALF = (9 * TILE_WIDTH) / 2 + CORNER_SIZE / 2; // 4.77 + 0.85 = 5.62

export interface TileTransform {
  x: number;
  z: number;
  rotationY: number;
  width: number;
  depth: number;
  isCorner: boolean;
}

export function getTileTransform(id: number): TileTransform {
  const step = TILE_WIDTH;
  const edge = BOARD_HALF;

  if (id === 0) {
    return { x: edge, z: edge, rotationY: 0, width: CORNER_SIZE, depth: CORNER_SIZE, isCorner: true };
  }
  if (id > 0 && id < 10) {
    // Bottom row: right to left (1..9)
    const offset = 4.77 - (id - 0.5) * step;
    return { x: offset, z: edge, rotationY: 0, width: TILE_WIDTH, depth: TILE_DEPTH, isCorner: false };
  }
  if (id === 10) {
    return { x: -edge, z: edge, rotationY: Math.PI / 2, width: CORNER_SIZE, depth: CORNER_SIZE, isCorner: true };
  }
  if (id > 10 && id < 20) {
    // Left column: bottom to top (11..19)
    const idx = id - 10;
    const offset = 4.77 - (idx - 0.5) * step;
    return { x: -edge, z: offset, rotationY: -Math.PI / 2, width: TILE_WIDTH, depth: TILE_DEPTH, isCorner: false };
  }
  if (id === 20) {
    return { x: -edge, z: -edge, rotationY: Math.PI, width: CORNER_SIZE, depth: CORNER_SIZE, isCorner: true };
  }
  if (id > 20 && id < 30) {
    // Top row: left to right (21..29)
    const idx = id - 20;
    const offset = -4.77 + (idx - 0.5) * step;
    return { x: offset, z: -edge, rotationY: Math.PI, width: TILE_WIDTH, depth: TILE_DEPTH, isCorner: false };
  }
  if (id === 30) {
    return { x: edge, z: -edge, rotationY: -Math.PI / 2, width: CORNER_SIZE, depth: CORNER_SIZE, isCorner: true };
  }
  // Right column: top to bottom (31..39)
  const idx = id - 30;
  const offset = -4.77 + (idx - 0.5) * step;
  return { x: edge, z: offset, rotationY: Math.PI / 2, width: TILE_WIDTH, depth: TILE_DEPTH, isCorner: false };
}
