import React, { useState } from 'react';
import { BookOpen, X } from 'lucide-react';
import { REGIONAL_TREASURES } from '../data/treasuresData';

type RuleTab = 'basics' | 'deeds' | 'bank' | 'treasures';

const TABS: { id: RuleTab; label: string; emoji: string }[] = [
  { id: 'basics', label: 'วิธีเล่น', emoji: '🎲' },
  { id: 'deeds', label: 'โฉนด', emoji: '📜' },
  { id: 'bank', label: 'กู้เงิน', emoji: '🏦' },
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
        className="w-full max-w-md bg-[#FFFDF7] text-slate-900 rounded-3xl shadow-2xl border-4 border-amber-300 overflow-hidden max-h-[84dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cute Header */}
        <div className="bg-gradient-to-r from-[#1D3557] via-[#254B73] to-[#2A9D8F] px-4 py-3.5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shadow">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-base leading-tight">คู่มือกติกาซุปเปอร์เศรษฐี</h3>
              <p className="text-[11px] text-amber-200">อ่านไว เข้าใจง่าย เล่นสนุกกับเพื่อน!</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cute 4-Tab Bar */}
        <div className="grid grid-cols-4 gap-1.5 p-2.5 bg-amber-50/80 border-b border-amber-200 shrink-0">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`py-2 px-1 rounded-2xl text-xs font-bold flex flex-col items-center gap-0.5 transition ${
                tab === t.id
                  ? 'bg-amber-400 text-slate-950 shadow-sm scale-[1.02]'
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
                <div className="font-extrabold text-amber-900">🏁 จุดเริ่มต้น (START)</div>
                <p className="text-slate-700">
                  เริ่มเกมรับทุนคนละ <b>150,000฿</b> (หรือ 200,000฿) ทุกครั้งที่เดินผ่าน START รับเงินเดือน <b>+20,000฿</b> และถ้าเดินลงช่อง START พอดีรับโบนัส 2 เท่า <b>+40,000฿</b>!
                </p>
              </div>

              <div className="bg-sky-50 border border-sky-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-sky-900">🎲 การทอยลูกเต๋า &amp; ออกเบิ้ล</div>
                <p className="text-slate-700">
                  กดค้างที่ปุ่มทอยเพื่อชาร์จแรงแล้วปล่อย (หรือเขย่ามือถือ) ถ้าทอยออก <b>แต้มเบิ้ล</b> จะได้สิทธิ์ทอยเพิ่มอีก 1 ตา แต่ถ้าเบิ้ล <b>3 ครั้งติดกัน</b> จะโดนจับเข้าคุกทันที!
                </p>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-amber-900">💰 ฝากธนาคารกินดอก • เทรดหุ้น • ทำธุรกิจ</div>
                <p className="text-slate-700">
                  กดปุ่ม <b>ลงทุน</b> ด้านล่างเพื่อเลือก:
                  <br />• <b>ฝากเงิน 4 ธนาคาร:</b> ดอกเบี้ยตั้งแต่ 5% (ปลอดภัย) ไปจนถึง <b>45%/รอบ</b> (แต่ธนาคารดอกโหดมีโอกาสล้มละลายเงินหาย!)
                  <br />• <b>เทรดหุ้น &amp; คริปโต 5 ตัว:</b> ราคาขึ้นลงทุกรอบ ซื้อถูกขายแพงทำกำไร
                  <br />• <b>เปิดธุรกิจส่วนตัว:</b> รับรายได้ทุกครั้งที่ผ่าน START
                </p>
              </div>

              <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-indigo-900">🚔 การติดคุก &amp; ออกจากคุก</div>
                <p className="text-slate-700">
                  ออกจากคุกได้ 3 วิธี: <b>จ่ายค่าประกัน 5,000฿</b>, ใช้ <b>บัตร VIP</b> (จากการ์ด), หรือลุ้น <b>ทอยเบิ้ล</b> ภายใน 3 รอบ
                </p>
              </div>

              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-emerald-900">🧭 ทริคดูมุมกล้อง 3D</div>
                <p className="text-slate-700">
                  แตะที่ <b>ชื่อเพื่อนด้านบน</b> เพื่อซูมกล้องไปหาเพื่อนทันที, แตะที่ <b>ช่องจังหวัด</b> เพื่อดูโฉนด, และกดปุ่ม <b>ย่อเมนู</b> เพื่อดูกระดานแบบเต็มจอได้
                </p>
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
                <div className="font-extrabold text-amber-900">🚄 สถานีขนส่ง 4 แห่ง</div>
                <p className="text-slate-700">
                  ยิ่งครอบครองหลายแห่ง ค่าผ่านทางยิ่งแรง:
                  <br />• 1 แห่ง = <b>2,500฿</b> | 2 แห่ง = <b>5,000฿</b>
                  <br />• 3 แห่ง = <b>10,000฿</b> | ครบ 4 แห่ง = <b>20,000฿</b>
                </p>
              </div>

              <div className="bg-sky-50 border border-sky-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-sky-900">⚡ สถานีชาร์จ EV &amp; เน็ต 5G</div>
                <p className="text-slate-700">
                  คิดค่าผ่านทางจากแต้มลูกเต๋าที่เพื่อนทอยได้: มี 1 แห่ง = <b>แต้ม × 400฿</b>, มีครบ 2 แห่ง = <b>แต้ม × 1,000฿</b>
                </p>
              </div>

              <div className="bg-pink-50 border border-pink-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-pink-900">🤝 แลกเปลี่ยนโฉนด &amp; ยืมเงินเพื่อน</div>
                <p className="text-slate-700">
                  กดปุ่ม <b>แลกโฉนด</b> ด้านล่างเพื่อยื่นข้อเสนอแลกที่ดินหรือขอหยิบยืมเงินกับเพื่อนในห้องได้ตลอดเกม
                </p>
              </div>
            </>
          )}

          {tab === 'bank' && (
            <>
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-amber-900">💰 ฝากธนาคารกินดอก • เทรดหุ้น • ทำธุรกิจ</div>
                <p className="text-slate-700">
                  กดปุ่ม <b>ลงทุน</b> ด้านล่างเพื่อเลือก:
                  <br />• <b>ฝากเงิน 4 ธนาคาร:</b> ดอกเบี้ยตั้งแต่ 5% (ปลอดภัย) ไปจนถึง <b>45%/รอบ</b> (แต่ธนาคารดอกโหดมีโอกาสล้มละลายเงินหาย!)
                  <br />• <b>เทรดหุ้น &amp; คริปโต 5 ตัว:</b> ราคาขึ้นลงทุกรอบ ซื้อถูกขายแพงทำกำไร
                  <br />• <b>เปิดธุรกิจส่วนตัว:</b> รับรายได้ทุกครั้งที่ผ่าน START
                </p>
              </div>

              <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-indigo-900">🏦 กู้เงินธนาคารฉุกเฉิน</div>
                <p className="text-slate-700">
                  เงินสดไม่พอจ่ายค่าผ่านทางหรืออยากซื้อที่ดินเพิ่ม? เปิดเมนู <b>ธนาคาร</b> กู้ได้สูงสุด <b>50% ของทรัพย์สินรวม</b> (ขั้นต่ำ 50,000฿)
                  <br />• หักดอกเบี้ย <b>10% ของยอดหนี้</b> ทุกครั้งที่ผ่านจุด START (กดโปะหนี้ปิดเมื่อไหร่ก็ได้!)
                </p>
              </div>

              <div className="bg-slate-100 border border-slate-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-slate-800">🏷️ จำนอง &amp; ไถ่ถอนโฉนด</div>
                <p className="text-slate-700">
                  โฉนดที่ยังไม่มีบ้านสามารถจำนองรับเงินสด <b>50% ของราคาที่ดิน</b> (เก็บค่าผ่านทางไม่ได้จนกว่าจะไถ่ถอนคืนพร้อมดอกเบี้ย 10%)
                </p>
              </div>

              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-emerald-900">🅿️ กองกลางลานจอดรถฟรี</div>
                <p className="text-slate-700">
                  เงินภาษีเงินได้, ภาษีฟุ่มเฟือย และค่าปรับจากการ์ดทั้งหมดจะสะสมไว้ที่ <b>กองกลาง</b> ใครเดินมาตกลานจอดรถฟรี รับเงินก้อนโตไปเลย!
                </p>
              </div>

              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-rose-900">💀 เงื่อนไขล้มละลาย &amp; ชนะเกม</div>
                <p className="text-slate-700">
                  หากเงินสดติดลบจนกู้เพิ่มหรือจำนองไม่ไหวต้องประกาศล้มละลาย โฉนดทั้งหมดจะคืนธนาคาร <b>ผู้รอดชีวิตคนสุดท้ายคือซุปเปอร์เศรษฐี!</b>
                </p>
              </div>
            </>
          )}

          {tab === 'treasures' && (
            <>
              <div className="bg-gradient-to-r from-amber-50 to-rose-50 border border-amber-200 rounded-2xl p-3 space-y-1">
                <div className="font-extrabold text-rose-800">🎉 เทศกาลท่องเที่ยวทั่วไทย (ทุก 5 รอบ)</div>
                <p className="text-slate-700">
                  ระบบจะสุ่มจัดเทศกาล เช่น <b>สงกรานต์ (ค่าผ่านทาง ×1.5)</b>, <b>หน้าหนาวขึ้นดอย (+30%)</b>, <b>ไฮซีซั่นทะเล (+30%)</b> หรือ <b>มหกรรมลดค่าสร้างบ้าน 20%</b>!
                </p>
              </div>

              <div className="font-extrabold text-amber-900 pt-1">✨ สมบัติประจำ 8 ภูมิภาค (ปลดล็อกเมื่อครบสี)</div>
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

        {/* Footer Close Button */}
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
