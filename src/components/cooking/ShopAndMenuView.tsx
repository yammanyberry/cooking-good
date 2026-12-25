import React, { useState } from 'react';
import { ArrowLeft, Check, Coins, Lock, RotateCcw, Store, UtensilsCrossed } from 'lucide-react';
import {
  getShopTierName,
  INGREDIENTS,
  RECIPE_ORDER,
  RECIPES,
  UPGRADE_CATALOG,
} from '../../data/cookingData';
import { GameSaveData, RecipeId, UpgradeLevels } from '../../types/cooking';
import { DishPhoto, IngredientIcon } from './FoodIcons';

interface ShopAndMenuViewProps {
  save: GameSaveData;
  onUnlockRecipe: (recipeId: RecipeId) => void;
  onBuyUpgrade: (key: keyof UpgradeLevels) => void;
  onResetSave: () => void;
  onStartDay: () => void;
  onBack: () => void;
}

export const ShopAndMenuView: React.FC<ShopAndMenuViewProps> = ({
  save,
  onUnlockRecipe,
  onBuyUpgrade,
  onResetSave,
  onStartDay,
  onBack,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const tierName = getShopTierName(save.unlockedRecipes.length, save.upgrades.seats);

  return (
    <section className="mx-auto w-full max-w-5xl animate-ct-slide space-y-8">
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6D9C7] pb-5">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#786152] transition-colors hover:text-[#2C1D14] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            กลับหน้าหลัก
          </button>
          <h1 className="mt-2 font-display text-2xl font-bold text-[#2C1D14] sm:text-3xl">
            เมนู & ขยายร้าน
          </h1>
          <p className="mt-1 text-sm text-[#786152]">
            ระดับร้านปัจจุบัน: <strong className="text-[#2C1D14]">{tierName}</strong> · วันที่ {save.day}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-xs text-[#786152]">เงินสะสม</p>
            <p className="flex items-center gap-1.5 font-mono-num text-2xl font-bold text-[#B45309]">
              <Coins className="h-5 w-5" />
              ฿{save.coins}
            </p>
          </div>
          <button
            type="button"
            onClick={onStartDay}
            className="inline-flex h-11 items-center justify-center rounded-xl bg-[#EA580C] px-5 text-sm font-bold text-white transition-colors hover:bg-[#C2410C] whitespace-nowrap shrink-0 cursor-pointer"
          >
            เปิดร้านวันที่ {save.day}
          </button>
        </div>
      </div>

      {/* Section 1: Unlock New Menus */}
      <div>
        <div className="mb-4 flex items-center gap-2">
          <UtensilsCrossed className="h-5 w-5 text-[#EA580C]" />
          <h2 className="font-display text-lg font-bold text-[#2C1D14]">
            ปลดล็อกเมนูอาหาร ({save.unlockedRecipes.length}/{RECIPE_ORDER.length})
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {RECIPE_ORDER.map((id) => {
            const recipe = RECIPES[id];
            const unlocked = save.unlockedRecipes.includes(id);
            const canAfford = save.coins >= recipe.unlockCost;

            return (
              <div
                key={id}
                className={`flex flex-col overflow-hidden rounded-2xl border bg-white ${
                  unlocked ? 'border-[#BBF7D0]' : 'border-[#E6D9C7]'
                }`}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#FAF4EA]">
                  <DishPhoto
                    src={recipe.imageUrl}
                    alt={recipe.nameTh}
                    className={`h-full w-full object-cover transition-transform duration-300 ${
                      unlocked ? '' : 'grayscale-[40%] opacity-85'
                    }`}
                  />
                  {!unlocked && (
                    <div className="absolute inset-0 flex items-center justify-center bg-[#2C1D14]/35">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-[#2C1D14]">
                        <Lock className="h-3.5 w-3.5" />
                        ยังไม่ปลดล็อก
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-base font-bold text-[#2C1D14]">
                          {recipe.nameTh}
                        </h3>
                        <p className="text-xs text-[#786152]">{recipe.nameEn}</p>
                      </div>
                      <span className="font-mono-num text-sm font-bold text-[#15803D]">
                        ฿{recipe.price}/จาน
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {recipe.ingredients.map((ingId) => (
                        <span
                          key={ingId}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#FAF4EA] px-2 py-1 text-[11px] font-medium text-[#5C4636]"
                        >
                          <IngredientIcon id={ingId} className="h-3.5 w-3.5" />
                          {INGREDIENTS[ingId].nameTh}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4">
                    {unlocked ? (
                      <div className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-[#F0FDF4] text-xs font-bold text-[#15803D]">
                        <Check className="h-4 w-4" />
                        พร้อมขายในร้านแล้ว
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onUnlockRecipe(id)}
                        className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-[#EA580C] px-4 text-xs font-bold text-white transition-colors hover:bg-[#C2410C] disabled:cursor-not-allowed disabled:bg-[#E6D9C7] disabled:text-[#8C7564] cursor-pointer"
                      >
                        ปลดล็อกเมนู · ฿{recipe.unlockCost}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 2: Expand & Upgrade Kitchen */}
      <div>
        <div className="mb-4 flex items-center gap-2">
          <Store className="h-5 w-5 text-[#16A34A]" />
          <h2 className="font-display text-lg font-bold text-[#2C1D14]">
            ขยายร้าน & อัปเกรดอุปกรณ์
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {UPGRADE_CATALOG.map((item) => {
            const level = save.upgrades[item.key];
            const isMax = level >= item.maxLevel;
            const nextCost = isMax ? 0 : item.costs[level - 1];
            const canAfford = !isMax && save.coins >= nextCost;

            return (
              <div
                key={item.key}
                className="flex flex-col justify-between rounded-2xl border border-[#E6D9C7] bg-white p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-base font-bold text-[#2C1D14]">
                        {item.titleTh}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#786152]">
                        {item.descTh}
                      </p>
                    </div>
                    <span className="font-mono-num text-xs font-bold text-[#B45309] whitespace-nowrap shrink-0">
                      Lv.{level}/{item.maxLevel}
                    </span>
                  </div>

                  {/* Level steps bar */}
                  <div className="mt-4 flex items-center gap-1.5">
                    {Array.from({ length: item.maxLevel }).map((_, idx) => (
                      <div
                        key={idx}
                        className={`h-2 flex-1 rounded-full ${
                          idx < level ? 'bg-[#16A34A]' : 'bg-[#EFE6D8]'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-2 text-xs font-medium text-[#5C4636]">
                    ปัจจุบัน: {item.levelLabels[level - 1]}
                    {!isMax && ` → ถัดไป: ${item.levelLabels[level]}`}
                  </p>
                </div>

                <div className="mt-4">
                  {isMax ? (
                    <div className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-[#F0FDF4] text-xs font-bold text-[#15803D]">
                      <Check className="h-4 w-4" />
                      อัปเกรดสูงสุดแล้ว
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onBuyUpgrade(item.key)}
                      className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-[#16A34A] px-4 text-xs font-bold text-white transition-colors hover:bg-[#15803D] disabled:cursor-not-allowed disabled:bg-[#E6D9C7] disabled:text-[#8C7564] cursor-pointer"
                    >
                      อัปเกรด · ฿{nextCost}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Safe in-page reset save control */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6D9C7] pt-5">
        <p className="text-xs text-[#8C7564]">
          ความคืบหน้าทั้งหมดถูกบันทึกไว้ในเบราว์เซอร์นี้อัตโนมัติ
        </p>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-[#786152] transition-colors hover:bg-[#FEE2E2] hover:text-[#B91C1C] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            เริ่มเกมใหม่ตั้งแต่ต้น
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-[#B91C1C]">ยืนยันล้างข้อมูลทั้งหมด?</span>
            <button
              type="button"
              onClick={() => {
                onResetSave();
                setConfirmReset(false);
              }}
              className="rounded-lg bg-[#DC2626] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#B91C1C] cursor-pointer"
            >
              ยืนยัน
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-lg border border-[#E6D9C7] bg-white px-3 py-1.5 text-xs font-medium text-[#5C4636] hover:bg-[#FAF4EA] cursor-pointer"
            >
              ยกเลิก
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
