export type BankTier = 'safe' | 'steady' | 'fintech' | 'extreme';
export type StockCategory = 'fund' | 'stock' | 'crypto';

export interface BankConfig {
  id: string;
  name: string;
  emoji: string;
  tagline: string;
  tier: BankTier;
  interestRate: number;
  collapseChance: number;
  riskLabel: string;
  colorClass: string;
}

export interface StockConfig {
  id: string;
  symbol: string;
  name: string;
  emoji: string;
  category: StockCategory;
  initialPrice: number;
  volatility: number;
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

// 30 FICTIONAL THAI & GLOBAL BANKS (4 Risk Tiers)
export const BANKS: BankConfig[] = [
  // SAFE TIER (8 banks: 4% - 8%, 0% - 2% risk)
  { id: 'siam_safe', name: 'ธ.ออมทรัพย์สยาม', emoji: '🏦', tagline: 'รัฐค้ำประกัน 100%', tier: 'safe', interestRate: 0.04, collapseChance: 0, riskLabel: 'ปลอดภัย 0%', colorClass: 'from-emerald-600 to-teal-700' },
  { id: 'lotus_trust', name: 'ธ.ดอกบัวหลวง', emoji: '🪷', tagline: 'มั่นคงคู่คนไทย', tier: 'safe', interestRate: 0.05, collapseChance: 0, riskLabel: 'ปลอดภัย 0%', colorClass: 'from-emerald-500 to-green-600' },
  { id: 'royal_elephant', name: 'ธ.ช้างเผือกมั่นคง', emoji: '🐘', tagline: 'ฝากเย็นใจไร้กังวล', tier: 'safe', interestRate: 0.05, collapseChance: 0.01, riskLabel: 'เสี่ยง 1%', colorClass: 'from-teal-600 to-cyan-700' },
  { id: 'chaiya_coop', name: 'สหกรณ์ออมทรัพย์ไทย', emoji: '🏛️', tagline: 'ปันผลสม่ำเสมอ', tier: 'safe', interestRate: 0.06, collapseChance: 0.01, riskLabel: 'เสี่ยง 1%', colorClass: 'from-green-600 to-emerald-700' },
  { id: 'chao_phraya', name: 'ธ.เจ้าพระยาแกรนด์', emoji: '⛵', tagline: 'ธนาคารเก่าแก่ร้อยปี', tier: 'safe', interestRate: 0.06, collapseChance: 0.01, riskLabel: 'เสี่ยง 1%', colorClass: 'from-sky-600 to-blue-700' },
  { id: 'emerald_vault', name: 'ธ.มรกตพิทักษ์ทรัพย์', emoji: '💚', tagline: 'ตู้นิรภัยแข็งแกร่ง', tier: 'safe', interestRate: 0.07, collapseChance: 0.02, riskLabel: 'เสี่ยง 2%', colorClass: 'from-emerald-600 to-lime-700' },
  { id: 'swiss_thai', name: 'ธ.สวิส-ไทย ไพรเวท', emoji: '🏔️', tagline: 'มาตรฐานระดับโลก', tier: 'safe', interestRate: 0.07, collapseChance: 0.02, riskLabel: 'เสี่ยง 2%', colorClass: 'from-slate-600 to-slate-800' },
  { id: 'sakura_bank', name: 'ธ.ซากุระเอเชีย', emoji: '🌸', tagline: 'ทุนญี่ปุ่นมั่นคงสูง', tier: 'safe', interestRate: 0.08, collapseChance: 0.02, riskLabel: 'เสี่ยง 2%', colorClass: 'from-pink-500 to-rose-600' },

  // STEADY TIER (8 banks: 10% - 18%, 4% - 9% risk)
  { id: 'golden_fox', name: 'ธ.จิ้งจอกทอง', emoji: '🦊', tagline: 'ดอกดีน่าฝากมาก', tier: 'steady', interestRate: 0.10, collapseChance: 0.04, riskLabel: 'เสี่ยง 4%', colorClass: 'from-amber-500 to-orange-500' },
  { id: 'thai_dragon', name: 'ธ.มังกรเยาวราช', emoji: '🐉', tagline: 'สายการค้าดอกงาม', tier: 'steady', interestRate: 0.11, collapseChance: 0.05, riskLabel: 'เสี่ยง 5%', colorClass: 'from-red-500 to-amber-600' },
  { id: 'andaman_cap', name: 'ธ.อันดามันแคปปิตอล', emoji: '🌊', tagline: 'ปล่อยกู้รีสอร์ทภาคใต้', tier: 'steady', interestRate: 0.12, collapseChance: 0.05, riskLabel: 'เสี่ยง 5%', colorClass: 'from-cyan-500 to-blue-600' },
  { id: 'lanna_gold', name: 'ธ.ล้านนาทองคำ', emoji: '🏮', tagline: 'ดอกเบี้ยอบอุ่นภาคเหนือ', tier: 'steady', interestRate: 0.13, collapseChance: 0.06, riskLabel: 'เสี่ยง 6%', colorClass: 'from-orange-500 to-red-500' },
  { id: 'isan_prosper', name: 'ธ.อีสานรุ่งเรือง', emoji: '🌾', tagline: 'หนุนเกษตรและธุรกิจ', tier: 'steady', interestRate: 0.14, collapseChance: 0.06, riskLabel: 'เสี่ยง 6%', colorClass: 'from-lime-600 to-green-600' },
  { id: 'siam_prime', name: 'ธ.สยามไพรม์พลัส', emoji: '⭐', tagline: 'บัญชี VIP ดอกแรง', tier: 'steady', interestRate: 0.15, collapseChance: 0.07, riskLabel: 'เสี่ยง 7%', colorClass: 'from-yellow-500 to-amber-600' },
  { id: 'metro_credit', name: 'ธ.เมโทรเครดิต', emoji: '🏙️', tagline: 'ขยายสาขาทั่วกรุง', tier: 'steady', interestRate: 0.16, collapseChance: 0.08, riskLabel: 'เสี่ยง 8%', colorClass: 'from-blue-500 to-indigo-600' },
  { id: 'panda_wealth', name: 'ธ.แพนด้าเวลธ์', emoji: '🐼', tagline: 'บริหารความมั่งคั่ง', tier: 'steady', interestRate: 0.18, collapseChance: 0.09, riskLabel: 'เสี่ยง 9%', colorClass: 'from-teal-500 to-emerald-600' },

  // FINTECH TIER (8 banks: 20% - 32%, 12% - 19% risk)
  { id: 'fintech_zing', name: 'ธ.ฟินเทคซิ่ง', emoji: '🚀', tagline: 'ดอกเบี้ยล่อตาล่อใจ!', tier: 'fintech', interestRate: 0.20, collapseChance: 0.12, riskLabel: 'เสี่ยง 12%', colorClass: 'from-sky-500 to-indigo-600' },
  { id: 'neo_wallet', name: 'นีโอแบงก์ 24 ชม.', emoji: '📱', tagline: 'แอปไว ดอกพุ่งแรง', tier: 'fintech', interestRate: 0.22, collapseChance: 0.13, riskLabel: 'เสี่ยง 13%', colorClass: 'from-indigo-500 to-purple-600' },
  { id: 'cyber_baht', name: 'ธ.ไซเบอร์บาท', emoji: '🤖', tagline: 'ปล่อยกู้อัตโนมัติด้วย AI', tier: 'fintech', interestRate: 0.24, collapseChance: 0.14, riskLabel: 'เสี่ยง 14%', colorClass: 'from-violet-500 to-fuchsia-600' },
  { id: 'turbo_cash', name: 'เทอร์โบแคช แบงก์', emoji: '⚡', tagline: 'เงินหมุนไว ดอกจัดเต็ม', tier: 'fintech', interestRate: 0.26, collapseChance: 0.15, riskLabel: 'เสี่ยง 15%', colorClass: 'from-amber-500 to-rose-500' },
  { id: 'flash_yield', name: 'แฟลชยีลด์ ฟินเทค', emoji: '🔥', tagline: 'โปรฝากด่วนรับดอกจุก', tier: 'fintech', interestRate: 0.28, collapseChance: 0.16, riskLabel: 'เสี่ยง 16%', colorClass: 'from-orange-600 to-rose-600' },
  { id: 'metabank', name: 'เมตาแบงก์ เวอร์ส', emoji: '🕶️', tagline: 'ธนาคารโลกเสมือน', tier: 'fintech', interestRate: 0.29, collapseChance: 0.17, riskLabel: 'เสี่ยง 17%', colorClass: 'from-purple-500 to-indigo-700' },
  { id: 'hyper_defi', name: 'ไฮเปอร์ DeFi ไทย', emoji: '🌐', tagline: 'Staking ดอกเบี้ยสูงปรี๊ด', tier: 'fintech', interestRate: 0.30, collapseChance: 0.18, riskLabel: 'เสี่ยง 18%', colorClass: 'from-blue-600 to-violet-700' },
  { id: 'rocket_save', name: 'ร็อกเก็ตเซฟวิ่งส์', emoji: '🛸', tagline: 'ดอกแรงทะลุฟ้า', tier: 'fintech', interestRate: 0.32, collapseChance: 0.19, riskLabel: 'เสี่ยง 19%', colorClass: 'from-fuchsia-600 to-purple-700' },

  // EXTREME TIER (6 banks: 35% - 55%, 22% - 35% risk!)
  { id: 'lucky_cat_bank', name: 'ธ.แมวกวักร้อยล้าน', emoji: '🐱', tagline: 'ดอก 35%! แต่แมวอาจหนี!', tier: 'extreme', interestRate: 0.35, collapseChance: 0.22, riskLabel: 'เสี่ยง 22%!', colorClass: 'from-rose-500 to-pink-700' },
  { id: 'unicorn_x', name: 'ยูนิคอร์น X แคปปิตอล', emoji: '🦄', tagline: 'ดอก 38%! สตาร์ทอัพสายเสี่ยง', tier: 'extreme', interestRate: 0.38, collapseChance: 0.24, riskLabel: 'เสี่ยง 24%!', colorClass: 'from-purple-600 to-pink-600' },
  { id: 'whale_vault', name: 'ธ.เจ้าวาฬพันล้าน', emoji: '🐳', tagline: 'ดอก 42%! เจ้ามือใหญ่คุมเกม', tier: 'extreme', interestRate: 0.42, collapseChance: 0.26, riskLabel: 'เสี่ยง 26%!', colorClass: 'from-indigo-700 to-rose-700' },
  { id: 'crypto_moon', name: 'ธ.คริปโตมูน', emoji: '💎', tagline: 'ดอก 45%! ไม่รวยก็เจ๊ง!', tier: 'extreme', interestRate: 0.45, collapseChance: 0.28, riskLabel: 'เสี่ยง 28%!', colorClass: 'from-purple-700 to-rose-600' },
  { id: 'pirate_gold', name: 'ธ.โจรสลัดอันดามัน', emoji: '🏴‍☠️', tagline: 'ดอก 50%! เสี่ยงหอบเงินหนี!', tier: 'extreme', interestRate: 0.50, collapseChance: 0.31, riskLabel: 'เสี่ยง 31%!', colorClass: 'from-slate-800 to-rose-700' },
  { id: 'mystery_ponzi', name: 'กองทุนลับดาวอังคาร', emoji: '👽', tagline: 'ดอก 55%!! ลุ้นหัวใจวาย!', tier: 'extreme', interestRate: 0.55, collapseChance: 0.35, riskLabel: 'เสี่ยง 35%!!', colorClass: 'from-red-700 to-slate-900' },
];

// 30 STOCKS, MUTUAL FUNDS & CRYPTO
export const STOCKS: StockConfig[] = [
  // 8 MUTUAL FUNDS (Low-Medium Volatility)
  { id: 'f_bond', symbol: 'THBOND', name: 'กองทุนพันธบัตรไทย', emoji: '🏛️', category: 'fund', initialPrice: 1000, volatility: 0.05, sector: 'กองทุนตราสารหนี้' },
  { id: 'f_gold', symbol: 'GOLD99', name: 'กองทุนทองคำโลก', emoji: '🥇', category: 'fund', initialPrice: 3000, volatility: 0.09, sector: 'กองทุนทองคำ' },
  { id: 'f_reit', symbol: 'THREIT', name: 'กองทุนอสังหาฯ REIT', emoji: '🏢', category: 'fund', initialPrice: 2000, volatility: 0.10, sector: 'กองทุนอสังหาฯ' },
  { id: 'f_div', symbol: 'SETDIV', name: 'กองทุนหุ้นปันผลไทย', emoji: '💵', category: 'fund', initialPrice: 1500, volatility: 0.11, sector: 'กองทุนปันผล' },
  { id: 'f_sp500', symbol: 'US500', name: 'กองทุน S&P 500 อเมริกา', emoji: '🇺🇸', category: 'fund', initialPrice: 4500, volatility: 0.13, sector: 'กองทุนดัชนีโลก' },
  { id: 'f_health', symbol: 'MEDFND', name: 'กองทุนเฮลท์แคร์โลก', emoji: '🩺', category: 'fund', initialPrice: 2500, volatility: 0.12, sector: 'กองทุนการแพทย์' },
  { id: 'f_green', symbol: 'ESGFND', name: 'กองทุนพลังงานสะอาด', emoji: '🌱', category: 'fund', initialPrice: 2200, volatility: 0.15, sector: 'กองทุนรักษ์โลก' },
  { id: 'f_ai', symbol: 'AIFUND', name: 'กองทุน AI แห่งอนาคต', emoji: '🧠', category: 'fund', initialPrice: 3500, volatility: 0.18, sector: 'กองทุนเทคโนโลยี' },

  // 16 THAI & GLOBAL STOCKS
  { id: 'cafe', symbol: 'CAFE', name: 'คาเฟ่แมว & ชาไข่มุก', emoji: '🧋', category: 'stock', initialPrice: 2000, volatility: 0.15, sector: 'อาหาร & เครื่องดื่ม' },
  { id: 'resort', symbol: 'RESORT', name: 'เครือรีสอร์ทภูเก็ต', emoji: '🏖️', category: 'stock', initialPrice: 4000, volatility: 0.22, sector: 'ท่องเที่ยว' },
  { id: 'evthai', symbol: 'EVTHAI', name: 'รถไฟฟ้า & โซลาร์ไทย', emoji: '⚡', category: 'stock', initialPrice: 5000, volatility: 0.26, sector: 'พลังงาน EV' },
  { id: 'techai', symbol: 'TECHAI', name: 'สตาร์ทอัพ AI & เกมไทย', emoji: '🤖', category: 'stock', initialPrice: 6000, volatility: 0.34, sector: 'เทคโนโลยี' },
  { id: 's_air', symbol: 'THAIR', name: 'สายการบินสยามแอร์', emoji: '✈️', category: 'stock', initialPrice: 3200, volatility: 0.24, sector: 'การบิน' },
  { id: 's_hosp', symbol: 'BHOSP', name: 'เครือโรงพยาบาลอินเตอร์', emoji: '🏥', category: 'stock', initialPrice: 4800, volatility: 0.16, sector: 'โรงพยาบาล' },
  { id: 's_mart', symbol: 'MART24', name: 'ร้านสะดวกซื้อ 24 ชม.', emoji: '🏪', category: 'stock', initialPrice: 3600, volatility: 0.14, sector: 'ค้าปลีก' },
  { id: 's_mall', symbol: 'SIAMML', name: 'ศูนย์การค้าสยามพลาซ่า', emoji: '🛍️', category: 'stock', initialPrice: 5200, volatility: 0.18, sector: 'ห้างสรรพสินค้า' },
  { id: 's_telco', symbol: 'FAST5G', name: 'เครือข่ายมือถือ 5G+', emoji: '📡', category: 'stock', initialPrice: 3800, volatility: 0.17, sector: 'โทรคมนาคม' },
  { id: 's_chip', symbol: 'AICHIP', name: 'โรงงานชิปการ์ดจอโลก', emoji: '💾', category: 'stock', initialPrice: 8500, volatility: 0.35, sector: 'เซมิคอนดักเตอร์' },
  { id: 's_game', symbol: 'ESPORT', name: 'ค่ายเกม & อีสปอร์ต', emoji: '🎮', category: 'stock', initialPrice: 2800, volatility: 0.30, sector: 'บันเทิง & เกม' },
  { id: 's_ecom', symbol: 'FLASHX', name: 'แพลตฟอร์มช้อปปิ้งออนไลน์', emoji: '📦', category: 'stock', initialPrice: 4200, volatility: 0.27, sector: 'อีคอมเมิร์ซ' },
  { id: 's_space', symbol: 'SPACEZ', name: 'บริษัทจรวดอวกาศ', emoji: '🚀', category: 'stock', initialPrice: 9000, volatility: 0.38, sector: 'อวกาศ' },
  { id: 's_durian', symbol: 'DURIAN', name: 'ส่งออกทุเรียนหมอนทอง', emoji: '🍈', category: 'stock', initialPrice: 2600, volatility: 0.25, sector: 'เกษตรส่งออก' },
  { id: 's_pet', symbol: 'PETLUV', name: 'อาหารสัตว์เลี้ยงพรีเมียม', emoji: '🐾', category: 'stock', initialPrice: 2400, volatility: 0.19, sector: 'สัตว์เลี้ยง' },
  { id: 's_spa', symbol: 'THAISPA', name: 'เครือสปา & เวลเนสโลก', emoji: '💆', category: 'stock', initialPrice: 3100, volatility: 0.21, sector: 'สุขภาพ' },

  // 6 HIGH-VOLATILITY CRYPTO
  { id: 'c_btc', symbol: 'BTC', name: 'บิทคอยน์ (Bitcoin)', emoji: '₿', category: 'crypto', initialPrice: 12000, volatility: 0.42, sector: 'คริปโตหลัก' },
  { id: 'c_eth', symbol: 'ETH', name: 'อีเธอเรียม (Ethereum)', emoji: '💠', category: 'crypto', initialPrice: 7000, volatility: 0.45, sector: 'คริปโตหลัก' },
  { id: 'dogeb', symbol: 'DOGEB', name: 'เหรียญหมาซิ่ง', emoji: '🐕', category: 'crypto', initialPrice: 1500, volatility: 0.55, sector: 'มีมคอยน์' },
  { id: 'c_cat', symbol: 'MEOWC', name: 'เหรียญแมวเหมียวมีม', emoji: '🐱', category: 'crypto', initialPrice: 1000, volatility: 0.60, sector: 'มีมคอยน์' },
  { id: 'c_meta', symbol: 'METAX', name: 'เหรียญโลกเมตาเวิร์ส', emoji: '🌐', category: 'crypto', initialPrice: 2200, volatility: 0.52, sector: 'Web3' },
  { id: 'c_aicoin', symbol: 'GPTC', name: 'เหรียญ AI โทเคน', emoji: '⚡', category: 'crypto', initialPrice: 3000, volatility: 0.58, sector: 'AI Crypto' },
];

export const BUSINESSES: BusinessConfig[] = [
  { id: 'boba_shop', name: 'แฟรนไชส์ชานมไข่มุก', emoji: '🧋', cost: 15000, incomePerLap: 3500, description: 'รับกำไร +3.5K ทุกครั้งที่ผ่าน START' },
  { id: 'mookata', name: 'ร้านหมูกระทะบุฟเฟต์', emoji: '🥓', cost: 30000, incomePerLap: 7500, description: 'รับกำไร +7.5K ทุกครั้งที่ผ่าน START' },
  { id: 'tour_co', name: 'บริษัททัวร์เที่ยวทั่วไทย', emoji: '🚐', cost: 50000, incomePerLap: 13000, description: 'รับกำไร +13K ทุกครั้งที่ผ่าน START' },
  { id: 'ai_startup', name: 'สตาร์ทอัพแอป AI ยูนิคอร์น', emoji: '🚀', cost: 80000, incomePerLap: 22000, description: 'รับกำไรจุกๆ +22K ทุกครั้งที่ผ่าน START' },
];
