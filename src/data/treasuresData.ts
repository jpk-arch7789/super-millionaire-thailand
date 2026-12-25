import { RegionalTreasure } from '../types/game';
import { GROUP_COLORS } from './boardData';

export const REGIONAL_TREASURES: RegionalTreasure[] = [
  {
    group: 'brown',
    name: 'พญานาคน้อยนำโชค',
    region: 'ลุ่มน้ำโขง & มรดกโลก',
    emoji: '🐉',
    colorHex: GROUP_COLORS.brown,
    bonusDescription: 'ผ่านจุด START รับเงินเพิ่มอีก +5,000฿',
  },
  {
    group: 'lightblue',
    name: 'ช้างศึกทองคำ',
    region: 'ภาคกลาง & ตะวันตก',
    emoji: '🐘',
    colorHex: GROUP_COLORS.lightblue,
    bonusDescription: 'ลดค่าสร้างบ้าน/โรงแรมในโซนนี้ 15%',
  },
  {
    group: 'pink',
    name: 'หอยสังข์ไข่มุกตะวันออก',
    region: 'ภาคตะวันออก',
    emoji: '🐚',
    colorHex: GROUP_COLORS.pink,
    bonusDescription: 'รับปันผลนักท่องเที่ยว +3,000฿ ทุก 2 เทิร์น',
  },
  {
    group: 'orange',
    name: 'แคนทองอีสาน',
    region: 'ภาคตะวันออกเฉียงเหนือ',
    emoji: '🎵',
    colorHex: GROUP_COLORS.orange,
    bonusDescription: 'ลดค่าผ่านทางที่ต้องจ่ายให้เพื่อน 10%',
  },
  {
    group: 'red',
    name: 'ร่มบ่อสร้างวิเศษ',
    region: 'ภาคเหนือ',
    emoji: '☂️',
    colorHex: GROUP_COLORS.red,
    bonusDescription: 'ลดดอกเบี้ยเงินกู้ธนาคารและไถ่ถอนจำนอง 50%',
  },
  {
    group: 'yellow',
    name: 'เรือสำเภาอ่าวไทย',
    region: 'ภาคใต้ฝั่งอ่าวไทย',
    emoji: '⛵',
    colorHex: GROUP_COLORS.yellow,
    bonusDescription: 'ตกสถานีขนส่งของเพื่อน จ่ายค่าผ่านทางครึ่งเดียว',
  },
  {
    group: 'green',
    name: 'ไข่มุกอันดามัน',
    region: 'ภาคใต้ฝั่งอันดามัน',
    emoji: '🦪',
    colorHex: GROUP_COLORS.green,
    bonusDescription: 'เพิ่มค่าผ่านทางที่ดินทุกแปลงของตัวเอง +10%',
  },
  {
    group: 'darkblue',
    name: 'มงกุฎซุปเปอร์เศรษฐี',
    region: 'เมืองหลวงพรีเมียม',
    emoji: '👑',
    colorHex: GROUP_COLORS.darkblue,
    bonusDescription: 'ลดภาษีเงินได้และภาษีฟุ่มเฟือย 50%',
  },
];
