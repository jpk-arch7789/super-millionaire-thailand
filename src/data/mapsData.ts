import { BoardTile, ColorGroup } from '../types/game';

export type MapCategory = 'thailand' | 'district' | 'world';

export interface GameMapConfig {
  id: string;
  name: string;
  shortName: string;
  emoji: string;
  category: MapCategory;
  subtitle: string;
  /** 28 property names in ascending price order (indices 0..27) */
  places: [string, string][]; // [name, emoji]
  /** 4 transport stations */
  stations: [string, string][];
  /** 2 utilities */
  utilities: [string, string][];
}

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

export const BOARD_SIZE = 48;
export const JAIL_TILE_ID = 12;
export const FREE_PARKING_TILE_ID = 24;
export const GO_TO_JAIL_TILE_ID = 36;
export const STATION_TILE_IDS = [6, 18, 30, 42];
export const UTILITY_TILE_IDS = [14, 34];

// 28 property slot positions on a 48-tile (13x13) board
const PROPERTY_SLOTS: { tileId: number; group: ColorGroup; price: number; houseCost: number; rent: [number, number, number, number, number, number] }[] = [
  // Brown (3)
  { tileId: 1, group: 'brown', price: 6000, houseCost: 5000, rent: [400, 1500, 4000, 10000, 18000, 28000] },
  { tileId: 3, group: 'brown', price: 6000, houseCost: 5000, rent: [500, 2000, 5000, 12000, 20000, 32000] },
  { tileId: 4, group: 'brown', price: 8000, houseCost: 5000, rent: [600, 2500, 6000, 14000, 24000, 36000] },
  // Lightblue (4)
  { tileId: 7, group: 'lightblue', price: 10000, houseCost: 5000, rent: [700, 3000, 8000, 20000, 34000, 48000] },
  { tileId: 9, group: 'lightblue', price: 10000, houseCost: 5000, rent: [700, 3000, 8000, 20000, 34000, 48000] },
  { tileId: 10, group: 'lightblue', price: 12000, houseCost: 5000, rent: [800, 3500, 9000, 24000, 38000, 52000] },
  { tileId: 11, group: 'lightblue', price: 12000, houseCost: 5000, rent: [900, 4000, 10000, 26000, 40000, 56000] },
  // Pink (4)
  { tileId: 13, group: 'pink', price: 14000, houseCost: 10000, rent: [1000, 5000, 14000, 34000, 52000, 68000] },
  { tileId: 15, group: 'pink', price: 14000, houseCost: 10000, rent: [1000, 5000, 14000, 34000, 52000, 68000] },
  { tileId: 17, group: 'pink', price: 16000, houseCost: 10000, rent: [1200, 6000, 16000, 38000, 58000, 74000] },
  { tileId: 19, group: 'pink', price: 16000, houseCost: 10000, rent: [1200, 6000, 16000, 38000, 58000, 74000] },
  // Orange (4)
  { tileId: 21, group: 'orange', price: 18000, houseCost: 10000, rent: [1400, 7000, 18000, 44000, 66000, 84000] },
  { tileId: 22, group: 'orange', price: 18000, houseCost: 10000, rent: [1400, 7000, 18000, 44000, 66000, 84000] },
  { tileId: 23, group: 'orange', price: 20000, houseCost: 10000, rent: [1600, 8000, 20000, 48000, 72000, 92000] },
  { tileId: 25, group: 'orange', price: 20000, houseCost: 10000, rent: [1600, 8000, 20000, 48000, 72000, 92000] },
  // Red (4)
  { tileId: 26, group: 'red', price: 22000, houseCost: 15000, rent: [1800, 9000, 24000, 56000, 80000, 102000] },
  { tileId: 27, group: 'red', price: 22000, houseCost: 15000, rent: [1800, 9000, 24000, 56000, 80000, 102000] },
  { tileId: 29, group: 'red', price: 24000, houseCost: 15000, rent: [2000, 10000, 26000, 62000, 86000, 110000] },
  { tileId: 31, group: 'red', price: 24000, houseCost: 15000, rent: [2000, 10000, 26000, 62000, 86000, 110000] },
  // Yellow (4)
  { tileId: 33, group: 'yellow', price: 26000, houseCost: 15000, rent: [2200, 11000, 30000, 68000, 94000, 118000] },
  { tileId: 35, group: 'yellow', price: 26000, houseCost: 15000, rent: [2200, 11000, 30000, 68000, 94000, 118000] },
  { tileId: 37, group: 'yellow', price: 28000, houseCost: 15000, rent: [2400, 12000, 32000, 74000, 100000, 124000] },
  { tileId: 38, group: 'yellow', price: 28000, houseCost: 15000, rent: [2400, 12000, 32000, 74000, 100000, 124000] },
  // Green (3)
  { tileId: 39, group: 'green', price: 30000, houseCost: 20000, rent: [2600, 13000, 36000, 82000, 110000, 132000] },
  { tileId: 41, group: 'green', price: 32000, houseCost: 20000, rent: [2800, 14000, 38000, 86000, 116000, 138000] },
  { tileId: 43, group: 'green', price: 34000, houseCost: 20000, rent: [3000, 15000, 40000, 92000, 122000, 146000] },
  // Darkblue (2)
  { tileId: 46, group: 'darkblue', price: 38000, houseCost: 20000, rent: [3500, 18000, 48000, 108000, 138000, 165000] },
  { tileId: 47, group: 'darkblue', price: 42000, houseCost: 20000, rent: [4500, 22000, 58000, 130000, 165000, 200000] },
];

