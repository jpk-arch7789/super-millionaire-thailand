export interface ElectionParty {
  id: 'mookata' | 'travel' | 'fintech' | 'tycoon';
  name: string;
  shortName: string;
  emoji: string;
  color: string;
  bribeAmount: number;
  policyTitle: string;
  policyDescription: string;
}

export const ELECTION_PARTIES: ElectionParty[] = [
  {
    id: 'mookata',
    name: 'กลุ่มหมูกระทะเจริญ',
    shortName: 'หมูกระทะ',
    emoji: '🥓',
    color: '#EF4444',
    bribeAmount: 8000,
    policyTitle: 'นโยบายอิ่มท้องทั่วไทย',
    policyDescription: 'ลดค่าผ่านทางทั่วกระดาน 20% (นาน 2 รอบ)',
  },
  {
    id: 'travel',
    name: 'กลุ่มเที่ยวไทยไม่อั้น',
    shortName: 'เที่ยวไทย',
    emoji: '🏖️',
    color: '#0EA5E9',
    bribeAmount: 10000,
    policyTitle: 'นโยบายแจกคูปองท่องเที่ยว',
    policyDescription: 'ผ่านจุด START รับโบนัสเพิ่ม +10,000฿ (นาน 2 รอบ)',
  },
  {
    id: 'fintech',
    name: 'กลุ่มฟินเทคซิ่ง',
    shortName: 'ฟินเทคซิ่ง',
    emoji: '🚀',
    color: '#8B5CF6',
    bribeAmount: 12000,
    policyTitle: 'นโยบายเศรษฐกิจดิจิทัล',
    policyDescription: 'ดอกเบี้ยเงินฝากทุกธนาคารเพิ่ม +10% (นาน 2 รอบ)',
  },
  {
    id: 'tycoon',
    name: 'กลุ่มเจ้าสัวพันล้าน',
    shortName: 'เจ้าสัว',
    emoji: '💎',
    color: '#F59E0B',
    bribeAmount: 18000,
    policyTitle: 'นโยบายอุ้มอสังหาฯ',
    policyDescription: 'ลดค่าสร้างบ้าน 30% & ยกเว้นภาษี 100% (นาน 2 รอบ)',
  },
];

export function getElectionParty(id?: string | null): ElectionParty | undefined {
  if (!id) return undefined;
  return ELECTION_PARTIES.find((p) => p.id === id);
}
