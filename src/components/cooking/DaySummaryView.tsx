import React from 'react';
import { ArrowRight, Store, Trophy } from 'lucide-react';
import { RECIPES } from '../../data/cookingData';
import { DayResult } from '../../types/cooking';
import { DishPhoto } from './FoodIcons';

interface DaySummaryViewProps {
  result: DayResult;
  totalCoins: number;
  nextDay: number;
  onOpenShop: () => void;
  onNextDay: () => void;
}

export const DaySummaryView: React.FC<DaySummaryViewProps> = ({
  result,
  totalCoins,
  nextDay,
  onOpenShop,
  onNextDay,
}) => {
  const gradeStyle =
    result.grade === 'S'
      ? 'bg-[#FEF3C7] text-[#B45309] border-[#F59E0B]'
      : result.grade === 'A'
        ? 'bg-[#DCFCE7] text-[#15803D] border-[#22C55E]'
        : result.grade === 'B'
          ? 'bg-[#DBEAFE] text-[#1D4ED8] border-[#60A5FA]'
          : 'bg-[#FEE2E2] text-[#B91C1C] border-[#F87171]';

  return (
    <section className="mx-auto w-full max-w-3xl animate-ct-slide">
      <div className="rounded-3xl border border-[#E6D9C7] bg-white p-6 sm:p-9">
        {/* Top headline + grade */}
        <div className="flex flex-col items-start justify-between gap-4 border-b border-[#EFE6D8] pb-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium text-[#786152]">
              สรุปยอดขายประจำวันที่ {result.day}
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-[#2C1D14]">
              {result.dayGoalMet ? 'ยอดเยี่ยม! ปิดร้านทะลุเป้า' : 'จบวันแล้ว พัฒนาต่อได้!'}
            </h1>
            <p className="mt-1 text-sm text-[#786152]">
              เป้าหมายวันนี้: <span className="font-mono-num font-semibold text-[#2C1D14]">฿{result.targetCoins}</span>
              {' · '}เงินสะสมทั้งหมด: <span className="font-mono-num font-semibold text-[#B45309]">฿{totalCoins}</span>
            </p>
          </div>

          <div
            className={`flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl border-2 ${gradeStyle}`}
          >
            <span className="text-[11px] font-semibold">ระดับ</span>
            <span className="font-display text-3xl font-bold leading-none">{result.grade}</span>
          </div>
        </div>

        {/* 4 Summary Metrics */}
        <div className="grid grid-cols-2 gap-5 border-b border-[#EFE6D8] py-6 sm:grid-cols-4">
          <div>
            <p className="text-xs text-[#786152]">รายได้วันนี้</p>
            <p className="mt-1 font-mono-num text-2xl font-bold text-[#B45309]">
              ฿{result.earnedCoins}
            </p>
            <p className="text-[11px] text-[#8C7564]">รวมทิป ฿{result.totalTips}</p>
          </div>

          <div>
            <p className="text-xs text-[#786152]">เสิร์ฟสำเร็จ</p>
            <p className="mt-1 font-mono-num text-2xl font-bold text-[#15803D]">
              {result.servedCount}
            </p>
            <p className="text-[11px] text-[#8C7564]">หลุดออเดอร์ {result.missedCount}</p>
          </div>

          <div>
            <p className="text-xs text-[#786152]">ความพึงพอใจ</p>
            <p className="mt-1 font-mono-num text-2xl font-bold text-[#2C1D14]">
              {result.avgSatisfaction}%
            </p>
            <p className="text-[11px] text-[#8C7564]">เฉลี่ยทั้งวัน</p>
          </div>

          <div>
            <p className="text-xs text-[#786152]">เวลารอเฉลี่ย</p>
            <p className="mt-1 font-mono-num text-2xl font-bold text-[#2C1D14]">
              {result.avgWaitSeconds} วิ
            </p>
            <p className="text-[11px] text-[#8C7564]">ต่อออเดอร์</p>
          </div>
        </div>

        {/* Served Orders Table */}
        <div className="mt-6">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-[#D97706]" />
            <h2 className="font-display text-base font-bold text-[#2C1D14]">
              รายการที่เสิร์ฟสำเร็จวันนี้
            </h2>
          </div>

          {result.servedItems.length === 0 ? (
            <p className="mt-3 rounded-xl bg-[#FAF4EA] p-4 text-center text-sm text-[#786152]">
              ยังไม่มีออเดอร์ที่เสิร์ฟสำเร็จ ลองเริ่มวันใหม่อีกครั้งนะ!
            </p>
          ) : (
            <div className="mt-3 max-h-[240px] overflow-y-auto pr-1">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="sticky top-0 bg-white">
                  <tr className="border-b border-[#EFE6D8] text-xs font-medium text-[#786152]">
                    <th className="py-2 pr-3">เมนู</th>
                    <th className="py-2 pr-3">ลูกค้า</th>
                    <th className="py-2 pr-3 text-right">เวลารอ</th>
                    <th className="py-2 text-right">รับเงิน</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F6F0E6]">
                  {result.servedItems.map((item) => {
                    const recipe = RECIPES[item.recipeId];
                    return (
                      <tr key={item.id}>
                        <td className="py-2.5 pr-3">
                          <div className="flex items-center gap-2.5">
                            <div className="h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-[#E6D9C7]">
                              <DishPhoto src={recipe.imageUrl} alt={recipe.nameTh} />
                            </div>
                            <span className="font-medium text-[#2C1D14]">{recipe.nameTh}</span>
                          </div>
                        </td>
                        <td className="py-2.5 pr-3 text-[#5C4636]">คุณ{item.customerName}</td>
                        <td className="py-2.5 pr-3 text-right font-mono-num text-xs text-[#786152]">
                          {item.waitSeconds} วิ
                        </td>
                        <td className="py-2.5 text-right font-mono-num font-semibold text-[#15803D]">
                          ฿{item.basePrice + item.tip}
                          {item.tip > 0 && (
                            <span className="ml-1 text-[11px] font-medium text-[#B45309]">
                              (+{item.tip})
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onOpenShop}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-[#16A34A] bg-[#F0FDF4] px-5 text-sm font-bold text-[#15803D] transition-colors hover:bg-[#DCFCE7] cursor-pointer"
          >
            <Store className="h-4 w-4" />
            ปลดล็อกเมนู & ขยายร้าน
          </button>
          <button
            type="button"
            onClick={onNextDay}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-6 text-sm font-bold text-white transition-colors hover:bg-[#C2410C] cursor-pointer"
          >
            เปิดร้านวันที่ {nextDay}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
