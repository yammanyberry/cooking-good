import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Coins,
  HelpCircle,
  Pause,
  Play,
  Star,
  Store,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CustomerQueue } from './components/cooking/CustomerQueue';
import { DaySummaryView } from './components/cooking/DaySummaryView';
import { DishPhoto } from './components/cooking/FoodIcons';
import { KitchenWorkspace } from './components/cooking/KitchenWorkspace';
import { ShopAndMenuView } from './components/cooking/ShopAndMenuView';
import {
  CUSTOMER_PERSONAS,
  DEFAULT_SAVE,
  getCookSpeedMultiplier,
  getDayConfig,
  getMaxSeats,
  getPatienceBonusSeconds,
  getShopTierName,
  getTipMultiplier,
  HERO_KITCHEN_IMAGE,
  loadSaveData,
  persistSaveData,
  RECIPE_ORDER,
  RECIPES,
  UPGRADE_CATALOG,
} from './data/cookingData';
import {
  CustomerOrder,
  DayResult,
  FloatingNotice,
  GameSaveData,
  IngredientId,
  RecipeId,
  ScreenMode,
  ServedItemLog,
  StationPhase,
  UpgradeLevels,
} from './types/cooking';
import { cookingAudio } from './utils/cookingAudio';

function findMatchingRecipe(
  selected: IngredientId[],
  unlockedRecipes: RecipeId[]
): RecipeId | null {
  if (selected.length === 0) return null;
  const sortedSel = [...selected].sort().join(',');
  for (const id of unlockedRecipes) {
    const sortedRec = [...RECIPES[id].ingredients].sort().join(',');
    if (sortedSel === sortedRec) return id;
  }
  return null;
}