const DEFAULT_THAI_STATIONS: [string, string][] = [
  ['สถานีกลางฯ', '🚄'],
  ['สนามบินสุวรรณภูมิ', '✈️'],
  ['ท่าเรือแหลมฉบัง', '🚢'],
  ['รถไฟฟ้า BTS', '🚝'],
];

const DEFAULT_WORLD_STATIONS: [string, string][] = [
  ['สนามบินนานาชาติ', '✈️'],
  ['รถไฟความเร็วสูง', '🚄'],
  ['ท่าเรือสำราญโลก', '🚢'],
  ['สถานีอวกาศด่วน', '🚀'],
];

const DEFAULT_UTILS: [string, string][] = [
  ['สถานีชาร์จ EV', '⚡'],
  ['เครือข่าย 5G+', '📡'],
];

const makePlaces = (names: string[], emojis: string[]): [string, string][] =>
  names.map((n, i) => [n, emojis[i % emojis.length]]);

const TH_EMOJIS = ['🛕', '🏔️', '🌊', '🏝️', '🍜', '🏮', '🐘', '🌺', '🏖️', '🏯', '🚤', '🌴', '🛍️', '👑'];
const WD_EMOJIS = ['🗼', '🗽', '🏰', '🎡', '⛩️', '🏙️', '🏖️', '🏔️', '🌉', '🎭', '🏟️', '🕌', '🚤', '💎'];

