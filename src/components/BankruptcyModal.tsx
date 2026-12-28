import React from 'react';
import { AlertOctagon, Landmark, Newspaper, ScrollText, Skull, Sparkles } from 'lucide-react';
import { useGameStore } from '../store/gameStore';

export const BankruptcyModal: React.FC<{
  openCrisis: boolean;
  onCloseCrisis: () => void;
  onOpenFinance: () => void;
  onOpenDeeds: () => void;
}> = ({ openCrisis, onCloseCrisis, onOpenFinance, onOpenDeeds }) => {
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const bankruptAnnouncement = useGameStore((s) => s.bankruptAnnouncement);
  const attemptLastChanceBailout = useGameStore((s) => s.attemptLastChanceBailout);
  const declareBankruptcy = useGameStore((s) => s.declareBankruptcy);
  const dismissBankruptAnnouncement = useGameStore((s) => s.dismissBankruptAnnouncement);

  const player = players[currentPlayerIndex];

  return (
    <>
      {/* 1. Newspaper Headline Drama when ANYONE goes Bankrupt! */}
      {bankruptAnnouncement && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={dismissBankruptAnnouncement}
        >
          <div
            className="w-full max-w-sm bg-[#FAF3E0] text-slate-900 rounded-3xl p-5 shadow-2xl border-4 border-slate-900 text-center space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-y-2 border-slate-900 py-1 flex items-center justify-center gap-1.5 font-black text-xs tracking-widest uppercase text-rose-700">
              <Newspaper className="w-4 h-4" /> หนังสือพิมพ์เศรษฐกิจด่วน!
            </div>
            <div className="text-5xl animate-bounce">💀📉</div>
            <h3 className="text-xl font-black text-slate-950 leading-tight">
              “{bankruptAnnouncement.playerName}” ประกาศล้มละลาย!
            </h3>
            <p className="text-xs text-slate-700 font-semibold leading-relaxed">
              {bankruptAnnouncement.reason}
            </p>
            <div className="grid grid-cols-2 gap-2 bg-white/80 rounded-2xl p-2.5 border border-slate-300 text-xs">
              <div>
                <div className="text-[10px] text-slate-500">อยู่รอดได้นาน</div>
                <div className="font-black text-slate-900">{bankruptAnnouncement.roundsSurvived} รอบ</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500">โฉนดถูกยึดคืนตลาด</div>
                <div className="font-black text-rose-600">{bankruptAnnouncement.propsLost} แปลง</div>
              </div>
            </div>
            <button
              onClick={dismissBankruptAnnouncement}
              className="w-full py-2.5 rounded-2xl bg-slate-900 text-white font-black text-xs"
            >
              รับทราบ (โฉนดกลับเข้าตลาดให้เพื่อนแย่งซื้อแล้ว!)
            </button>
          </div>
        </div>
      )}

      {/* 2. Crisis Rescue & 50/50 Last-Chance Bailout Modal when Cash < 0 */}
      {openCrisis && player && player.cash < 0 && !player.bankrupt && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-3"
          onClick={onCloseCrisis}
        >
          <div
            className="w-full max-w-md bg-[#FFFDF7] text-slate-900 rounded-3xl shadow-2xl border-4 border-rose-500 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-r from-rose-600 to-red-700 px-4 py-3.5 text-white text-center">
              <div className="inline-flex items-center gap-1.5 text-xs font-black bg-black/25 px-3 py-0.5 rounded-full">
                <AlertOctagon className="w-3.5 h-3.5 text-amber-300" /> วิกฤตหนี้ท่วมหัว!
              </div>
              <h3 className="text-xl font-black mt-1">
                เงินสดติดลบ {player.cash.toLocaleString('th-TH')}฿
              </h3>
              <p className="text-[11px] text-rose-100">
                เลือกทางรอดของคุณเพื่อให้ยอดเงินกลับมาเป็นบวกก่อนโดนฟ้องล้มละลาย!
              </p>
            </div>

            <div className="p-4 space-y-2.5 text-xs">
              {/* Option 1: Raise Cash via Finance / Deeds */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    onCloseCrisis();
                    onOpenFinance();
                  }}
                  className="py-3 px-2 rounded-2xl bg-indigo-600 text-white font-black flex flex-col items-center gap-1 shadow active:scale-95"
                >
                  <Landmark className="w-5 h-5 text-amber-300" />
                  <span>กู้เงิน / ถอนเงิน / ขายหุ้น</span>
                </button>
                <button
                  onClick={() => {
                    onCloseCrisis();
                    onOpenDeeds();
                  }}
                  className="py-3 px-2 rounded-2xl bg-emerald-600 text-white font-black flex flex-col items-center gap-1 shadow active:scale-95"
                >
                  <ScrollText className="w-5 h-5 text-amber-200" />
                  <span>จำนองโฉนด / ขายบ้าน</span>
                </button>
              </div>

              {/* Option 2: 50/50 Last-Chance Miracle Bailout (Once per game!) */}
              <div className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-3 space-y-2">
                <div className="font-black text-amber-950 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  เสี่ยงดวง "ปาฏิหาริย์เจ้าสัวล้างหนี้" (ใช้ได้ 1 ครั้ง/เกม!)
                </div>
                <p className="text-[11px] text-amber-900">
                  • <b>โอกาส 50% ดวงมหาเฮง:</b> เจ้าสัวใจดีอุ้มหนี้ให้หมด + แถมเงินสด <b>+20,000฿</b>!
                  <br />• <b>โอกาส 50% ดวงแตก:</b> โดนยึดทรัพย์ล้มละลายทันที!
                </p>
                <button
                  onClick={() => {
                    onCloseCrisis();
                    attemptLastChanceBailout();
                  }}
                  disabled={Boolean(player.lastChanceUsed)}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 disabled:opacity-40 text-slate-950 font-black text-xs shadow active:scale-95"
                >
                  {player.lastChanceUsed ? 'ใช้สิทธิ์เสี่ยงดวงไปแล้ว' : '🎲 กดเสี่ยงชะตา 50/50 เลย!'}
                </button>
              </div>

              {/* Option 3: Official Bankruptcy */}
              <button
                onClick={() => {
                  onCloseCrisis();
                  declareBankruptcy();
                }}
                className="w-full py-2.5 rounded-2xl bg-slate-900 text-rose-300 font-black text-xs flex items-center justify-center gap-1.5 active:scale-95"
              >
                <Skull className="w-4 h-4" /> ยอมแพ้ ประกาศล้มละลาย (ปล่อยโฉนดคืนตลาด)
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
