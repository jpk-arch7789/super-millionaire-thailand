import React, { useEffect, useState } from 'react';
import { AlertTriangle, Sparkles, X } from 'lucide-react';

const WELCOME_SEEN_KEY = 'smt_welcome_guide_seen_v5';

export const WelcomeGuideModal: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [dontShowAgain, setDontShowAgain] = useState(false);

  useEffect(() => {
    try {
      const seen = window.localStorage.getItem(WELCOME_SEEN_KEY);
      if (!seen) setOpen(true);
    } catch {
      setOpen(true);
    }
  }, []);

  const handleClose = () => {
    if (dontShowAgain) {
      try {
        window.localStorage.setItem(WELCOME_SEEN_KEY, '1');
      } catch {
        // ignore
      }
    }
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3.5"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md bg-[#FFFDF7] text-slate-900 rounded-3xl shadow-2xl border-4 border-amber-400 overflow-hidden max-h-[88dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#1D3557] via-[#2563EB] to-[#0EA5E9] px-4 py-3.5 text-white flex items-center justify-between shrink-0">
          <div>
            <div className="text-[11px] font-bold text-amber-300 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> ยินดีต้อนรับสู่ซุปเปอร์เศรษฐี!
            </div>
            <h3 className="font-black text-lg leading-tight">วิธีเล่นคร่าวๆ &amp; ข้อควรระวัง</h3>
          </div>
          <button onClick={handleClose} className="p-1.5 rounded-full bg-white/20 hover:bg-white/30">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 overflow-y-auto overscroll-contain space-y-3 text-xs leading-relaxed">
          {/* Quick How to Play */}
          <div className="bg-sky-50 border-2 border-sky-200 rounded-2xl p-3 space-y-1.5">
            <div className="font-black text-sky-900 text-sm">🎲 วิธีเล่นง่ายๆ ใน 4 ขั้นตอน</div>
            <ul className="space-y-1 text-slate-700 font-medium">
              <li>1. <b>🗺️ เลือก 1 ใน 20 แมพ (48 ช่อง)</b> แล้วหมุนวงล้อรับ <b>1 ใน 30 อาชีพ</b> ไม่ซ้ำเดิม!</li>
              <li>2. <b>👜 กดปุ่มกระเป๋าตังมุมล่างซ้าย</b> เพื่อดูเงิน, เครดิตบูโร, โฉนด, 30 ธนาคาร, 30 หุ้น, 30 ธุรกิจ และสมบัติ</li>
              <li>3. <b>🃏 มินิเกมไพ่แคง 52 ใบ</b> เมื่อตก 4 มุมกระดาน ชนะเก็บเงินเพื่อนคนละ 10K!</li>
              <li>4. <b>🏁 ครบ 150 ตาเปิดโหวตจบเกม</b> นับทรัพย์สินรวมใครมากสุดชนะ หรือโหวตต่ออีก 5 รอบ!</li>
            </ul>
          </div>

          {/* Important Warnings */}
          <div className="bg-rose-50 border-2 border-rose-200 rounded-2xl p-3 space-y-1.5">
            <div className="font-black text-rose-800 text-sm flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-rose-600" /> ข้อควรระวังห้ามพลาด!
            </div>
            <ul className="space-y-1 text-slate-700 font-medium">
              <li>• <b>📊 เครดิตบูโร &amp; ทวงหนี้ 4 สไตล์:</b> เบี้ยวหนี้คะแนนร่วงติดแบล็กลิสต์! ฟินเทคดูดเงินฝากธนาคารอื่น, นอกระบบส่ง <b>ชายชุดดำยึดโฉนด/จับเข้าคุก!</b></li>
              <li>• <b>💎 ธนาคารดอกโหด (30%–60%):</b> ได้ดอกแรงมาก แต่มีโอกาส <b>ล้มละลายเงินฝากหายหมด!</b></li>
              <li>• <b>🗳️ เลือกตั้ง 20 พรรค (รอบ 3 และทุก 4 รอบ):</b> รับเงินฝั่งแพ้มีโอกาส 50% โดนรวบเข้าคุก + เสียเครดิตบูโร!</li>
              <li>• <b>💀 หากเงินติดลบ:</b> รีบขายหุ้น ถอนเงิน กู้ธนาคาร หรือกด <b>เสี่ยงดวงล้างหนี้ 50/50</b> ก่อนล้มละลาย!</li>
            </ul>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-500 font-semibold px-1 cursor-pointer">
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
              className="accent-sky-600 w-4 h-4"
            />
            <span>ไม่ต้องแสดงหน้านี้อีก (เปิดอ่านใหม่ได้จากปุ่ม 📖 กติกา)</span>
          </label>
        </div>

        <div className="p-3 bg-white border-t border-slate-100 shrink-0">
          <button
            onClick={handleClose}
            className="w-full py-3 rounded-full bg-gradient-to-b from-[#FFE066] via-[#FACC15] to-[#F59E0B] text-slate-950 font-black text-sm shadow-[0_4px_0_#B45309] border-2 border-white active:translate-y-0.5 transition"
          >
            เข้าใจแล้ว ลุยเลย! 🎲
          </button>
        </div>
      </div>
    </div>
  );
};