export const GAME_MAPS: GameMapConfig[] = [
  // ================= 🇹🇭 7 THAILAND & REGIONAL MAPS =================
  {
    id: 'thailand_classic',
    name: 'ทั่วไทยคลาสสิค (28 จังหวัด)',
    shortName: 'ทั่วไทย',
    emoji: '🇹🇭',
    category: 'thailand',
    subtitle: '28 จังหวัดท่องเที่ยวดังครบทุกภาคของไทย',
    places: makePlaces([
      'หนองคาย', 'สุโขทัย', 'น่าน',
      'เลย', 'อุบลฯ', 'อุดรธานี', 'ขอนแก่น',
      'นครราชสีมา', 'อยุธยา', 'กาญจนบุรี', 'สุพรรณบุรี',
      'ลำปาง', 'เชียงราย', 'ปาย', 'เชียงใหม่',
      'เพชรบูรณ์', 'หัวหิน', 'ชลบุรี', 'ระยอง',
      'จันทบุรี', 'พัทยา', 'กระบี่', 'พังงา',
      'หาดใหญ่', 'เกาะสมุย', 'ภูเก็ต',
      'เยาวราช', 'กรุงเทพฯ',
    ], TH_EMOJIS),
    stations: DEFAULT_THAI_STATIONS,
    utilities: DEFAULT_UTILS,
  },
  {
    id: 'north_thailand',
    name: 'ภาคเหนือชิลล์ๆ ขึ้นดอย',
    shortName: 'ภาคเหนือ',
    emoji: '🏔️',
    category: 'thailand',
    subtitle: 'ดอยสวย ทะเลหมอก และเมืองล้านนา 28 แห่ง',
    places: makePlaces([
      'พะเยา', 'แพร่', 'อุตรดิตถ์',
      'ลำพูน', 'ตาก', 'แม่สอด', 'สุโขทัย',
      'กำแพงเพชร', 'พิษณุโลก', 'เขาค้อ', 'ภูทับเบิก',
      'ลำปาง', 'บ่อเกลือ', 'ปัว', 'น่าน',
      'แม่ฮ่องสอน', 'ปางอุ๋ง', 'บ้านรักไทย', 'ปาย',
      'ดอยแม่สลอง', 'ภูชี้ฟ้า', 'สามเหลี่ยมทองคำ', 'เชียงราย',
      'ดอยอ่างขาง', 'ดอยอินทนนท์', 'ม่อนแจ่ม',
      'นิมมานฯ', 'เชียงใหม่',
    ], TH_EMOJIS),
    stations: [['สนามบินเชียงใหม่', '✈️'], ['สถานีรถไฟเชียงใหม่', '🚄'], ['ขนส่งอาเขต', '🚌'], ['กระเช้าดอยสุเทพ', '🚠']],
    utilities: DEFAULT_UTILS,
  },
  {
    id: 'isan_thailand',
    name: 'ภาคอีสานม่วนซื่น',
    shortName: 'ภาคอีสาน',
    emoji: '🌶️',
    category: 'thailand',
    subtitle: 'ลุ่มน้ำโขง ปราสาทหิน และเมืองใหญ่ภาคอีสาน',
    places: makePlaces([
      'อำนาจเจริญ', 'ยโสธร', 'หนองบัวลำภู',
      'บึงกาฬ', 'มุกดาหาร', 'นครพนม', 'สกลนคร',
      'กาฬสินธุ์', 'มหาสารคาม', 'ร้อยเอ็ด', 'สุรินทร์',
      'ศรีสะเกษ', 'ชัยภูมิ', 'เชียงคาน', 'ภูเรือ',
      'ภูกระดึง', 'เลย', 'หนองคาย', 'คำชะโนด',
      'อุดรธานี', 'อุบลฯ', 'สามพันโบก', 'โขงเจียม',
      'บุรีรัมย์', 'ปากช่อง', 'เขาใหญ่',
      'ขอนแก่น', 'โคราช',
    ], TH_EMOJIS),
    stations: [['สนามบินขอนแก่น', '✈️'], ['รถไฟความเร็วสูงโคราช', '🚄'], ['สะพานมิตรภาพไทย-ลาว', '🌉'], ['สนามบินอุดรฯ', '🛫']],
    utilities: DEFAULT_UTILS,
  },
  {
    id: 'south_thailand',
    name: 'ภาคใต้ทะเลสวรรค์',
    shortName: 'ภาคใต้',
    emoji: '🏝️',
    category: 'thailand',
    subtitle: 'อันดามัน อ่าวไทย เกาะสวยน้ำใส 28 แห่ง',
    places: makePlaces([
      'ชุมพร', 'ระนอง', 'พัทลุง',
      'สตูล', 'ตรัง', 'เกาะกระดาน', 'นครศรีฯ',
      'คีรีวง', 'ขนอม', 'สุราษฎร์ฯ', 'เขื่อนเชี่ยวหลาน',
      'เกาะเต่า', 'เกาะพะงัน', 'สงขลา', 'หาดใหญ่',
      'เบตง', 'เกาะหลีเป๊ะ', 'เขาหลัก', 'เกาะสิมิลัน',
      'พังงา', 'เกาะยาวน้อย', 'อ่าวนาง', 'เกาะลันตา',
      'กระบี่', 'เกาะพีพี', 'เกาะสมุย',
      'ป่าตอง', 'ภูเก็ต',
    ], TH_EMOJIS),
    stations: [['สนามบินภูเก็ต', '✈️'], ['ท่าเรือดอนสัก', '⛴️'], ['สนามบินสมุย', '🛫'], ['สถานีหาดใหญ่', '🚄']],
    utilities: DEFAULT_UTILS,
  },
  {
    id: 'bangkok_metro',
    name: 'กรุงเทพฯ & ปริมณฑล',
    shortName: 'กรุงเทพฯ',
    emoji: '🏙️',
    category: 'thailand',
    subtitle: 'ย่านฮิต คาเฟ่ดัง และแลนด์มาร์กใจกลางกรุง',
    places: makePlaces([
      'มีนบุรี', 'หนองจอก', 'บางแค',
      'รังสิต', 'ปากเกร็ด', 'ศาลายา', 'บางใหญ่',
      'บางนา', 'ลาดพร้าว', 'ห้วยขวาง', 'รัชดาฯ',
      'อนุสาวรีย์ฯ', 'พญาไท', 'จตุจักร', 'อารีย์',
      'ข้าวสาร', 'พระนคร', 'ตลาดน้อย', 'ทรงวาด',
      'บรรทัดทอง', 'สามย่าน', 'สีลม', 'สาทร',
      'อโศก', 'เอกมัย', 'ทองหล่อ',
      'เยาวราช', 'สยามพารากอน',
    ], TH_EMOJIS),
    stations: [['BTS สยาม', '🚝'], ['MRT สุขุมวิท', '🚇'], ['แอร์พอร์ตลิงก์', '🚄'], ['เรือด่วนเจ้าพระยา', '🚤']],
    utilities: DEFAULT_UTILS,
  },
  {
    id: 'east_thailand',
    name: 'ภาคตะวันออกสุดฮิต',
    shortName: 'ตะวันออก',
    emoji: '🌊',
    category: 'thailand',
    subtitle: 'ชลบุรี ระยอง จันทบุรี ตราด และเกาะดัง',
    places: makePlaces([
      'ปราจีนบุรี', 'สระแก้ว', 'นครนายก',
      'ฉะเชิงเทรา', 'บางปะกง', 'พนัสนิคม', 'อ่างศิลา',
      'บางแสน', 'เขาสามมุข', 'ศรีราชา', 'เกาะสีชัง',
      'แหลมฉบัง', 'บางละมุง', 'จอมเทียน', 'สัตหีบ',
      'แสมสาร', 'บ้านฉาง', 'มาบตาพุด', 'ระยอง',
      'บ้านเพ', 'เกาะเสม็ด', 'แกลง', 'แหลมสิงห์',
      'จันทบุรี', 'ตราด', 'เกาะกูด',
      'เกาะช้าง', 'พัทยา',
    ], TH_EMOJIS),
    stations: [['สนามบินอู่ตะเภา', '✈️'], ['ท่าเรือแหลมบาลีฮาย', '⛴️'], ['มอเตอร์เวย์สาย 7', '🛣️'], ['ท่าเรือบ้านเพ', '🚤']],
    utilities: DEFAULT_UTILS,
  },
  {
    id: 'central_west',
    name: 'ภาคกลาง & ตะวันตก',
    shortName: 'กลาง-ตก',
    emoji: '🌾',
    category: 'thailand',
    subtitle: 'เมืองประวัติศาสตร์ แม่น้ำแคว และชายทะเลหัวหิน',
    places: makePlaces([
      'ชัยนาท', 'สิงห์บุรี', 'อ่างทอง',
      'อุทัยธานี', 'นครสวรรค์', 'ลพบุรี', 'สระบุรี',
      'มวกเหล็ก', 'ปทุมธานี', 'นนทบุรี', 'นครปฐม',
      'สมุทรสาคร', 'สมุทรสงคราม', 'อัมพวา', 'ดำเนินสะดวก',
      'ราชบุรี', 'สวนผึ้ง', 'สุพรรณบุรี', 'อยุธยา',
      'บางปะอิน', 'ไทรโยค', 'สังขละบุรี', 'กาญจนบุรี',
      'เพชรบุรี', 'ชะอำ', 'ปราณบุรี',
      'ประจวบฯ', 'หัวหิน',
    ], TH_EMOJIS),
    stations: [['สถานีอยุธยา', '🚄'], ['สะพานข้ามแม่น้ำแคว', '🌉'], ['สถานีหัวหิน', '🚉'], ['ท่าเรืออัมพวา', '🛶']],
    utilities: DEFAULT_UTILS,
  },

  // ================= 🏘️ 5 THAI DISTRICT & MARKET MAPS =================
  {
    id: 'district_chiangmai',
    name: 'ตะลุยอำเภอเชียงใหม่',
    shortName: 'อ.เชียงใหม่',
    emoji: '🍜',
    category: 'district',
    subtitle: '28 อำเภอและแหล่งเที่ยวยอดฮิตทั่วเชียงใหม่',
    places: makePlaces([
      'กัลยาณิวัฒนา', 'อมก๋อย', 'ดอยเต่า',
      'ฮอด', 'แม่แจ่ม', 'สะเมิง', 'พร้าว',
      'เวียงแหง', 'ไชยปราการ', 'ฝาง', 'แม่อาย',
      'ดอยหล่อ', 'สันป่าตอง', 'จอมทอง', 'แม่วาง',
      'สารภี', 'หางดง', 'ดอยสะเก็ด', 'สันทราย',
      'แม่แตง', 'เชียงดาว', 'สันกำแพง', 'แม่ออน',
      'แม่กำปอง', 'แม่ริม', 'ม่อนแจ่ม',
      'สุเทพ', 'เมืองเชียงใหม่',
    ], TH_EMOJIS),
    stations: [['สนามบินเชียงใหม่', '✈️'], ['รถแดงล้านนา', '🚐'], ['สถานีเชียงใหม่', '🚄'], ['กระเช้าดอย', '🚠']],
    utilities: DEFAULT_UTILS,
  },
  {
    id: 'district_chonburi',
    name: 'อำเภอ & เกาะชลบุรี-ระยอง',
    shortName: 'อ.ชล-ระยอง',
    emoji: '🏖️',
    category: 'district',
    subtitle: 'เที่ยวครบทุกอำเภอทะเลใกล้กรุงและเกาะสวย',
    places: makePlaces([
      'บ่อทอง', 'เกาะจันทร์', 'หนองใหญ่',
      'บ้านบึง', 'พนัสนิคม', 'พานทอง', 'วังจันทร์',
      'เขาชะเมา', 'ปลวกแดง', 'นิคมพัฒนา', 'บ้านค่าย',
      'แกลง', 'บ้านฉาง', 'สัตหีบ', 'แสมสาร',
      'บางเสร่', 'ศรีราชา', 'เกาะสีชัง', 'อ่างศิลา',
      'บางแสน', 'เมืองชลบุรี', 'เมืองระยอง', 'บ้านเพ',
      'เกาะมันนอก', 'เกาะเสม็ด', 'นาจอมเทียน',
      'เกาะล้าน', 'พัทยาเหนือ',
    ], TH_EMOJIS),
    stations: [['ท่าเรือเกาะล้าน', '⛴️'], ['สนามบินอู่ตะเภา', '✈️'], ['สถานีพัทยา', '🚄'], ['ท่าเรือเสม็ด', '🚤']],
    utilities: DEFAULT_UTILS,
  },
  {
    id: 'district_korat',
    name: 'อำเภอเขาใหญ่ & โคราช',
    shortName: 'อ.เขาใหญ่',
    emoji: '⛰️',
    category: 'district',
    subtitle: '28 อำเภออากาศดี ไร่องุ่น และอุทยานเขาใหญ่',
    places: makePlaces([
      'บัวลาย', 'สีดา', 'แก้งสนามนาง',
      'ประทาย', 'ชุมพวง', 'ลำทะเมนชัย', 'ห้วยแถลง',
      'จักราช', 'โนนแดง', 'บัวใหญ่', 'คง',
      'พิมาย', 'โนนสูง', 'ขามทะเลสอ', 'ด่านขุนทด',
      'เทพารักษ์', 'สีคิ้ว', 'สูงเนิน', 'ปักธงชัย',
      'โชคชัย', 'ครบุรี', 'เสิงสาง', 'วังน้ำเขียว',
      'มวกเหล็ก', 'หมูสี', 'ปากช่อง',
      'เขาใหญ่', 'เมืองโคราช',
    ], TH_EMOJIS),
    stations: [['สถานีโคราช', '🚄'], ['ด่านอุทยานเขาใหญ่', '🦌'], ['มอเตอร์เวย์ M6', '🛣️'], ['สถานีปากช่อง', '🚉']],
    utilities: DEFAULT_UTILS,
  },
  {
    id: 'district_andaman',
    name: 'อำเภอทะเลอันดามัน',
    shortName: 'อ.อันดามัน',
    emoji: '🌅',
    category: 'district',
    subtitle: 'เจาะลึก 28 อำเภอและหาดดัง ภูเก็ต-กระบี่-พังงา',
    places: makePlaces([
      'คุระบุรี', 'กะปง', 'ทับปุด',
      'ท้ายเหมือง', 'ตะกั่วทุ่ง', 'เขาพนม', 'ลำทับ',
      'ปลายพระยา', 'อ่าวลึก', 'คลองท่อม', 'เหนือคลอง',
      'ตะกั่วป่า', 'เขาหลัก', 'เกาะยาว', 'ถลาง',
      'เชิงทะเล', 'บางเทา', 'กมลา', 'กะทู้',
      'ราไวย์', 'กะรน', 'กะตะ', 'เกาะลันตา',
      'อ่าวนาง', 'หาดไร่เลย์', 'เกาะพีพี',
      'ป่าตอง', 'เมืองภูเก็ต',
    ], TH_EMOJIS),
    stations: [['สนามบินภูเก็ต', '✈️'], ['สนามบินกระบี่', '🛫'], ['ท่าเรือรัษฎา', '⛴️'], ['สปีดโบ๊ทอันดามัน', '🚤']],
    utilities: DEFAULT_UTILS,
  },
  {
    id: 'thai_markets',
    name: 'ย่านดัง & ตลาดนัดไทย',
    shortName: 'ตลาดนัดไทย',
    emoji: '🛍️',
    category: 'district',
    subtitle: '28 ตลาดดังและถนนคนเดินสายกินทั่วไทย',
    places: makePlaces([
      'ตลาดร่มหุบ', 'ตลาดน้ำดอนหวาย', 'ตลาดคลองลัดมะยม',
      'ตลาดบางน้ำผึ้ง', 'ตลาดสามชุก', 'ตลาดเก้าห้อง', 'ตลาดน้ำอัมพวา',
      'ตลาดเซฟวัน', 'ตลาดต้นตาล', 'ตลาดกิมหยง', 'ตลาดกรีนเวย์',
      'กาดหลวง', 'ถนนคนเดินท่าแพ', 'กาดหน้ามอ', 'ตลาดวโรรส',
      'ตลาดพลู', 'วังหลัง', 'สำเพ็ง', 'โบ๊เบ๊',
      'ประตูน้ำ', 'จตุจักร', 'ตลาดรถไฟศรีนครินทร์', 'จ๊อดแฟร์',
      'เอเชียทีค', 'ถนนข้าวสาร', 'บรรทัดทอง',
      'เยาวราชไนท์', 'ไอคอนสยาม',
    ], TH_EMOJIS),
    stations: [['BTS หมอชิต', '🚝'], ['MRT วัดมังกร', '🚇'], ['ท่าเรือไอคอนสยาม', '🚤'], ['รถตุ๊กตุ๊กด่วน', '🛺']],
    utilities: DEFAULT_UTILS,
  },

  // ================= ✈️ 8 WORLD / INTERNATIONAL MAPS =================
  {
    id: 'world_tour',
    name: 'รอบโลกมหาเศรษฐี',
    shortName: 'รอบโลก',
    emoji: '🌍',
    category: 'world',
    subtitle: '28 มหานครระดับโลกจากทุกทวีป',
    places: makePlaces([
      'ไคโร', 'มุมไบ', 'จาการ์ตา',
      'มะนิลา', 'ฮานอย', 'กัวลาลัมเปอร์', 'กรุงเทพฯ',
      'ไทเป', 'โซล', 'ฮ่องกง', 'สิงคโปร์',
      'อิสตันบูล', 'เอเธนส์', 'มาดริด', 'บาร์เซโลนา',
      'โรม', 'มิลาน', 'อัมสเตอร์ดัม', 'เบอร์ลิน',
      'เวียนนา', 'ซูริก', 'ซิดนีย์', 'โตรอนโต',
      'ลอสแอนเจลิส', 'ลอนดอน', 'ปารีส',
      'โตเกียว', 'นิวยอร์ก',
    ], WD_EMOJIS),
    stations: DEFAULT_WORLD_STATIONS,
    utilities: DEFAULT_UTILS,
  },
  {
    id: 'japan_tour',
    name: 'ตะลุยญี่ปุ่น (Japan)',
    shortName: 'ญี่ปุ่น',
    emoji: '🇯🇵',
    category: 'world',
    subtitle: '28 เมืองและย่านฮิตตั้งแต่ฮอกไกโดถึงโอกินาวา',
    places: makePlaces([
      'อาโอโมริ', 'เซนได', 'นีงาตะ',
      'คานาซาวะ', 'ทาคายามะ', 'ชิราคาวาโกะ', 'นางาโน่',
      'นาโกย่า', 'โกเบ', 'นารา', 'ฮิโรชิม่า',
      'ฟุกุโอกะ', 'ยูฟุอิน', 'คุมาโมโตะ', 'โอกินาวา',
      'ซัปโปโร', 'โอตารุ', 'ฮาโกดาเตะ', 'คาวากุจิโกะ',
      'ฮาโกเน่', 'คามาคุระ', 'โยโกฮาม่า', 'เกียวโต',
      'โอซาก้า', 'อาซากุสะ', 'ชินจูกุ',
      'ชิบูย่า', 'กินซ่า โตเกียว',
    ], WD_EMOJIS),
    stations: [['ชินคันเซ็น', '🚄'], ['สนามบินนาริตะ', '✈️'], ['สนามบินคันไซ', '🛫'], ['รถไฟ JR Pass', '🚆']],
    utilities: DEFAULT_UTILS,
  },
  {
    id: 'korea_tour',
    name: 'เกาหลีฟีเวอร์ (Korea)',
    shortName: 'เกาหลีใต้',
    emoji: '🇰🇷',
    category: 'world',
    subtitle: 'โซล ปูซาน เชจู และย่าน K-Pop สุดฮิต 28 แห่ง',
    places: makePlaces([
      'ชุนชอน', 'เกาะนามิ', 'คังนึง',
      'ซกโช', 'ซูวอน', 'อินชอน', 'แทจอน',
      'ชอนจู', 'กวางจู', 'แทกู', 'เคียงจู',
      'ยอซู', 'ทงยอง', 'อูโด', 'ซอกวิโพ',
      'เกาะเชจู', 'แฮอึนแด', 'ปูซาน', 'บุกชนฮันอก',
      'อินซาดง', 'ทงแดมุน', 'อิแทวอน', 'ซองซู',
      'ฮงแด', 'เมียงดง', 'จัมชิล',
      'คังนัม', 'กรุงโซล',
    ], WD_EMOJIS),
    stations: [['สนามบินอินชอน', '✈️'], ['รถไฟ KTX', '🚄'], ['รถไฟใต้ดินโซล', '🚇'], ['ท่าเรือปูซาน', '⛴️']],
    utilities: DEFAULT_UTILS,
  },
  {
    id: 'europe_tour',
    name: 'ทัวร์ยุโรปสุดหรู',
    shortName: 'ยุโรป',
    emoji: '🇪🇺',
    category: 'world',
    subtitle: 'ปราสาท โรแมนติก และเมืองหลวงยุโรป 28 แห่ง',
    places: makePlaces([
      'บูคาเรสต์', 'โซเฟีย', 'วอร์ซอ',
      'บูดาเปสต์', 'ปราก', 'ลิสบอน', 'เอเธนส์',
      'ซานโตรินี', 'ดูบรอฟนิก', 'เวียนนา', 'ซาลซ์บูร์ก',
      'มิวนิก', 'เบอร์ลิน', 'บรัสเซลส์', 'อัมสเตอร์ดัม',
      'โคเปนเฮเกน', 'สตอกโฮล์ม', 'ออสโล', 'เรคยาวิก',
      'มาดริด', 'บาร์เซโลนา', 'ฟลอเรนซ์', 'เวนิส',
      'โรม', 'มิลาน', 'ซูริก',
      'ลอนดอน', 'ปารีส',
    ], WD_EMOJIS),
    stations: [['ยูโรสตาร์', '🚄'], ['สนามบินฮีทโธรว์', '✈️'], ['สนามบินชาร์ลเดอโกล', '🛫'], ['รถไฟสวิสพาส', '🚆']],
    utilities: DEFAULT_UTILS,
  },
  {
    id: 'usa_tour',
    name: 'อเมริกาแลนด์ (USA)',
    shortName: 'อเมริกา',
    emoji: '🇺🇸',
    category: 'world',
    subtitle: '28 เมืองดังฝั่งตะวันออกถึงตะวันตกและฮาวาย',
    places: makePlaces([
      'แคนซัส', 'เดนเวอร์', 'ซอลต์เลก',
      'ฟีนิกซ์', 'ดัลลัส', 'ฮิวสตัน', 'ออสติน',
      'นิวออร์ลีนส์', 'แอตแลนตา', 'แนชวิลล์', 'ออร์แลนโด',
      'ไมอามี', 'ฟิลาเดลเฟีย', 'วอชิงตัน ดี.ซี.', 'บอสตัน',
      'ดีทรอยต์', 'ชิคาโก', 'พอร์ตแลนด์', 'ซีแอตเทิล',
      'ซานดิเอโก', 'ลาสเวกัส', 'แกรนด์แคนยอน', 'ฮาวาย',
      'ซิลิคอนวัลเลย์', 'ซานฟรานฯ', 'ลอสแอนเจลิส',
      'เบเวอร์ลีฮิลส์', 'นิวยอร์ก',
    ], WD_EMOJIS),
    stations: [['สนามบิน JFK', '✈️'], ['สนามบิน LAX', '🛫'], ['รถไฟ Amtrak', '🚄'], ['ไฮเวย์ Route 66', '🛣️']],
    utilities: DEFAULT_UTILS,
  },
  {
    id: 'china_hk_tw',
    name: 'จีน-ฮ่องกง-ไต้หวัน',
    shortName: 'จีน-ฮ่องกง',
    emoji: '🇨🇳',
    category: 'world',
    subtitle: '28 มหานครสุดล้ำ แดนมังกร ฮ่องกง และไต้หวัน',
    places: makePlaces([
      'คุนหมิง', 'ลี่เจียง', 'แชงกรีล่า',
      'กุ้ยหลิน', 'จางเจียเจี้ย', 'ซีอาน', 'ฮาร์บิน',
      'ชิงเต่า', 'หนานจิง', 'อู่ฮั่น', 'ซูโจว',
      'หางโจว', 'เฉิงตู', 'ฉงชิ่ง', 'กว่างโจว',
      'เซินเจิ้น', 'เกาสง', 'ไถจง', 'จิ่วเฟิ่น',
      'ซีเหมินติง', 'ไทเป', 'มาเก๊า', 'จิมซาจุ่ย',
      'มงก๊ก', 'วิกตอเรียพีค', 'ฮ่องกง',
      'ปักกิ่ง', 'เซี่ยงไฮ้',
    ], WD_EMOJIS),
    stations: [['รถไฟหัวกระสุนจีน', '🚄'], ['สนามบินฮ่องกง', '✈️'], ['สนามบินเถาหยวน', '🛫'], ['รถไฟแม็กเลฟ', '🚝']],
    utilities: DEFAULT_UTILS,
  },
  {
    id: 'asean_tour',
    name: 'อาเซียนคอนเนกต์',
    shortName: 'อาเซียน',
    emoji: '🌏',
    category: 'world',
    subtitle: 'เที่ยวครบ 10 ประเทศอาเซียน 28 เมืองยอดนิยม',
    places: makePlaces([
      'เวียงจันทน์', 'วังเวียง', 'หลวงพระบาง',
      'พนมเปญ', 'เสียมเรียบ', 'ย่างกุ้ง', 'พุกาม',
      'บันดาร์เสรีเบกาวัน', 'เซบู', 'โบราไกย์', 'มะนิลา',
      'ญาจาง', 'ซาปา', 'ฮอยอัน', 'ดานัง',
      'ฮานอย', 'โฮจิมินห์', 'ยอกยาการ์ตา', 'จาการ์ตา',
      'บาหลี', 'ปีนัง', 'มะละกา', 'กัวลาลัมเปอร์',
      'เชียงใหม่', 'ภูเก็ต', 'กรุงเทพฯ',
      'มารีน่าเบย์', 'สิงคโปร์',
    ], WD_EMOJIS),
    stations: [['สนามบินชางงี', '✈️'], ['สนามบินสุวรรณภูมิ', '🛫'], ['รถไฟลาว-จีน', '🚄'], ['เรือสำราญอาเซียน', '🚢']],
    utilities: DEFAULT_UTILS,
  },
  {
    id: 'paradise_islands',
    name: 'เกาะสวรรค์ทั่วโลก',
    shortName: 'เกาะสวรรค์',
    emoji: '🏝️',
    category: 'world',
    subtitle: '28 เกาะในฝันสุดหรูจากทั่วทุกมุมโลก',
    places: makePlaces([
      'เกาะล้าน', 'เกาะเสม็ด', 'เกาะช้าง',
      'เกาะเต่า', 'เกาะหลีเป๊ะ', 'เกาะพีพี', 'เกาะสมุย',
      'ภูเก็ต', 'ลังกาวี', 'โบราไกย์', 'ปาลาวัน',
      'เชจู', 'โอกินาวา', 'บาหลี', 'ฟิจิ',
      'แทสเมเนีย', 'ไอซ์แลนด์', 'มอลตา', 'ซิซิลี',
      'คาปรี', 'มายอร์กา', 'อิบิซา', 'ไมโคนอส',
      'ซานโตรินี', 'เมาวี ฮาวาย', 'บาฮามาส',
      'โบราโบร่า', 'มัลดีฟส์',
    ], WD_EMOJIS),
    stations: [['เครื่องบินน้ำ Seaplane', '🛩️'], ['เรือยอชต์ส่วนตัว', '🛥️'], ['เรือสำราญ 7 ดาว', '🚢'], ['เฮลิคอปเตอร์ VIP', '🚁']],
    utilities: DEFAULT_UTILS,
  },
];

