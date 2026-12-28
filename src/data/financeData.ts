export interface BankConfig {
  id: string;
  name: string;
  emoji: string;
  tagline: string;
  interestRate: number; // e.g., 0.05 = 5% per lap
  collapseChance: number; // probability per full round (0..1)
  riskLabel: string;
  colorClass: string;
}

export interface StockConfig {
  id: string;
  symbol: string;
  name: string;
  emoji: string;
  initialPrice: number;
  volatility: number; // max swing fraction per round
  sector: string;
}

export interface BusinessConfig {
  id: string;
  name: string;
  emoji: string;
  cost: number;
  incomePerLap: number;
  description: string;
}

export const BANKS: BankConfig[] = [
  {
    id: 'siam_safe',
    name: 'ธนาคารออมทรัพย์สยาม',
    emoji: '🏦',
    tagline: 'มั่นคง 100% รัฐบาลค้ำประกัน ไม่มีวันล้ม',
    interestRate: 0.05,
    collapseChance: 0,
    riskLabel: 'ปลอดภัย 100%',
    colorClass: 'from-emerald-500 to-teal-600',
  },
  {
    id: 'golden_fox',
    name: 'ธนาคารจิ้งจอกทอง',
    emoji: '🦊',
    tagline: 'ดอกเบี้ยดีน่าฝาก ความเสี่ยงต่ำมาก',
    interestRate: 0.12,
    collapseChance: 0.05,
    riskLabel: 'เสี่ยงต่ำ 5%',
    colorClass: 'from-amber-500 to-orange-500',
  },
  {
    id: 'fintech_zing',
    name: 'ธนาคารฟินเทคซิ่ง',
    emoji: '🚀',
    tagline: 'ดอกเบี้ยล่อตาล่อใจ! ปันผลแรงทุกตา',
    interestRate: 0.25,
    collapseChance: 0.14,
    riskLabel: 'เสี่ยงกลาง 14%',
    colorClass: 'from-sky-500 to-indigo-600',
  },
  {
    id: 'crypto_moon',
    name: 'ธนาคารคริปโตมูน',
    emoji: '💎',
    tagline: 'ดอกเบี้ยโคตรโหด +45%/รอบ! แต่ระวังหนีหาย!',
    interestRate: 0.45,
    collapseChance: 0.26,
    riskLabel: 'เสี่ยงสูง 26%!',
    colorClass: 'from-purple-600 to-rose-600',
  },
];

export const STOCKS: StockConfig[] = [
  {
    id: 'cafe',
    symbol: 'CAFE',
    name: 'คาเฟ่แมว & ชาไข่มุก',
    emoji: '🧋',
    initialPrice: 2000,
    volatility: 0.14,
    sector: 'อาหาร & เครื่องดื่ม',
  },
  {
    id: 'resort',
    symbol: 'RESORT',
    name: 'เครือรีสอร์ทภูเก็ต',
    emoji: '🏖️',
    initialPrice: 4000,
    volatility: 0.22,
    sector: 'ท่องเที่ยว',
  },
  {
    id: 'evthai',
    symbol: 'EVTHAI',
    name: 'รถไฟฟ้า & โซลาร์ไทย',
    emoji: '⚡',
    initialPrice: 5000,
    volatility: 0.28,
    sector: 'พลังงานสะอาด',
  },
  {
    id: 'techai',
    symbol: 'TECHAI',
    name: 'สตาร์ทอัพ AI & เกมไทย',
    emoji: '🤖',
    initialPrice: 6000,
    volatility: 0.38,
    sector: 'เทคโนโลยี',
  },
  {
    id: 'dogeb',
    symbol: 'DOGEB',
    name: 'เหรียญหมาซิ่ง (Crypto)',
    emoji: '🐕',
    initialPrice: 1500,
    volatility: 0.55,
    sector: 'คริปโตสายซิ่ง',
  },
];

export const BUSINESSES: BusinessConfig[] = [
  {
    id: 'boba_shop',
    name: 'แฟรนไชส์ชานมไข่มุก',
    emoji: '🧋',
    cost: 15000,
    incomePerLap: 3500,
    description: 'ขายดีทุกวัน รับกำไร +3,500฿ ทุกครั้งที่ผ่าน START',
  },
  {
    id: 'mookata',
    name: 'ร้านหมูกระทะบุฟเฟต์',
    emoji: '🥓',
    cost: 30000,
    incomePerLap: 7500,
    description: 'ลูกค้าต่อคิวแน่น รับกำไร +7,500฿ ทุกครั้งที่ผ่าน START',
  },
  {
    id: 'tour_co',
    name: 'บริษัททัวร์เที่ยวทั่วไทย',
    emoji: '🚐',
    cost: 50000,
    incomePerLap: 13000,
    description: 'รับกรุ๊ปทัวร์ไม่อั้น รับกำไร +13,000฿ ทุกครั้งที่ผ่าน START',
  },
  {
    id: 'ai_startup',
    name: 'สตาร์ทอัพแอป AI ยูนิคอร์น',
    emoji: '🚀',
    cost: 80000,
    incomePerLap: 22000,
    description: 'ธุรกิจระดับโลก รับกำไรจุกๆ +22,000฿ ทุกครั้งที่ผ่าน START',
  },
];
