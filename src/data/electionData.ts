import { PolicyEffectType } from '../types/game';

export interface ElectionParty {
  id: string;
  name: string;
  shortName: string;
  emoji: string;
  color: string;
  bribeAmount: number;
  policyTitle: string;
  policyDescription: string;
  effectType: PolicyEffectType;
}

export const ELECTION_PARTIES: ElectionParty[] = [
  { id: 'mookata', name: 'พรรคหมูกระทะแห่งชาติ', shortName: 'หมูกระทะ', emoji: '🥓', color: '#EF4444', bribeAmount: 8000, policyTitle: 'อิ่มท้องทั่วไทย', policyDescription: 'ลดค่าผ่านทางทั่วกระดาน 20% (2 รอบ)', effectType: 'rent_discount' },
  { id: 'travel', name: 'พรรคเที่ยวไทยไม่อั้น', shortName: 'เที่ยวไทย', emoji: '🏖️', color: '#0EA5E9', bribeAmount: 10000, policyTitle: 'แจกคูปองท่องเที่ยว', policyDescription: 'ผ่านจุด START รับโบนัสเพิ่ม +10K (2 รอบ)', effectType: 'start_bonus' },
  { id: 'fintech', name: 'พรรคฟินเทคซิ่ง', shortName: 'ฟินเทคซิ่ง', emoji: '🚀', color: '#8B5CF6', bribeAmount: 12000, policyTitle: 'เศรษฐกิจดิจิทัล', policyDescription: 'ดอกเบี้ยเงินฝากทุกธนาคารเพิ่ม +10% (2 รอบ)', effectType: 'deposit_bonus' },
  { id: 'tycoon', name: 'พรรคเจ้าสัวพันล้าน', shortName: 'เจ้าสัว', emoji: '💎', color: '#F59E0B', bribeAmount: 18000, policyTitle: 'อุ้มอสังหาฯ', policyDescription: 'ลดค่าสร้างบ้าน 30% & ยกเว้นภาษีฟรี! (2 รอบ)', effectType: 'build_discount' },
  { id: 'boba', name: 'พรรคชานมไข่มุกฟรี', shortName: 'ชานมฟรี', emoji: '🧋', color: '#EC4899', bribeAmount: 6000, policyTitle: 'หวานฉ่ำทั่วเมือง', policyDescription: 'กำไรธุรกิจทุกแห่งเพิ่มขึ้น +25% (2 รอบ)', effectType: 'business_bonus' },
  { id: 'saimu', name: 'พรรคสายมูพารวย', shortName: 'สายมู', emoji: '🔮', color: '#7C3AED', bribeAmount: 9000, policyTitle: 'เปิดดวงมหาเศรษฐี', policyDescription: 'ผ่าน START รับโบนัสเพิ่ม +10K (2 รอบ)', effectType: 'start_bonus' },
  { id: 'esport', name: 'พรรคเกมเมอร์อีสปอร์ต', shortName: 'อีสปอร์ต', emoji: '🎮', color: '#6366F1', bribeAmount: 10000, policyTitle: 'เทคไทยไกลระดับโลก', policyDescription: 'ซื้อหุ้น/คริปโตทุกตัวลดราคา 15% (2 รอบ)', effectType: 'stock_discount' },
  { id: 'durian', name: 'พรรคทุเรียนส่งออก', shortName: 'ทุเรียน', emoji: '🍈', color: '#65A30D', bribeAmount: 11000, policyTitle: 'ราชาผลไม้บูม', policyDescription: 'กำไรธุรกิจทุกแห่งเพิ่มขึ้น +25% (2 รอบ)', effectType: 'business_bonus' },
  { id: 'bts20', name: 'พรรครถไฟฟ้า 20 บาท', shortName: 'รถไฟฟ้า', emoji: '🚝', color: '#0284C7', bribeAmount: 7000, policyTitle: 'เดินทางสบายกระเป๋า', policyDescription: 'ลดค่าผ่านทางทั่วกระดาน 20% (2 รอบ)', effectType: 'rent_discount' },
  { id: 'taxfree', name: 'พรรคสายเปย์งดภาษี', shortName: 'งดภาษี', emoji: '🧾', color: '#10B981', bribeAmount: 14000, policyTitle: 'คืนภาษีประชาชน', policyDescription: 'ยกเว้นภาษีทุกช่องบนกระดาน 100% (2 รอบ)', effectType: 'tax_free' },
  { id: 'crypto', name: 'พรรคคริปโตทูเดอะมูน', shortName: 'ทูเดอะมูน', emoji: '₿', color: '#F97316', bribeAmount: 20000, policyTitle: 'ตลาดกระทิงพุ่ง', policyDescription: 'ซื้อหุ้น/คริปโตทุกตัวลดราคา 15% (2 รอบ)', effectType: 'stock_discount' },
  { id: 'credit', name: 'พรรคปลดหนี้ล้างบูโร', shortName: 'ปลดหนี้', emoji: '📊', color: '#0D9488', bribeAmount: 15000, policyTitle: 'ฟื้นฟูเครดิตชาติ', policyDescription: 'เพิ่มเครดิตบูโรให้ทุกคน +60 แต้มทันที!', effectType: 'credit_boost' },
  { id: 'cafe', name: 'พรรคคาเฟ่ฮอปปิ้ง', shortName: 'คาเฟ่', emoji: '☕', color: '#92400E', bribeAmount: 7500, policyTitle: 'กาแฟดีเศรษฐกิจดี', policyDescription: 'กำไรธุรกิจทุกแห่งเพิ่มขึ้น +25% (2 รอบ)', effectType: 'business_bonus' },
  { id: 'realty', name: 'พรรคอสังหาสร้างไว', shortName: 'สร้างไว', emoji: '🏗️', color: '#D97706', bribeAmount: 13000, policyTitle: 'ลดต้นทุนวัสดุก่อสร้าง', policyDescription: 'ลดค่าสร้างบ้าน/โรงแรม 30% (2 รอบ)', effectType: 'build_discount' },
  { id: 'justice', name: 'พรรคนักสืบปราบโกง', shortName: 'ปราบโกง', emoji: '🔍', color: '#334155', bribeAmount: 5000, policyTitle: 'ประกันตัวฟรีทั่วไทย', policyDescription: 'ออกจากคุกไม่ต้องเสียค่าประกันตัว (2 รอบ)', effectType: 'bail_free' },
  { id: 'concert', name: 'พรรคคอนเสิร์ตทั่วไทย', shortName: 'คอนเสิร์ต', emoji: '🎤', color: '#E11D48', bribeAmount: 9500, policyTitle: 'บันเทิงสร้างรายได้', policyDescription: 'อัดฉีดเงินเข้ากองกลางพักรถฟรี +25K!', effectType: 'pot_bonus' },
  { id: 'aistartup', name: 'พรรคสตาร์ทอัพ AI', shortName: 'AI ไทย', emoji: '🤖', color: '#2563EB', bribeAmount: 16000, policyTitle: 'กองทุนนวัตกรรม', policyDescription: 'ดอกเบี้ยเงินฝากทุกธนาคารเพิ่ม +10% (2 รอบ)', effectType: 'deposit_bonus' },
  { id: 'streetfood', name: 'พรรคสตรีทฟู้ด 24 ชม.', shortName: 'สตรีทฟู้ด', emoji: '🍜', color: '#DC2626', bribeAmount: 8500, policyTitle: 'กินดึกไม่ต้องห่วง', policyDescription: 'ลดค่าผ่านทางทั่วกระดาน 20% (2 รอบ)', effectType: 'rent_discount' },
  { id: 'lotto', name: 'พรรคหวยเศรษฐีพลัส', shortName: 'หวยพลัส', emoji: '🎰', color: '#CA8A04', bribeAmount: 17000, policyTitle: 'แจกโชคกองกลาง', policyDescription: 'อัดฉีดเงินเข้ากองกลางพักรถฟรี +25K!', effectType: 'pot_bonus' },
  { id: 'green', name: 'พรรคสีเขียวรักษ์โลก', shortName: 'รักษ์โลก', emoji: '🌿', color: '#16A34A', bribeAmount: 7000, policyTitle: 'พลังงานสะอาดยั่งยืน', policyDescription: 'ยกเว้นภาษีทุกช่องบนกระดาน 100% (2 รอบ)', effectType: 'tax_free' },
];

export function getElectionParty(id?: string | null): ElectionParty | undefined {
  if (!id) return undefined;
  return ELECTION_PARTIES.find((p) => p.id === id);
}

export function pickElectionCandidates(count = 6): string[] {
  const pool = [...ELECTION_PARTIES].sort(() => Math.random() - 0.5);
  return pool.slice(0, count).map((p) => p.id);
}
