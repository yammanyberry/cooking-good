import React from 'react';
import { BellRing, Clock } from 'lucide-react';
import { RECIPES } from '../../data/cookingData';
import { CustomerOrder, RecipeId } from '../../types/cooking';
import { CustomerAvatar, DishPhoto, IngredientIcon } from './FoodIcons';

interface CustomerQueueProps {
  orders: CustomerOrder[];
  maxSeats: number;
  selectedOrderId: string | null;
  platedRecipeId: RecipeId | null;
  onSelectOrder: (orderId: string) => void;
  onServeOrder: (orderId: string) => void;
}

export const CustomerQueue: React.FC<CustomerQueueProps> = ({
  orders,
  maxSeats,
  selectedOrderId,
  platedRecipeId,
  onSelectOrder,
  onServeOrder,
}) => {
  const seatSlots = Array.from({ length: maxSeats }, (_, seatIndex) =>
    orders.find((o) => o.seatIndex === seatIndex) ?? null
  );

  const gridCols =
    maxSeats >= 4
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      : maxSeats === 3
        ? 'grid-cols-1 sm:grid-cols-3'
        : 'grid-cols-1 sm:grid-cols-2';

  return (
    <section aria-label="Customer Orders">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <h2 className="font-display text-sm font-bold text-[#2C1D14]">
          ออเดอร์ลูกค้า ({orders.length}/{maxSeats} ที่นั่ง)
        </h2>
        <span className="text-xs text-[#786152]">
          คลิกที่ลูกค้าเพื่อดูวัตถุดิบของออเดอร์นั้น
        </span>
      </div>

      <div className={`grid gap-3 ${gridCols}`}>
        {seatSlots.map((order, seatIndex) => {
          if (!order) {
            return (
              <div
                key={`empty-${seatIndex}`}
                className="flex min-h-[156px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#DFD2C0] bg-[#FAF4EA]/60 px-4 py-6 text-center"
              >
                <p className="text-xs font-medium text-[#9A8575]">
                  ที่นั่ง #{seatIndex + 1} ว่าง
                </p>
                <p className="mt-0.5 text-[11px] text-[#B39F90]">
                  กำลังรอลูกค้าเดินเข้าร้าน...
                </p>
              </div>
            );
          }

          const recipe = RECIPES[order.recipeId];
          const ratio = Math.max(0, Math.min(1, order.remainingPatience / order.totalPatience));
          const waitedSeconds = Math.max(0, Math.round(order.totalPatience - order.remainingPatience));
          const mood: 'happy' | 'neutral' | 'hurry' =
            ratio > 0.5 ? 'happy' : ratio > 0.25 ? 'neutral' : 'hurry';
          const moodLabel =
            mood === 'happy' ? 'ใจเย็น' : mood === 'neutral' ? 'เริ่มหิว' : 'รีบหน่อย!';
          const barColor =
            mood === 'happy'
              ? 'bg-[#16A34A]'
              : mood === 'neutral'
                ? 'bg-[#D97706]'
                : 'bg-[#DC2626]';
          const isSelected = order.id === selectedOrderId;
          const canServeHere = platedRecipeId === order.recipeId;

          return (
            <div
              key={order.id}
              onClick={() => onSelectOrder(order.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectOrder(order.id);
                }
              }}
              className={`animate-ct-pop flex min-h-[156px] flex-col justify-between rounded-2xl border bg-white p-3.5 transition-all cursor-pointer ${
                canServeHere
                  ? 'border-[#16A34A] ring-2 ring-[#16A34A]/30 bg-[#F0FDF4]/60'
                  : isSelected
                    ? 'border-[#EA580C] ring-2 ring-[#EA580C]/20'
                    : 'border-[#E6D9C7] hover:border-[#D6BFA4]'
              }`}
            >
              {/* Customer header + patience text */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <CustomerAvatar persona={order.persona} mood={mood} className="h-11 w-11 shrink-0" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#2C1D14]">
                      คุณ{order.persona.nameTh}
                    </p>
                    <p className="flex items-center gap-1 text-[11px] font-medium text-[#786152]">
                      <Clock className="h-3 w-3 shrink-0" />
                      <span className="font-mono-num">รอ {waitedSeconds} วิ</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          mood === 'happy'
                            ? 'text-[#15803D]'
                            : mood === 'neutral'
                              ? 'text-[#B45309]'
                              : 'text-[#B91C1C] font-semibold'
                        }
                      >
                        {moodLabel}
                      </span>
                    </p>
                  </div>
                </div>
                <span className="font-mono-num text-xs font-bold text-[#B45309] shrink-0">
                  ฿{recipe.price}
                </span>
              </div>

              {/* Ordered dish preview */}
              <div className="mt-2.5 flex items-center gap-2.5">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#E6D9C7]">
                  <DishPhoto src={recipe.imageUrl} alt={recipe.nameTh} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-[#2C1D14]">
                    {recipe.nameTh}
                  </p>
                  <div className="mt-1 flex items-center gap-1">
                    {recipe.ingredients.map((ingId) => (
                      <div
                        key={ingId}
                        className="flex h-6 w-6 items-center justify-center rounded-md bg-[#FAF4EA]"
                      >
                        <IngredientIcon id={ingId} className="h-4.5 w-4.5" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Patience progress bar OR Serve CTA */}
              <div className="mt-3">
                {canServeHere ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onServeOrder(order.id);
                    }}
                    className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#16A34A] px-3 text-xs font-bold text-white transition-colors hover:bg-[#15803D] whitespace-nowrap cursor-pointer"
                  >
                    <BellRing className="h-3.5 w-3.5" />
                    เสิร์ฟเลย!
                  </button>
                ) : (
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFE6D8]" aria-label={`เหลือเวลารอ ${Math.ceil(order.remainingPatience)} วินาที`}>
                    <div
                      className={`h-full origin-left transition-transform duration-200 ${barColor}`}
                      style={{ transform: `scaleX(${ratio})` }}
                    />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