export default function App() {
  const [screen, setScreen] = useState<ScreenMode>('TITLE');
  const [save, setSave] = useState<GameSaveData>(() => loadSaveData());
  const [paused, setPaused] = useState(false);

  // Active Day State
  const [activeDay, setActiveDay] = useState(1);
  const [timeLeft, setTimeLeft] = useState(75);
  const [targetCoins, setTargetCoins] = useState(220);
  const [dayCoins, setDayCoins] = useState(0);
  const [dayTips, setDayTips] = useState(0);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [servedItems, setServedItems] = useState<ServedItemLog[]>([]);
  const [missedCount, setMissedCount] = useState(0);

  // Kitchen Station State
  const [selectedIngredients, setSelectedIngredients] = useState<IngredientId[]>([]);
  const [stationPhase, setStationPhase] = useState<StationPhase>('PREP');
  const [cookProgress, setCookProgress] = useState(0);
  const [activeRecipeId, setActiveRecipeId] = useState<RecipeId | null>(null);
  const [stationMsg, setStationMsg] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);

  // Day Result & Feedback
  const [dayResult, setDayResult] = useState<DayResult | null>(null);
  const [notice, setNotice] = useState<FloatingNotice | null>(null);

  const nextSpawnRef = useRef<number>(1.5);
  const idCounterRef = useRef<number>(1);
  const noticeIdRef = useRef<number>(1);
  const saveRef = useRef(save);
  saveRef.current = save;
  const stationPhaseRef = useRef<StationPhase>(stationPhase);
  stationPhaseRef.current = stationPhase;
  const activeRecipeRef = useRef<RecipeId | null>(activeRecipeId);
  activeRecipeRef.current = activeRecipeId;
  const cookProgressRef = useRef(cookProgress);
  cookProgressRef.current = cookProgress;

  // Refs for clean day-end snapshot inside interval
  const dayStateRef = useRef({
    dayCoins: 0,
    dayTips: 0,
    servedItems: [] as ServedItemLog[],
    missedCount: 0,
    targetCoins: 220,
    activeDay: 1,
  });
  dayStateRef.current = { dayCoins, dayTips, servedItems, missedCount, targetCoins, activeDay };

  const maxSeats = getMaxSeats(save.upgrades.seats);
  const cookSpeed = getCookSpeedMultiplier(save.upgrades.stove);
  const tipMultiplier = getTipMultiplier(save.upgrades.plating);
  const shopTierName = getShopTierName(save.unlockedRecipes.length, save.upgrades.seats);

  const unlockedIngredients = useMemo<IngredientId[]>(() => {
    const set = new Set<IngredientId>();
    for (const rId of save.unlockedRecipes) {
      for (const ing of RECIPES[rId].ingredients) {
        set.add(ing);
      }
    }
    return Array.from(set);
  }, [save.unlockedRecipes]);

  const matchedPrepRecipe = useMemo(
    () => findMatchingRecipe(selectedIngredients, save.unlockedRecipes),
    [selectedIngredients, save.unlockedRecipes]
  );

  const currentStationRecipeId = stationPhase === 'PREP' ? matchedPrepRecipe : activeRecipeId;
  const platedRecipeId = stationPhase === 'PLATED' ? activeRecipeId : null;
  const selectedOrder = orders.find((o) => o.id === selectedOrderId) ?? orders[0] ?? null;
  const hasMatchingOrder = Boolean(
    platedRecipeId && orders.some((o) => o.recipeId === platedRecipeId)
  );

  const updateSave = useCallback((updater: (prev: GameSaveData) => GameSaveData) => {
    setSave((prev) => {
      const next = updater(prev);
      persistSaveData(next);
      return next;
    });
  }, []);

  const showNotice = useCallback(
    (text: string, tone: FloatingNotice['tone'], subtext?: string) => {
      const id = noticeIdRef.current++;
      setNotice({ id, text, subtext, tone });
      window.setTimeout(() => {
        setNotice((curr) => (curr && curr.id === id ? null : curr));
      }, 1600);
    },
    []
  );

  const spawnCustomer = useCallback((currentOrders: CustomerOrder[], currentSave: GameSaveData): CustomerOrder | null => {
    const seats = getMaxSeats(currentSave.upgrades.seats);
    const usedSeats = new Set(currentOrders.map((o) => o.seatIndex));
    const freeSeats: number[] = [];
    for (let i = 0; i < seats; i++) {
      if (!usedSeats.has(i)) freeSeats.push(i);
    }
    if (freeSeats.length === 0) return null;

    const seatIndex = freeSeats[Math.floor(Math.random() * freeSeats.length)];
    const recipePool = currentSave.unlockedRecipes;
    const recipeId = recipePool[Math.floor(Math.random() * recipePool.length)];
    const persona = CUSTOMER_PERSONAS[Math.floor(Math.random() * CUSTOMER_PERSONAS.length)];
    const recipe = RECIPES[recipeId];
    const difficultyTrim = Math.min(8, (currentSave.day - 1) * 1.1);
    const totalPatience = Math.max(
      24,
      recipe.patienceSeconds - difficultyTrim + getPatienceBonusSeconds(currentSave.upgrades.decor)
    );

    return {
      id: `order-${idCounterRef.current++}`,
      seatIndex,
      persona,
      recipeId,
      totalPatience,
      remainingPatience: totalPatience,
      createdAt: Date.now(),
    };
  }, []);

  const finishDay = useCallback(() => {
    const snap = dayStateRef.current;
    const avgSatisfaction =
      snap.servedItems.length > 0
        ? Math.round(
            snap.servedItems.reduce((sum, i) => sum + i.satisfaction, 0) /
              (snap.servedItems.length + snap.missedCount * 0.6)
          )
        : 0;
    const avgWaitSeconds =
      snap.servedItems.length > 0
        ? Math.round(
            snap.servedItems.reduce((sum, i) => sum + i.waitSeconds, 0) / snap.servedItems.length
          )
        : 0;

    const dayGoalMet = snap.dayCoins >= snap.targetCoins;
    const grade: DayResult['grade'] =
      snap.dayCoins >= snap.targetCoins * 1.35 && avgSatisfaction >= 75
        ? 'S'
        : dayGoalMet
          ? 'A'
          : snap.dayCoins >= snap.targetCoins * 0.65
            ? 'B'
            : 'C';

    const result: DayResult = {
      day: snap.activeDay,
      targetCoins: snap.targetCoins,
      earnedCoins: snap.dayCoins,
      totalTips: snap.dayTips,
      servedCount: snap.servedItems.length,
      missedCount: snap.missedCount,
      avgSatisfaction: Math.min(100, avgSatisfaction),
      avgWaitSeconds,
      grade,
      servedItems: snap.servedItems,
      dayGoalMet,
    };

    if (saveRef.current.soundEnabled) cookingAudio.playDayComplete();

    updateSave((prev) => ({
      ...prev,
      day: dayGoalMet ? prev.day + 1 : prev.day,
      coins: prev.coins + snap.dayCoins,
      totalServed: prev.totalServed + snap.servedItems.length,
      bestDayEarnings: Math.max(prev.bestDayEarnings, snap.dayCoins),
    }));

    setDayResult(result);
    setPaused(false);
    setScreen('DAY_SUMMARY');
  }, [updateSave]);

  const startDay = useCallback(
    (dayOverride?: number) => {
      const targetDay = dayOverride ?? saveRef.current.day;
      const cfg = getDayConfig(targetDay);
      const firstCustomer = spawnCustomer([], saveRef.current);

      setActiveDay(targetDay);
      setTimeLeft(cfg.shiftSeconds);
      setTargetCoins(cfg.targetCoins);
      setDayCoins(0);
      setDayTips(0);
      setServedItems([]);
      setMissedCount(0);
      setOrders(firstCustomer ? [firstCustomer] : []);
      setSelectedOrderId(firstCustomer?.id ?? null);
      setSelectedIngredients([]);
      setStationPhase('PREP');
      setCookProgress(0);
      setActiveRecipeId(null);
      setStationMsg(null);
      setPaused(false);
      nextSpawnRef.current = 3.0;
      setScreen('PLAYING');
    },
    [spawnCustomer]
  );

  // Main real-time game loop (ticks every 100ms while PLAYING and not paused)
  useEffect(() => {
    if (screen !== 'PLAYING' || paused) return;

    const timer = window.setInterval(() => {
      const dt = 0.1;

      // 1. Shift countdown
      setTimeLeft((prev) => {
        const next = prev - dt;
        if (next <= 0) {
          window.setTimeout(finishDay, 0);
          return 0;
        }
        return next;
      });

      // 2. Customer patience timers & walk-outs
      setOrders((prevOrders) => {
        let leftCount = 0;
        const surviving: CustomerOrder[] = [];
        for (const o of prevOrders) {
          const nextPatience = o.remainingPatience - dt;
          if (nextPatience <= 0) {
            leftCount++;
          } else {
            surviving.push({ ...o, remainingPatience: nextPatience });
          }
        }
        if (leftCount > 0) {
          setMissedCount((m) => m + leftCount);
          if (saveRef.current.soundEnabled) cookingAudio.playCustomerLeave();
          showNotice('ลูกค้ารอนานเกินไป!', 'red', 'เดินออกจากร้านแล้ว');
        }
        return surviving;
      });

      // 3. Spawn incoming customers
      nextSpawnRef.current -= dt;
      if (nextSpawnRef.current <= 0) {
        const cfg = getDayConfig(dayStateRef.current.activeDay);
        nextSpawnRef.current =
          cfg.spawnIntervalMin + Math.random() * (cfg.spawnIntervalMax - cfg.spawnIntervalMin);
        setOrders((prevOrders) => {
          const newCustomer = spawnCustomer(prevOrders, saveRef.current);
          if (!newCustomer) return prevOrders;
          if (prevOrders.length === 0) {
            setSelectedOrderId(newCustomer.id);
          }
          return [...prevOrders, newCustomer];
        });
      }

      // 4. Advance stove cooking progress cleanly via refs
      if (stationPhaseRef.current === 'COOKING' && activeRecipeRef.current) {
        const recipe = RECIPES[activeRecipeRef.current];
        const step = (dt * cookSpeed) / recipe.cookSeconds;
        const nextProg = Math.min(1, cookProgressRef.current + step);
        cookProgressRef.current = nextProg;
        setCookProgress(nextProg);
        if (nextProg >= 1) {
          stationPhaseRef.current = 'READY';
          setStationPhase('READY');
          if (saveRef.current.soundEnabled) cookingAudio.playReadyBell();
        }
      }
    }, 100);

    return () => window.clearInterval(timer);
  }, [screen, paused, activeRecipeId, cookSpeed, finishDay, spawnCustomer, showNotice]);

  // Keep selected order pointing to an existing customer
  useEffect(() => {
    if (orders.length > 0 && !orders.some((o) => o.id === selectedOrderId)) {
      setSelectedOrderId(orders[0].id);
    }
  }, [orders, selectedOrderId]);

  const handleAddIngredient = (id: IngredientId) => {
    if (stationPhase !== 'PREP') return;
    setStationMsg(null);
    setSelectedIngredients((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 4) {
        setStationMsg('กระทะใส่ได้สูงสุด 4 อย่าง กดวัตถุดิบเดิมเพื่อนำออก หรือล้างกระทะ');
        setShakeKey((k) => k + 1);
        if (save.soundEnabled) cookingAudio.playError();
        return prev;
      }
      if (save.soundEnabled) cookingAudio.playAddIngredient();
      return [...prev, id];
    });
  };

  const handleClearPan = () => {
    setSelectedIngredients([]);
    setActiveRecipeId(null);
    setCookProgress(0);
    setStationPhase('PREP');
    setStationMsg(null);
  };

  const handleStartCook = () => {
    if (stationPhase !== 'PREP') return;
    const match = findMatchingRecipe(selectedIngredients, save.unlockedRecipes);
    if (!match) {
      setStationMsg('วัตถุดิบยังไม่ตรงสูตรเมนูไหน ลองตรวจสอบออเดอร์ของลูกค้า');
      setShakeKey((k) => k + 1);
      if (save.soundEnabled) cookingAudio.playError();
      return;
    }
    setActiveRecipeId(match);
    setCookProgress(0);
    setStationPhase('COOKING');
    setStationMsg(null);
    if (save.soundEnabled) cookingAudio.playStartCook();
  };

  const handlePlateDish = () => {
    if (stationPhase !== 'READY') return;
    setStationPhase('PLATED');
    if (save.soundEnabled) cookingAudio.playPlate();
  };

  const handleServeOrder = (orderId: string) => {
    if (stationPhase !== 'PLATED' || !activeRecipeId) return;
    const order = orders.find((o) => o.id === orderId);
    if (!order || order.recipeId !== activeRecipeId) {
      setStationMsg('เมนูไม่ตรงกับออเดอร์ของลูกค้าท่านนี้');
      setShakeKey((k) => k + 1);
      if (save.soundEnabled) cookingAudio.playError();
      return;
    }

    const recipe = RECIPES[order.recipeId];
    const ratio = Math.max(0, Math.min(1, order.remainingPatience / order.totalPatience));
    const waitSeconds = Math.max(1, Math.round(order.totalPatience - order.remainingPatience));
    const baseTip = ratio > 0.65 ? 25 : ratio > 0.4 ? 15 : ratio > 0.2 ? 5 : 0;
    const tip = Math.round(baseTip * tipMultiplier);
    const totalEarned = recipe.price + tip;
    const satisfaction = Math.round(50 + ratio * 50);

    setDayCoins((c) => c + totalEarned);
    setDayTips((t) => t + tip);
    setServedItems((prev) => [
      {
        id: `${order.id}-${Date.now()}`,
        recipeId: order.recipeId,
        customerName: order.persona.nameTh,
        basePrice: recipe.price,
        tip,
        waitSeconds,
        satisfaction,
      },
      ...prev,
    ]);
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    handleClearPan();

    if (save.soundEnabled) cookingAudio.playServe();
    showNotice(
      `+฿${totalEarned}`,
      'green',
      tip > 0 ? `ทิปไว +฿${tip} · คุณ${order.persona.nameTh}ปลื้มมาก!` : `เสิร์ฟคุณ${order.persona.nameTh}เรียบร้อย`
    );
  };

  const handleQuickServe = () => {
    if (!platedRecipeId) return;
    // Serve the most impatient customer who ordered this dish
    const matching = orders
      .filter((o) => o.recipeId === platedRecipeId)
      .sort((a, b) => a.remainingPatience - b.remainingPatience);
    if (matching.length > 0) {
      handleServeOrder(matching[0].id);
    }
  };

  const handleUnlockRecipe = (recipeId: RecipeId) => {
    const recipe = RECIPES[recipeId];
    if (save.unlockedRecipes.includes(recipeId) || save.coins < recipe.unlockCost) return;
    updateSave((prev) => ({
      ...prev,
      coins: prev.coins - recipe.unlockCost,
      unlockedRecipes: [...prev.unlockedRecipes, recipeId],
    }));
    if (save.soundEnabled) cookingAudio.playUpgrade();
    showNotice(`ปลดล็อก ${recipe.nameTh} แล้ว!`, 'gold');
  };

  const handleBuyUpgrade = (key: keyof UpgradeLevels) => {
    const def = UPGRADE_CATALOG.find((u) => u.key === key);
    if (!def) return;
    const level = save.upgrades[key];
    if (level >= def.maxLevel) return;
    const cost = def.costs[level - 1];
    if (save.coins < cost) return;
    updateSave((prev) => ({
      ...prev,
      coins: prev.coins - cost,
      upgrades: { ...prev.upgrades, [key]: level + 1 },
    }));
    if (save.soundEnabled) cookingAudio.playUpgrade();
    showNotice(`อัปเกรด ${def.titleTh} สำเร็จ!`, 'green');
  };

  const handleResetSave = () => {
    persistSaveData(DEFAULT_SAVE);
    setSave(DEFAULT_SAVE);
    showNotice('รีเซ็ตข้อมูลร้านเรียบร้อยแล้ว', 'amber');
  };

  const toggleSound = () => {
    updateSave((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  const formatTimer = (sec: number) => {
    const total = Math.max(0, Math.ceil(sec));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const avgLiveSatisfaction = useMemo(() => {
    if (servedItems.length === 0 && missedCount === 0) return 100;
    const totalScore = servedItems.reduce((sum, i) => sum + i.satisfaction, 0);
    return Math.round(totalScore / Math.max(1, servedItems.length + missedCount));
  }, [servedItems, missedCount]);

  return (
    <div className="flex min-h-screen flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 border-b border-[#E6D9C7] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Zone 1: Single-line Brand */}
          <button
            type="button"
            onClick={() => {
              if (screen === 'PLAYING') {
                setPaused(true);
              } else {
                setScreen('TITLE');
              }
            }}
            className="font-display text-lg font-bold tracking-tight text-[#EA580C] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Cooking Time
          </button>

          {/* Zone 2: Minimal Nav (on non-playing screens) OR Active HUD counters */}
          {screen !== 'PLAYING' ? (
            <nav className="hidden items-center gap-6 text-sm font-medium sm:flex" aria-label="Main">
              <button
                type="button"
                onClick={() => setScreen('TITLE')}
                className={`border-b-2 py-1 whitespace-nowrap cursor-pointer ${
                  screen === 'TITLE'
                    ? 'border-[#EA580C] text-[#2C1D14]'
                    : 'border-transparent text-[#786152] hover:text-[#2C1D14]'
                }`}
              >
                หน้าหลัก
              </button>
              <button
                type="button"
                onClick={() => setScreen('SHOP')}
                className={`border-b-2 py-1 whitespace-nowrap cursor-pointer ${
                  screen === 'SHOP'
                    ? 'border-[#EA580C] text-[#2C1D14]'
                    : 'border-transparent text-[#786152] hover:text-[#2C1D14]'
                }`}
              >
                เมนู & ขยายร้าน
              </button>
              <button
                type="button"
                onClick={() => setScreen('HOW_TO_PLAY')}
                className={`border-b-2 py-1 whitespace-nowrap cursor-pointer ${
                  screen === 'HOW_TO_PLAY'
                    ? 'border-[#EA580C] text-[#2C1D14]'
                    : 'border-transparent text-[#786152] hover:text-[#2C1D14]'
                }`}
              >
                วิธีเล่น
              </button>
            </nav>
          ) : (
            <div className="flex items-center gap-4 text-xs sm:gap-6 sm:text-sm">
              <div className="flex items-center gap-1.5 font-mono-num font-bold text-[#2C1D14]">
                <Clock className={`h-4 w-4 ${timeLeft <= 15 ? 'text-[#DC2626]' : 'text-[#EA580C]'}`} />
                <span className={timeLeft <= 15 ? 'text-[#DC2626]' : ''}>
                  {formatTimer(timeLeft)}
                </span>
              </div>
              <div className="flex items-center gap-1.5 font-mono-num font-bold text-[#B45309]">
                <Coins className="h-4 w-4" />
                <span>฿{dayCoins}</span>
                <span className="hidden text-xs font-medium text-[#8C7564] sm:inline">
                  / ฿{targetCoins}
                </span>
              </div>
              <div className="hidden items-center gap-1 font-mono-num font-semibold text-[#15803D] sm:flex">
                <Star className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" />
                <span>{avgLiveSatisfaction}%</span>
              </div>
            </div>
          )}

          {/* Zone 3: Sound toggle + 1 Primary action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleSound}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E6D9C7] bg-white text-[#5C4636] transition-colors hover:bg-[#FAF4EA] cursor-pointer"
              aria-label={save.soundEnabled ? 'ปิดเสียง' : 'เปิดเสียง'}
            >
              {save.soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>

            {screen === 'PLAYING' ? (
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E6D9C7] bg-white px-3.5 text-xs font-semibold text-[#2C1D14] transition-colors hover:bg-[#FAF4EA] whitespace-nowrap cursor-pointer"
              >
                {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                {paused ? 'เล่นต่อ' : 'พัก'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => startDay()}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#EA580C] px-4 text-xs font-bold text-white transition-colors hover:bg-[#C2410C] whitespace-nowrap cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" />
                เริ่มวันที่ {save.day}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Floating toast notification */}
      {notice && (
        <div
          key={notice.id}
          className="animate-ct-float pointer-events-none fixed left-1/2 top-20 z-40 -translate-x-1/2"
        >
          <div
            className={`rounded-xl border px-4 py-2 text-center shadow-sm ${
              notice.tone === 'green'
                ? 'border-[#86EFAC] bg-[#F0FDF4] text-[#15803D]'
                : notice.tone === 'red'
                  ? 'border-[#FCA5A5] bg-[#FEF2F2] text-[#B91C1C]'
                  : 'border-[#FCD34D] bg-[#FFFBEB] text-[#B45309]'
            }`}
          >
            <p className="font-display text-sm font-bold">{notice.text}</p>
            {notice.subtext && <p className="text-[11px] opacity-90">{notice.subtext}</p>}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8">
        {/* TITLE / HOME SCREEN */}
        {screen === 'TITLE' && (
          <div className="space-y-8 animate-ct-slide">
            <section className="grid gap-6 overflow-hidden rounded-3xl border border-[#E6D9C7] bg-white lg:grid-cols-12 lg:items-stretch">
              <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-6">
                <p className="text-xs font-semibold text-[#B45309]">
                  {shopTierName} · วันที่ {save.day}
                </p>
                <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-[#2C1D14] sm:text-5xl [text-wrap:balance]">
                  Cooking Time
                </h1>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-[#5C4636] sm:text-base">
                  รับออเดอร์จากลูกค้า เลือกวัตถุดิบสดใหม่ ปรุงอาหารให้หอมกรุ่น จัดจานเสิร์ฟให้ทันเวลา
                  สะสมรายได้เพื่อปลดล็อกเมนูเด็ดและขยายร้านของคุณให้เติบโต!
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => startDay()}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-7 text-sm font-bold text-white transition-colors hover:bg-[#C2410C] cursor-pointer"
                  >
                    <Play className="h-4 w-4" />
                    เริ่มเกม (วันที่ {save.day})
                  </button>
                  <button
                    type="button"
                    onClick={() => setScreen('SHOP')}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-[#E6D9C7] bg-[#FFFDF7] px-5 text-sm font-bold text-[#2C1D14] transition-colors hover:bg-[#FAF4EA] cursor-pointer"
                  >
                    <Store className="h-4 w-4 text-[#16A34A]" />
                    เมนู & ขยายร้าน
                  </button>
                  <button
                    type="button"
                    onClick={() => setScreen('HOW_TO_PLAY')}
                    className="inline-flex h-12 items-center justify-center gap-1.5 px-3 text-sm font-semibold text-[#786152] transition-colors hover:text-[#2C1D14] cursor-pointer"
                  >
                    <HelpCircle className="h-4 w-4" />
                    วิธีเล่น
                  </button>
                </div>

                {/* Clean 3-stat progress strip */}
                <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[#EFE6D8] pt-5">
                  <div>
                    <p className="text-xs text-[#786152]">เงินสะสม</p>
                    <p className="font-mono-num text-lg font-bold text-[#B45309]">฿{save.coins}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#786152]">เมนูที่เปิดขาย</p>
                    <p className="font-mono-num text-lg font-bold text-[#2C1D14]">
                      {save.unlockedRecipes.length}/{RECIPE_ORDER.length}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#786152]">ที่นั่งลูกค้า</p>
                    <p className="font-mono-num text-lg font-bold text-[#15803D]">
                      {maxSeats} ที่นั่ง
                    </p>
                  </div>
                </div>
              </div>

              <div className="relative min-h-[260px] lg:col-span-6">
                <DishPhoto
                  src={HERO_KITCHEN_IMAGE}
                  alt="บรรยากาศเคาน์เตอร์ครัว Cooking Time"
                  className="h-full w-full object-cover"
                />
              </div>
            </section>

            {/* Menu Showcase Strip */}
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-[#2C1D14]">
                  เมนูซิกเนเจอร์ของร้าน
                </h2>
                <button
                  type="button"
                  onClick={() => setScreen('SHOP')}
                  className="text-xs font-semibold text-[#EA580C] hover:underline cursor-pointer"
                >
                  ดูทั้งหมด & ปลดล็อก →
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {RECIPE_ORDER.map((id) => {
                  const recipe = RECIPES[id];
                  const unlocked = save.unlockedRecipes.includes(id);
                  return (
                    <div
                      key={id}
                      className="overflow-hidden rounded-2xl border border-[#E6D9C7] bg-white"
                    >
                      <div className="aspect-square w-full overflow-hidden bg-[#FAF4EA]">
                        <DishPhoto
                          src={recipe.imageUrl}
                          alt={recipe.nameTh}
                          className={`h-full w-full object-cover ${unlocked ? '' : 'opacity-65 grayscale-[35%]'}`}
                        />
                      </div>
                      <div className="p-3">
                        <p className="truncate text-xs font-bold text-[#2C1D14]">
                          {recipe.nameTh}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#786152]">
                          {unlocked ? `฿${recipe.price} · เปิดขายแล้ว` : `ปลดล็อก ฿${recipe.unlockCost}`}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* HOW TO PLAY */}
        {screen === 'HOW_TO_PLAY' && (
          <section className="mx-auto w-full max-w-3xl animate-ct-slide">
            <div className="rounded-3xl border border-[#E6D9C7] bg-white p-6 sm:p-9">
              <button
                type="button"
                onClick={() => setScreen('TITLE')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#786152] hover:text-[#2C1D14] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                กลับหน้าหลัก
              </button>

              <h1 className="mt-3 font-display text-2xl font-bold text-[#2C1D14] sm:text-3xl">
                วิธีเล่น Cooking Time
              </h1>
              <p className="mt-1 text-sm text-[#786152]">
                เล่นง่ายมาก! เพียง 4 ขั้นตอนสั้นๆ เพื่อเสิร์ฟลูกค้าให้ทันเวลาและขยายร้านให้ยิ่งใหญ่
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {[
                  {
                    num: '01',
                    title: 'รับออเดอร์ลูกค้า',
                    desc: 'ดูเมนูที่ลูกค้าสั่งด้านบนและแถบเวลารอ คลิกการ์ดลูกค้าเพื่อดูวัตถุดิบที่ใช้ได้ทันที',
                  },
                  {
                    num: '02',
                    title: 'เลือกวัตถุดิบสด',
                    desc: 'กดเลือกวัตถุดิบ 4 อย่างให้ตรงกับสูตรอาหารของลูกค้าเพื่อใส่ลงในกระทะ',
                  },
                  {
                    num: '03',
                    title: 'ปรุงอาหาร & จัดจาน',
                    desc: 'กด "เริ่มปรุงอาหาร" รอจนสุกหอม แล้วกด "จัดจานอาหาร" เพื่อเตรียมเสิร์ฟ',
                  },
                  {
                    num: '04',
                    title: 'เสิร์ฟไวได้ทิป & ขยายร้าน',
                    desc: 'ยิ่งเสิร์ฟไว ลูกค้ายิ่งให้ทิปสูง! นำเงินไปปลดล็อกเมนูใหม่ เพิ่มที่นั่ง และอัปเกรดเตา',
                  },
                ].map((step) => (
                  <div
                    key={step.num}
                    className="rounded-2xl border border-[#EFE6D8] bg-[#FAF4EA]/70 p-4"
                  >
                    <p className="font-mono-num text-xs font-bold text-[#EA580C]">{step.num}</p>
                    <h2 className="mt-1 font-display text-base font-bold text-[#2C1D14]">
                      {step.title}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#5C4636]">{step.desc}</p>
                  </div>
                ))}
              </div>

              <div className="mt-7 flex justify-end">
                <button
                  type="button"
                  onClick={() => startDay()}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#EA580C] px-6 text-sm font-bold text-white hover:bg-[#C2410C] cursor-pointer"
                >
                  <Play className="h-4 w-4" />
                  เริ่มเล่นเลย
                </button>
              </div>
            </div>
          </section>
        )}

        {/* SHOP & EXPANSION */}
        {screen === 'SHOP' && (
          <ShopAndMenuView
            save={save}
            onUnlockRecipe={handleUnlockRecipe}
            onBuyUpgrade={handleBuyUpgrade}
            onResetSave={handleResetSave}
            onStartDay={() => startDay()}
            onBack={() => setScreen('TITLE')}
          />
        )}

        {/* DAY SUMMARY */}
        {screen === 'DAY_SUMMARY' && dayResult && (
          <DaySummaryView
            result={dayResult}
            totalCoins={save.coins}
            nextDay={save.day}
            onOpenShop={() => setScreen('SHOP')}
            onNextDay={() => startDay(save.day)}
          />
        )}

        {/* ACTIVE PLAYING VIEW */}
        {screen === 'PLAYING' && (
          <div className="relative flex flex-col gap-5">
            {/* Compact Goal Progress Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#786152]">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#2C1D14]">วันที่ {activeDay}</span>
                <span aria-hidden="true">·</span>
                <span>{shopTierName}</span>
                <span aria-hidden="true">·</span>
                <span>เสิร์ฟแล้ว {servedItems.length} จาน</span>
                {missedCount > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#B91C1C]">หลุด {missedCount}</span>
                  </>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span>เป้ารายวัน ฿{dayCoins} / ฿{targetCoins}</span>
                <div className="h-2 w-24 overflow-hidden rounded-full bg-[#EFE6D8]">
                  <div
                    className={`h-full origin-left transition-transform duration-200 ${
                      dayCoins >= targetCoins ? 'bg-[#16A34A]' : 'bg-[#EA580C]'
                    }`}
                    style={{ transform: `scaleX(${Math.min(1, dayCoins / Math.max(1, targetCoins))})` }}
                  />
                </div>
              </div>
            </div>

            {/* Customer Orders Row */}
            <CustomerQueue
              orders={orders}
              maxSeats={maxSeats}
              selectedOrderId={selectedOrder?.id ?? null}
              platedRecipeId={platedRecipeId}
              onSelectOrder={setSelectedOrderId}
              onServeOrder={handleServeOrder}
            />

            {/* Kitchen Workspace: Pantry + Cooking Pan + Plating */}
            <KitchenWorkspace
              unlockedIngredients={unlockedIngredients}
              activeOrderRecipeId={selectedOrder?.recipeId ?? null}
              selectedIngredients={selectedIngredients}
              phase={stationPhase}
              cookProgress={cookProgress}
              matchedRecipeId={currentStationRecipeId}
              hasMatchingOrder={hasMatchingOrder}
              shakeKey={shakeKey}
              statusMessage={stationMsg}
              onAddIngredient={handleAddIngredient}
              onClearPan={handleClearPan}
              onStartCook={handleStartCook}
              onPlateDish={handlePlateDish}
              onQuickServe={handleQuickServe}
            />

            {/* Pause Overlay */}
            {paused && (
              <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#2C1D14]/45 p-4 backdrop-blur-[2px]">
                <div className="animate-ct-pop w-full max-w-sm rounded-3xl border border-[#E6D9C7] bg-white p-7 text-center">
                  <h2 className="font-display text-2xl font-bold text-[#2C1D14]">
                    พักเกมชั่วคราว
                  </h2>
                  <p className="mt-1 text-sm text-[#786152]">
                    วันที่ {activeDay} · เหลือเวลา {formatTimer(timeLeft)}
                  </p>
                  <div className="mt-6 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPaused(false)}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#EA580C] text-sm font-bold text-white hover:bg-[#C2410C] cursor-pointer"
                    >
                      <Play className="h-4 w-4" />
                      เล่นต่อ
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPaused(false);
                        setScreen('TITLE');
                      }}
                      className="inline-flex h-11 items-center justify-center rounded-xl border border-[#E6D9C7] bg-white text-sm font-semibold text-[#5C4636] hover:bg-[#FAF4EA] cursor-pointer"
                    >
                      กลับหน้าหลัก
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