export function getMapById(mapId?: string): GameMapConfig {
  return GAME_MAPS.find((m) => m.id === mapId) || GAME_MAPS[0];
}

const tileCache = new Map<string, BoardTile[]>();

export function buildBoardTilesForMap(mapId?: string): BoardTile[] {
  const cfg = getMapById(mapId);
  const cached = tileCache.get(cfg.id);
  if (cached) return cached;

  const tiles: BoardTile[] = new Array(BOARD_SIZE);

  // 4 Corners
  tiles[0] = { id: 0, name: 'จุดเริ่มต้น (START)', shortName: 'START', type: 'start', emoji: '🏁', description: 'ผ่านรับ 20K • ลงพอดีรับ 40K!' };
  tiles[12] = { id: 12, name: 'เรือนจำ (เยี่ยมชม)', shortName: 'คุก/เยี่ยม', type: 'jail', emoji: '🚔', description: 'แวะเยี่ยมชมฟรี (หากโดนจับต้องทอยเบิ้ลหรือประกันตัว 5K)' };
  tiles[24] = { id: 24, name: 'ลานจอดรถฟรี', shortName: 'พักรถฟรี', type: 'free_parking', emoji: '🅿️', description: 'รับเงินกองกลางทั้งหมดจากค่าภาษีและค่าปรับ!' };
  tiles[36] = { id: 36, name: 'ตำรวจจับเข้าคุก!', shortName: 'เข้าคุก!', type: 'go_to_jail', emoji: '🚨', description: 'โดนส่งเข้าเรือนจำทันที ไม่ได้เงินผ่าน START!' };

  // 4 Stations (6, 18, 30, 42)
  STATION_TILE_IDS.forEach((tid, idx) => {
    const [stName, stEmoji] = cfg.stations[idx] || DEFAULT_THAI_STATIONS[idx];
    tiles[tid] = {
      id: tid,
      name: stName,
      shortName: stName.slice(0, 11),
      type: 'station',
      price: 20000,
      mortgageValue: 10000,
      emoji: stEmoji,
      description: 'สถานีขนส่ง (ถือ 1-4 แห่ง ค่าผ่านทาง 2.5K -> 20K)',
    };
  });

  // 2 Utilities (14, 34)
  UTILITY_TILE_IDS.forEach((tid, idx) => {
    const [uName, uEmoji] = cfg.utilities[idx] || DEFAULT_UTILS[idx];
    tiles[tid] = {
      id: tid,
      name: uName,
      shortName: uName.slice(0, 11),
      type: 'utility',
      price: 15000,
      mortgageValue: 7500,
      emoji: uEmoji,
      description: 'สาธารณูปโภค (แต้มลูกเต๋า × 400฿ หรือ × 1,000฿)',
    };
  });

  // 2 Taxes (5, 45)
  tiles[5] = { id: 5, name: 'ภาษีเงินได้', shortName: 'ภาษีเงินได้', type: 'tax', taxAmount: 15000, emoji: '🧾', description: 'จ่ายภาษี 15K เข้ากองกลาง' };
  tiles[45] = { id: 45, name: 'ภาษีหรูหรา', shortName: 'ภาษีหรูหรา', type: 'tax', taxAmount: 20000, emoji: '💎', description: 'จ่ายภาษีหรูหรา 20K เข้ากองกลาง' };

  // 4 Treasure Chests (2, 16, 28, 40)
  [2, 16, 28, 40].forEach((tid) => {
    tiles[tid] = { id: tid, name: 'หีบสมบัติ', shortName: 'หีบสมบัติ', type: 'treasure', emoji: '🎁', description: 'สับไพ่หีบสมบัติ 3 ใบ ลุ้นรางวัลใหญ่!' };
  });

  // 4 Chance / Siam Si (8, 20, 32, 44)
  [8, 20, 32, 44].forEach((tid) => {
    tiles[tid] = { id: tid, name: 'เสี่ยงดวงเซียมซี', shortName: 'เซียมซี', type: 'chance', emoji: '🏮', description: 'เขย่ากระบอกเซียมซีลุ้นคำทำนาย!' };
  });

  // 28 Properties
  PROPERTY_SLOTS.forEach((slot, idx) => {
    const [pName, pEmoji] = cfg.places[idx] || [`เมืองที่ ${idx + 1}`, '🏙️'];
    tiles[slot.tileId] = {
      id: slot.tileId,
      name: pName,
      shortName: pName.slice(0, 11),
      type: 'property',
      colorGroup: slot.group,
      colorHex: GROUP_COLORS[slot.group],
      price: slot.price,
      rent: slot.rent,
      houseCost: slot.houseCost,
      mortgageValue: Math.round(slot.price * 0.5),
      emoji: pEmoji,
      regionName: cfg.shortName,
    };
  });

  tileCache.set(cfg.id, tiles);
  return tiles;
}
