export interface Career {
  id: string;
  name: string;
  shortName: string;
  emoji: string;
  color: string;
  abilitySummary: string;
}

export const CAREERS: Career[] = [
  {
    id: 'engineer',
    name: 'วิศวกรก่อสร้าง',
    shortName: 'วิศวกร',
    emoji: '🏗️',
    color: '#F59E0B',
    abilitySummary: 'ตกที่ดินตัวเอง: ลดค่าสร้างบ้าน/โรงแรม 30%',
  },
  {
    id: 'lawyer',
    name: 'ทนายความสุดเขี้ยว',
    shortName: 'ทนายความ',
    emoji: '🕵️',
    color: '#3B82F6',
    abilitySummary: 'ตกที่ดินเพื่อน: อ้างข้อกฎหมายลดค่าผ่านทาง 25%',
  },
  {
    id: 'influencer',
    name: 'อินฟลูเอนเซอร์',
    shortName: 'อินฟลูฯ',
    emoji: '📸',
    color: '#EC4899',
    abilitySummary: 'ตกที่ดินเพื่อนลดค่าเช่า 30% • ตกที่ตัวเองรับสปอนเซอร์ +2,000฿',
  },
  {
    id: 'chef',
    name: 'เชฟมิชลิน',
    shortName: 'เชฟ',
    emoji: '👨‍🍳',
    color: '#EF4444',
    abilitySummary: 'ตกที่ดินตัวเอง: เปิดครัวรับทิปลูกค้า +3,000฿ ทันที',
  },
  {
    id: 'hotel_tycoon',
    name: 'เจ้าสัวโรงแรม',
    shortName: 'เจ้าสัว',
    emoji: '🏨',
    color: '#8B5CF6',
    abilitySummary: 'เพื่อนมาตกที่ดินที่มีบ้าน/โรงแรมของเรา: เก็บค่าผ่านทางเพิ่ม +20%',
  },
  {
    id: 'doctor',
    name: 'คุณหมอใจดี',
    shortName: 'คุณหมอ',
    emoji: '🩺',
    color: '#10B981',
    abilitySummary: 'ตกที่ดินเพื่อนลดค่าเช่า 20% • ออกจากคุกไม่เสียค่าประกันตัว',
  },
  {
    id: 'realtor',
    name: 'นายหน้าอสังหาฯ',
    shortName: 'นายหน้า',
    emoji: '💼',
    color: '#0EA5E9',
    abilitySummary: 'ซื้อโฉนดที่ดินลดราคา 15% • ขายบ้านคืนธนาคารได้ 75%',
  },
  {
    id: 'police',
    name: 'สารวัตรจราจร',
    shortName: 'สารวัตร',
    emoji: '👮',
    color: '#1D4ED8',
    abilitySummary: 'ตกที่ดินเพื่อน: ปรับค่าจอดรถคืน +1,500฿ ทุกครั้ง',
  },
  {
    id: 'singer',
    name: 'นักร้องซุปตาร์',
    shortName: 'ซุปตาร์',
    emoji: '🎤',
    color: '#F43F5E',
    abilitySummary: 'ตกที่ดินตัวเอง: จัดคอนเสิร์ตเก็บค่าบัตรเพื่อนทุกคน คนละ 1,000฿',
  },
  {
    id: 'programmer',
    name: 'โปรแกรมเมอร์สายเทค',
    shortName: 'โปรแกรมเมอร์',
    emoji: '💻',
    color: '#06B6D4',
    abilitySummary: 'ตกสถานี EV / เน็ต 5G เพื่อนผ่านฟรี! • กำไรธุรกิจ +15%',
  },
  {
    id: 'pilot',
    name: 'นักบิน / แอร์ฯ',
    shortName: 'นักบิน',
    emoji: '✈️',
    color: '#2563EB',
    abilitySummary: 'ตกสถานีขนส่งเพื่อนผ่านฟรี! • ผ่านจุด START รับเพิ่ม +3,000฿',
  },
  {
    id: 'live_seller',
    name: 'แม่ค้าไลฟ์สด',
    shortName: 'แม่ค้าไลฟ์',
    emoji: '🛍️',
    color: '#D946EF',
    abilitySummary: 'ตกที่ดินตัวเองไลฟ์ขายของ +2,500฿ • ตกที่เพื่อนลดค่าเช่า 10%',
  },
  {
    id: 'banker',
    name: 'นายธนาคารใหญ่',
    shortName: 'นายธนาคาร',
    emoji: '🏦',
    color: '#059669',
    abilitySummary: 'กู้เงินดอกเบี้ยเหลือ 5% • ดอกเบี้ยเงินฝากทุกธนาคารเพิ่ม +5%',
  },
  {
    id: 'trader',
    name: 'เซียนหุ้น / เทรดเดอร์',
    shortName: 'เซียนหุ้น',
    emoji: '📈',
    color: '#16A34A',
    abilitySummary: 'ซื้อหุ้นลดราคา 10% • ตกที่ดินตัวเองรับปันผลพิเศษ +2,000฿',
  },
  {
    id: 'tuktuk_driver',
    name: 'คนขับตุ๊กตุ๊กซิ่ง',
    shortName: 'ตุ๊กตุ๊กซิ่ง',
    emoji: '🚕',
    color: '#EAB308',
    abilitySummary: 'ตกเยาวราช / กรุงเทพฯ / สถานีขนส่งของเพื่อน ลดค่าเช่า 40%',
  },
  {
    id: 'fortuneteller',
    name: 'หมอดูแม่นๆ',
    shortName: 'หมอดู',
    emoji: '🔮',
    color: '#7C3AED',
    abilitySummary: 'ตกที่ดินเพื่อนลดค่าเช่า 20% • เปิดเซียมซี/สมบัติรับเพิ่ม +2,000฿',
  },
  {
    id: 'architect',
    name: 'สถาปนิกนักออกแบบ',
    shortName: 'สถาปนิก',
    emoji: '🎨',
    color: '#F97316',
    abilitySummary: 'ลดค่าสร้างบ้าน 20% • เพื่อนตกบ้านเราจ่ายค่าผ่านทางเพิ่ม +15%',
  },
  {
    id: 'rider',
    name: 'ไรเดอร์ส่งอาหาร',
    shortName: 'ไรเดอร์',
    emoji: '🚚',
    color: '#22C55E',
    abilitySummary: 'ตกที่ดินเพื่อนทุกแปลง: แวะส่งของได้ทิปคืน +2,000฿ ทุกครั้ง',
  },
  {
    id: 'farmer',
    name: 'เกษตรกรยุคใหม่',
    shortName: 'เกษตรกร',
    emoji: '🌾',
    color: '#84CC16',
    abilitySummary: 'ตกที่ดินตัวเองที่ยังไม่มีบ้าน: เก็บผลผลิตขายได้ +3,000฿',
  },
  {
    id: 'socialite',
    name: 'ลูกคุณหนูไฮโซ',
    shortName: 'ลูกคุณหนู',
    emoji: '👑',
    color: '#E11D48',
    abilitySummary: 'เริ่มเกมรับเงินขวัญถุง +25,000฿ • ตกช่องภาษีจ่ายครึ่งเดียว',
  },
];

export function getCareerById(id?: string): Career | undefined {
  if (!id) return undefined;
  return CAREERS.find((c) => c.id === id);
}
