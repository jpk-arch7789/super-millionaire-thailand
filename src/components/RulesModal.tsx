import React, { useState } from 'react';
import { BookOpen, X } from 'lucide-react';
import { CAREERS } from '../data/careersData';
import { REGIONAL_TREASURES } from '../data/treasuresData';

type RuleTab = 'basics' | 'careers' | 'deeds' | 'bank' | 'treasures';

const TABS: { id: RuleTab; label: string; emoji: string }[] = [
  { id: 'basics', label: 'วิธีเล่น', emoji: '🎲' },
  { id: 'careers', label: '30 อาชีพ', emoji: '🎡' },
  { id: 'deeds', label: 'โฉนด', emoji: '📜' },
  { id: 'bank', label: 'ลงทุน', emoji: '🏦' },
  { id: 'treasures', label: 'สมบัติ', emoji: '✨' },
];

export const RulesModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const [tab, setTab] = useState<RuleTab>('basics');

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FFFDF7] text-slate-900 rounded-3xl shadow-2xl border-4 border-amber-300 overflow-hidden max-h-[85dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#1D3557] via-[#254B73] to-[#2A9D8F] px-4 py-3.5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shadow">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-base leading-tight">คู่มือการเล่นซุปเปอร์เศรษฐี</h3>
              <p className="text-[11px] text-amber-200">ครบทุกฟีเจอร์ อาชีพ การลงทุน และโหมด AUTO</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 5 Cute Tabs */}
        <div className="grid grid-cols-5 gap-1 p-2 bg-amber-50/80 border-b border-amber-200 shrink-0">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`py-1.5 px-0.5 rounded-2xl text-[10.5px] font-bold flex flex-col items-center gap-0.5 transition ${
                tab === t.id
                  ? 'bg-amber-400 text-slate-950 shadow-sm scale-[1.03]'
                  : 'bg-white text-slate-600 border border-amber-100'
              }`}
            >
              <span className="text-base leading-none">{t.emoji}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* Scrollable Content */}
        <div className="p-4 overflow-y-auto overscroll-contain space-y-2.5 text-xs leading-relaxed">
          {tab === 'basics' && (
            <>
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-amber-900">🏁 จุดเริ่มต้น (START) &amp; เปลี่ยนตาอัตโนมัติ</div>
                <p className="text-slate-700">
                  เริ่มเกมหมุนวงล้อรับอาชีพและทุน <b>150,000฿</b> ผ่าน START รับ <b>+20,000฿</b> (ลงพอดีรับ <b>40,000฿</b>) ทำรายการเสร็จระบบจะสลับตาให้อัตโนมัติ พร้อม <b>สั่นมือถือแจ้งเตือน</b> เมื่อถึงตาคุณ!
                </p>
              </div>

              <div className="bg-sky-50 border border-sky-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-sky-900">🎲 ทอยลูกเต๋า &amp; ออกเบิ้ล</div>
                <p className="text-slate-700">
                  แตะหรือเขย่ามือถือเพื่อทอยลูกเต๋า ถ้าออก <b>แต้มเบิ้ล</b> ได้ทอยต่อทันที! (เบิ้ล 3 ครั้งติด เข้าคุกทันที 🚨)
                </p>
              </div>

              <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-indigo-900">👤 โปรไฟล์ส่วนตัว &amp; โหมดเล่นอัตโนมัติ (🤖 AUTO)</div>
                <p className="text-slate-700">
                  • <b>แตะการ์ดโปรไฟล์ด้านบน:</b> ดูคุณสมบัติอาชีพ, เงินฝากธนาคาร, หุ้น, ธุรกิจ และกำไร/ขาดทุนครบจบในที่เดียว
                  <br />• <b>ปุ่ม 🤖 AUTO (มุมขวาบน):</b> เปิดให้บอทช่วยเล่นแทนชั่วคราวได้ตลอดเวลา (กดปิดกลับมาเล่นเองได้ทันที)
                  <br />• <b>กันเน็ตหลุด:</b> หากรีเฟรชหรือปิดหน้าจอแล้วเข้าใหม่ ระบบจะพากลับเข้าตัวละครเดิมอัตโนมัติ!
                </p>
              </div>

              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-emerald-900">🃏 มินิเกมไพ่แคง 1 สำรับ (52 ใบ) เมื่อตก 4 มุม!</div>
                <p className="text-slate-700">
                  เดินตกมุมกระดาน บังคับเปิดวงไพ่แคงทุกคน (แจกคนละ 5 ใบ, <code>A=1</code>, <code>J/Q/K=10</code>):
                  <br />• <b>จั่วแล้วทิ้ง</b> (ทิ้งเลขซ้ำหลายใบพร้อมกันได้) หรือกด <b>ตาม!</b> ถ้ามีเลขเดียวกับกองทิ้ง
                  <br />• มั่นใจว่าแต้มน้อยสุดกด <b>🔥 แคง!</b> — ชนะเก็บเงินเพื่อน <b>คนละ 10K!</b> (ถ้าแคงแตกโดนจ่าย 2 เท่า = 20K!)
                </p>
              </div>

              <div className="bg-sky-50 border border-sky-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-sky-900">🗺️ 20 แมพสุดมันส์ (กระดานใหญ่ 48 ช่อง) &amp; 👜 กระเป๋าตัง</div>
                <p className="text-slate-700">
                  • เลือกเล่นได้ <b>20 แมพ</b> (จังหวัดไทย, อำเภอ/ตลาดนัด และต่างประเทศทั่วโลก) บนกระดาน <b>48 ช่อง</b>
                  <br />• หน้าจอโล่งเหลือแค่ปุ่ม <b>🎲 ทอยลูกเต๋า</b> ส่วนเงิน บูโร โฉนด 30 ธนาคาร 30 หุ้น 30 ธุรกิจ และสมบัติรวมอยู่ในปุ่ม <b>👜 กระเป๋าตัง</b> มุมล่างซ้าย!
                </p>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-amber-900">🏁 โหวตจบเกมตาที่ 150 หรือโหมด ♾️ ไม่จำกัดรอบ!</div>
                <p className="text-slate-700">
                  หากเล่นครบ <b>150 ตา</b> ทุกคนจะได้โหวตว่าจะ <b>🏆 จบเกมเลย (นับทรัพย์สินรวมใครมากสุดชนะ!)</b> หรือ <b>🎲 เล่นต่ออีก 5 รอบ</b> (สามารถติ๊กเลือก <b>♾️ เล่นแบบไม่จำกัดรอบ</b> ได้ในหน้า Lobby!)
                </p>
              </div>

              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-rose-900">🗳️ อีเวนต์เลือกตั้ง 20 พรรค (รอบ 3 และทุก 4 รอบ)</div>
                <p className="text-slate-700">
                  สุ่มคัด <b>6 พรรคผู้สมัครจาก 20 พรรค</b> มาแข่งกัน! ทุกคนมี <b>10 โหวต</b> พร้อมเลือกว่าจะ <b>รับเงินซื้อเสียง</b> หรือไม่!
                  <br />• <b>รับเงินฝั่งชนะ:</b> รอด 100% เก็บเงินฟรี + ได้นโยบายพิเศษ 2 รอบ!
                  <br />• <b>รับเงินฝั่งแพ้:</b> สุ่มจับ 50% โดนรวบเข้าคุก + ปรับ 5K + <b>-50 เครดิตบูโร!</b>
                  <br />• <b>ไม่รับเงิน (สายสะอาด):</b> ปลอดภัย 100% + โหวตถูกฝั่งชนะรับ +5K!
                </p>
              </div>

              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-rose-900">🏮 เซียมซี &amp; 🎁 หีบสมบัติ (58 ใบ ไม่ซ้ำ!)</div>
                <p className="text-slate-700">
                  • การ์ดใหม่จุใจ <b>58 ใบ</b> (เซียมซี 29 ใบ + หีบสมบัติ 29 ใบ) ใช้ระบบ <b>สุ่มสำรับไม่ซ้ำ</b> จนกว่าจะเปิดครบทุกใบ!
                </p>
              </div>
            </>
          )}

          {tab === 'careers' && (
            <>
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-2.5 text-[11px] font-semibold text-amber-900">
                🎡 ก่อนเริ่มตาแรก ทุกคนจะได้หมุนวงล้อสุ่มรับ 1 ใน 30 อาชีพ (ระบบจำอาชีพที่เคยเล่นเพื่อสุ่มอาชีพใหม่ๆ ให้เสมอ!)
              </div>
              <div className="space-y-1.5">
                {CAREERS.map((c) => (
                  <div key={c.id} className="flex items-start gap-2.5 bg-white border border-slate-200 rounded-xl p-2">
                    <span
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-lg shrink-0 text-white"
                      style={{ backgroundColor: c.color }}
                    >
                      {c.emoji}
                    </span>
                    <div className="min-w-0">
                      <div className="font-extrabold text-[11px] text-slate-900">{c.name}</div>
                      <div className="text-[10.5px] text-slate-600 leading-snug">{c.abilitySummary}</div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'deeds' && (
            <>
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-emerald-900">🏠 กติกาสร้างบ้าน &amp; โรงแรม</div>
                <p className="text-slate-700">
                  • <b>ตกครั้งแรก (ที่ดินว่าง):</b> ซื้อได้เฉพาะ <b>โฉนดที่ดินเปล่า</b>
                  <br />• <b>เดินวนกลับมาหยุดที่ที่ดินตัวเอง:</b> หน้าต่างสร้างบ้านจะเด้งขึ้นทันที! สร้างเพิ่มได้ <b>ครั้งละ 1 ระดับ</b> (1 → 2 → 3 → 4 บ้าน 🏠 แล้วอัปเป็น <b>โรงแรม 🏨</b>)
                </p>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-amber-900">🚄 สถานีขนส่ง &amp; ⚡ EV / 5G</div>
                <p className="text-slate-700">
                  • <b>สถานีขนส่ง 4 แห่ง:</b> 1 แห่ง = 2,500฿ → 2 แห่ง = 5,000฿ → 3 แห่ง = 10,000฿ → 4 แห่ง = 20,000฿
                  <br />• <b>EV / เน็ต 5G:</b> 1 แห่ง = แต้มลูกเต๋า × 400฿, ครบ 2 แห่ง = แต้ม × 1,000฿
                </p>
              </div>

              <div className="bg-pink-50 border border-pink-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-pink-900">🤝 แลกเปลี่ยน &amp; 📒 สมุดบัญชี</div>
                <p className="text-slate-700">
                  กดปุ่ม <b>แลก</b> เพื่อยื่นข้อเสนอแลกโฉนด/ยืมเงินเพื่อน และกด <b>บัญชี</b> เพื่อดูประวัติรายรับ-รายจ่ายย้อนหลังทั้งหมดของคุณ
                </p>
              </div>
            </>
          )}

          {tab === 'bank' && (
            <>
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-amber-900">💰 ฝาก/ถอนระบุจำนวนเองได้ 30 ธนาคาร (ดอกเบี้ยทบต้นเมื่อผ่าน START!)</div>
                <p className="text-slate-700">
                  เลือกฝากจาก <b>30 ธนาคาร</b> (4 ระดับ: ปลอดภัย, พาณิชย์, ฟินเทค, นอกระบบ) พิมพ์จำนวนฝาก/ถอนเองได้อิสระ — <b>เมื่อเดินครบรอบถึงจุด START ดอกเบี้ยจะทบต้นเข้าบัญชีธนาคารนั้นๆ โดยตรง!</b>
                </p>
              </div>

              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-emerald-900">📈 ปันผล 30 หุ้น/กองทุน &amp; 🏪 กำไร 30 ธุรกิจ เข้ากระเป๋าเมื่อผ่าน START!</div>
                <p className="text-slate-700">
                  • <b>30 หุ้น/กองทุน/คริปโต:</b> รับปันผลเข้ากระเป๋าเงินสดโดยตรงเมื่อเดินครบ 1 รอบถึง START (กองทุน 5%, หุ้น 3%, คริปโต 1.5%) + เทรดเก็งกำไรจากกราฟสด!
                  <br />• <b>30 ธุรกิจส่วนตัว:</b> รับกำไรเข้ากระเป๋าเงินสดโดยตรงเมื่อเดินครบรอบถึงจุด START!
                </p>
              </div>

              <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-indigo-900">📊 เครดิตบูโร (300–900) &amp; กู้เงินรายธนาคารทวงหนี้ 4 สไตล์!</div>
                <p className="text-slate-700">
                  • <b>เครดิตบูโร:</b> เริ่ม 700 แต้ม (เกรด A) — ปิดหนี้ตรงเวลา <b>+40</b>, เบี้ยวหนี้ <b>-120 ถึง -180</b>! ถ้าต่ำกว่า 450 <b>ติดแบล็กลิสต์</b> ธนาคารรัฐ/พาณิชย์ไม่ให้กู้ (ล้างประวัติได้ 15K เมื่อปิดหนี้หมด)
                  <br />• <b>ทวงหนี้ 4 สไตล์:</b> รัฐ (ทวงสุภาพ 7 รอบ), พาณิชย์ (โทรจิกปรับ +20% &amp; อายัดปันผล), ฟินเทค (ประจานทั้งห้อง &amp; ดูดเงินฝากธนาคารอื่น!), นอกระบบ (ส่งชายชุดดำยึดโฉนดหรือจับเข้าคุก!)
                </p>
              </div>
              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-rose-900">💀 วิกฤตหนี้ &amp; เสี่ยงดวงล้างหนี้ 50/50</div>
                <p className="text-slate-700">
                  หากเงินสดติดลบ สามารถ <b>กู้ธนาคาร / ขายหุ้น / จำนองโฉนด</b> หรือกด <b>🎲 เสี่ยงดวงปาฏิหาริย์เจ้าสัวล้างหนี้ (50/50 ใช้ได้ 1 ครั้ง/เกม)</b> — ดวงเฮงได้ล้างหนี้ +20,000฿, ดวงแตกขึ้นข่าวหน้าหนึ่งล้มละลายและปล่อยโฉนดคืนตลาด!
                </p>
              </div>
            </>
          )}

          {tab === 'treasures' && (
            <>
              <div className="bg-gradient-to-r from-amber-50 to-rose-50 border border-amber-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-rose-800">🎉 เทศกาลท่องเที่ยวทั่วไทย (ทุก 5 รอบ)</div>
                <p className="text-slate-700">
                  สุ่มเทศกาล เช่น <b>สงกรานต์ (ค่าผ่านทาง ×1.5)</b>, <b>ขึ้นดอย (+30%)</b>, <b>ทะเลใต้ (+30%)</b> หรือ <b>ลดค่าสร้างบ้าน 20%</b>!
                </p>
              </div>

              <div className="font-extrabold text-amber-900 pt-1">
                ✨ สมบัติ 8 ภูมิภาค (ปลดล็อกเมื่อถือ 2 จังหวัดในสีเดียวกัน / สร้างโรงแรม / สุ่มดรอป 35% จากหีบสมบัติ! ครบ 3 ชิ้นรับ +5,000฿ ทุกรอบ START)
              </div>
              <div className="space-y-1.5">
                {REGIONAL_TREASURES.map((tr) => (
                  <div
                    key={tr.group}
                    className="flex items-center gap-2.5 bg-white border border-slate-200 rounded-xl p-2"
                  >
                    <span
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-lg shrink-0"
                      style={{ backgroundColor: `${tr.colorHex}25` }}
                    >
                      {tr.emoji}
                    </span>
                    <div className="min-w-0">
                      <div className="font-bold text-[11px] text-slate-900">{tr.name}</div>
                      <div className="text-[10px] text-slate-600">{tr.bonusDescription}</div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-white border-t border-slate-100 shrink-0">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-2xl bg-slate-900 text-white font-extrabold text-xs active:scale-95 transition"
          >
            เข้าใจแล้ว กลับไปเล่นต่อ! 🎲
          </button>
        </div>
      </div>
    </div>
  );
};
