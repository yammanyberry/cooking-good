import React from 'react';
import { BellRing, Check, Flame, Trash2, UtensilsCrossed } from 'lucide-react';
import { INGREDIENTS, RECIPES } from '../../data/cookingData';
import { IngredientId, RecipeId, StationPhase } from '../../types/cooking';
import { DishPhoto, IngredientIcon } from './FoodIcons';

interface KitchenWorkspaceProps {
  unlockedIngredients: IngredientId[];
  activeOrderRecipeId: RecipeId | null;
  selectedIngredients: IngredientId[];
  phase: StationPhase;
  cookProgress: number; // 0..1
  matchedRecipeId: RecipeId | null;
  hasMatchingOrder: boolean;
  shakeKey: number;
  statusMessage: string | null;
  onAddIngredient: (id: IngredientId) => void;
  onClearPan: () => void;
  onStartCook: () => void;
  onPlateDish: () => void;
  onQuickServe: () => void;
}

export const KitchenWorkspace: React.FC<KitchenWorkspaceProps> = ({
  unlockedIngredients,
  activeOrderRecipeId,
  selectedIngredients,
  phase,
  cookProgress,
  matchedRecipeId,
  hasMatchingOrder,
  shakeKey,
  statusMessage,
  onAddIngredient,
  onClearPan,
  onStartCook,
  onPlateDish,
  onQuickServe,
}) => {
  const activeRecipe = activeOrderRecipeId ? RECIPES[activeOrderRecipeId] : null;
  const matchedRecipe = matchedRecipeId ? RECIPES[matchedRecipeId] : null;
  const canStartCook = phase === 'PREP' && selectedIngredients.length > 0;

  return (
    <section className="grid gap-4 lg:grid-cols-12 lg:items-stretch">
      {/* Left: Step 1 Ingredient Pantry */}
      <div className="flex flex-col rounded-2xl border border-[#E6D9C7] bg-white p-4 sm:p-5 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1E8DA] pb-3">
          <div>
            <h2 className="font-display text-base font-bold text-[#2C1D14]">
              1. เลือกวัตถุดิบ (Pantry)
            </h2>
            {activeRecipe ? (
              <p className="mt-0.5 text-xs text-[#786152]">
                สูตร <strong className="text-[#2C1D14]">{activeRecipe.nameTh}</strong>:{' '}
                {activeRecipe.ingredients.map((i) => INGREDIENTS[i].nameTh).join(' · ')}
              </p>
            ) : (
              <p className="mt-0.5 text-xs text-[#786152]">
                คลิกเลือกวัตถุดิบสดเพื่อใส่ลงในกระทะ
              </p>
            )}
          </div>
          {activeRecipe && (
            <span className="font-mono-num text-xs font-semibold text-[#B45309]">
              {selectedIngredients.length}/{activeRecipe.ingredients.length} อย่าง
            </span>
          )}
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
          {unlockedIngredients.map((id) => {
            const ing = INGREDIENTS[id];
            const isPicked = selectedIngredients.includes(id);
            const isNeeded = activeRecipe ? activeRecipe.ingredients.includes(id) : false;
            const disabled = phase !== 'PREP';

            return (
              <button
                key={id}
                type="button"
                disabled={disabled}
                onClick={() => onAddIngredient(id)}
                className={`relative flex min-h-[78px] flex-col items-center justify-center gap-1 rounded-xl border p-2 text-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C] cursor-pointer disabled:cursor-not-allowed disabled:opacity-55 ${
                  isPicked
                    ? 'border-[#16A34A] bg-[#F0FDF4]'
                    : isNeeded
                      ? 'border-[#F59E0B] bg-[#FFFBEB] hover:bg-[#FEF3C7]'
                      : 'border-[#E6D9C7] bg-[#FFFDF9] hover:border-[#D6BFA4] hover:bg-[#FAF4EA]'
                }`}
              >
                {isPicked && (
                  <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#16A34A] text-white">
                    <Check className="h-2.5 w-2.5" strokeWidth={3} />
                  </span>
                )}
                <IngredientIcon id={id} className="h-9 w-9" />
                <span className="text-xs font-semibold leading-tight text-[#2C1D14]">
                  {ing.nameTh}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Step 2 & 3 Cooking Pan + Plating + Serve */}
      <div
        key={shakeKey}
        className={`flex flex-col justify-between rounded-2xl border border-[#E6D9C7] bg-white p-4 sm:p-5 lg:col-span-5 ${
          shakeKey > 0 ? 'animate-ct-shake' : ''
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-2 border-b border-[#F1E8DA] pb-3">
            <h2 className="font-display text-base font-bold text-[#2C1D14]">
              2. ปรุงอาหาร & จัดจาน
            </h2>
            {selectedIngredients.length > 0 && phase !== 'COOKING' && (
              <button
                type="button"
                onClick={onClearPan}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-[#786152] transition-colors hover:bg-[#FEE2E2] hover:text-[#B91C1C] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                ล้างกระทะ
              </button>
            )}
          </div>

          {/* Center Visual Stage */}
          <div className="mt-4 flex min-h-[196px] flex-col items-center justify-center rounded-2xl border border-[#EFE6D8] bg-[#FAF4EA] p-4 text-center">
            {phase === 'PREP' && (
              <>
                {selectedIngredients.length === 0 ? (
                  <div className="flex flex-col items-center gap-2 text-[#9A8575]">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white border border-[#E6D9C7]">
                      <UtensilsCrossed className="h-6 w-6 text-[#C2A88B]" />
                    </div>
                    <p className="text-sm font-medium text-[#5C4636]">กระทะพร้อมแล้ว!</p>
                    <p className="text-xs text-[#8C7564]">
                      เลือกวัตถุดิบจากฝั่งซ้ายให้ตรงกับเมนูที่ลูกค้าสั่ง
                    </p>
                  </div>
                ) : (
                  <div className="w-full">
                    <div className="flex flex-wrap items-center justify-center gap-2.5">
                      {selectedIngredients.map((ingId) => (
                        <div
                          key={ingId}
                          className="animate-ct-pop flex flex-col items-center rounded-xl border border-[#E6D9C7] bg-white px-3 py-2"
                        >
                          <IngredientIcon id={ingId} className="h-9 w-9" />
                          <span className="mt-0.5 text-[11px] font-medium text-[#2C1D14]">
                            {INGREDIENTS[ingId].nameTh}
                          </span>
                        </div>
                      ))}
                    </div>
                    {matchedRecipe && (
                      <p className="mt-3 text-xs font-semibold text-[#15803D]">
                        ครบสูตร “{matchedRecipe.nameTh}” แล้ว กดเริ่มปรุงได้เลย!
                      </p>
                    )}
                  </div>
                )}
              </>
            )}

            {phase === 'COOKING' && matchedRecipe && (
              <div className="flex w-full flex-col items-center gap-3">
                <div className="animate-ct-sizzle flex h-16 w-16 items-center justify-center rounded-full bg-[#FFEDD5] border border-[#FDBA74] text-[#EA580C]">
                  <Flame className="h-8 w-8" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#2C1D14]">
                    กำลัง{matchedRecipe.cookingVerbTh}...
                  </p>
                  <p className="font-mono-num text-xs text-[#786152]">
                    {Math.round(cookProgress * 100)}%
                  </p>
                </div>
                <div className="h-2.5 w-full max-w-[240px] overflow-hidden rounded-full bg-[#E6D9C7]">
                  <div
                    className="h-full origin-left bg-[#EA580C] transition-transform duration-100"
                    style={{ transform: `scaleX(${Math.max(0.04, cookProgress)})` }}
                  />
                </div>
              </div>
            )}

            {phase === 'READY' && matchedRecipe && (
              <div className="animate-ct-pop flex flex-col items-center gap-2.5">
                <div className="h-24 w-24 overflow-hidden rounded-2xl border-2 border-[#F59E0B] bg-white">
                  <DishPhoto src={matchedRecipe.imageUrl} alt={matchedRecipe.nameTh} />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#B45309]">
                    สุกหอมพร้อมจัดจาน!
                  </p>
                  <p className="text-xs text-[#786152]">{matchedRecipe.plateLabelTh}</p>
                </div>
              </div>
            )}

            {phase === 'PLATED' && matchedRecipe && (
              <div className="animate-ct-pop flex flex-col items-center gap-2.5">
                <div className="h-28 w-28 overflow-hidden rounded-2xl border-2 border-[#16A34A] bg-white">
                  <DishPhoto src={matchedRecipe.imageUrl} alt={matchedRecipe.nameTh} />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#15803D]">
                    {matchedRecipe.nameTh} จัดจานเรียบร้อย!
                  </p>
                  <p className="text-xs text-[#786152]">
                    {hasMatchingOrder
                      ? 'กดเสิร์ฟลูกค้าที่สั่งเมนูนี้ได้เลย'
                      : 'ยังไม่มีลูกค้าสั่งเมนูนี้ในตอนนี้'}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Inline helper message */}
          <div className="mt-2.5 min-h-[20px] text-center">
            {statusMessage && (
              <p className="text-xs font-medium text-[#B91C1C]">{statusMessage}</p>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-2 flex flex-col gap-2">
          {phase === 'PREP' && (
            <button
              type="button"
              disabled={!canStartCook}
              onClick={onStartCook}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-4 text-sm font-bold text-white transition-colors hover:bg-[#C2410C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C] disabled:cursor-not-allowed disabled:bg-[#D6C7B5] cursor-pointer"
            >
              <Flame className="h-4 w-4" />
              เริ่มปรุงอาหาร
            </button>
          )}

          {phase === 'COOKING' && (
            <button
              type="button"
              disabled
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#FDBA74] px-4 text-sm font-bold text-[#7C2D12]"
            >
              กำลังปรุง... กรุณารอสักครู่
            </button>
          )}

          {phase === 'READY' && (
            <button
              type="button"
              onClick={onPlateDish}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 text-sm font-bold text-white transition-colors hover:bg-[#B45309] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706] cursor-pointer"
            >
              <UtensilsCrossed className="h-4 w-4" />
              จัดจานอาหาร
            </button>
          )}

          {phase === 'PLATED' && (
            <button
              type="button"
              disabled={!hasMatchingOrder}
              onClick={onQuickServe}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-4 text-sm font-bold text-white transition-colors hover:bg-[#15803D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A] disabled:cursor-not-allowed disabled:bg-[#D6C7B5] cursor-pointer"
            >
              <BellRing className="h-4 w-4" />
              {hasMatchingOrder ? 'เสิร์ฟให้ลูกค้า' : 'รอรับออเดอร์ตรงเมนู'}
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
