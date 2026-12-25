import {
  CustomerPersona,
  GameSaveData,
  IngredientDef,
  IngredientId,
  RecipeDef,
  RecipeId,
  UpgradeLevels,
} from '../types/cooking';

export const HERO_KITCHEN_IMAGE = '/src/assets/images/hero_kitchen_banner_1798195725251.jpg';

export const INGREDIENTS: Record<IngredientId, IngredientDef> = {
  bun: { id: 'bun', nameTh: 'ขนมปัง', nameEn: 'Bun', bgTint: '#FEF3C7', accentColor: '#B45309' },
  beef: { id: 'beef', nameTh: 'เนื้อวัว', nameEn: 'Beef', bgTint: '#FEE2E2', accentColor: '#991B1B' },
  cheese: { id: 'cheese', nameTh: 'ชีส', nameEn: 'Cheese', bgTint: '#FEF9C3', accentColor: '#CA8A04' },
  tomato: { id: 'tomato', nameTh: 'มะเขือเทศ', nameEn: 'Tomato', bgTint: '#FFE4E6', accentColor: '#DC2626' },
  noodle: { id: 'noodle', nameTh: 'เส้น', nameEn: 'Noodles', bgTint: '#FFF7ED', accentColor: '#C2410C' },
  shrimp: { id: 'shrimp', nameTh: 'กุ้งสด', nameEn: 'Shrimp', bgTint: '#FFEDD5', accentColor: '#EA580C' },
  egg: { id: 'egg', nameTh: 'ไข่ไก่', nameEn: 'Egg', bgTint: '#FEFCE8', accentColor: '#D97706' },
  lime: { id: 'lime', nameTh: 'มะนาว', nameEn: 'Lime', bgTint: '#ECFCCB', accentColor: '#4D7C0F' },
  pork: { id: 'pork', nameTh: 'หมูชาชู', nameEn: 'Chashu', bgTint: '#FCE7F3', accentColor: '#9D174D' },
  scallion: { id: 'scallion', nameTh: 'ต้นหอม', nameEn: 'Scallion', bgTint: '#DCFCE7', accentColor: '#15803D' },
  flour: { id: 'flour', nameTh: 'แป้งเค้ก', nameEn: 'Flour', bgTint: '#F5F5F4', accentColor: '#78716C' },
  matcha: { id: 'matcha', nameTh: 'ผงมัทฉะ', nameEn: 'Matcha', bgTint: '#ECFDF5', accentColor: '#047857' },
  cream: { id: 'cream', nameTh: 'วิปครีม', nameEn: 'Cream', bgTint: '#F8FAFC', accentColor: '#475569' },
  strawberry: { id: 'strawberry', nameTh: 'สตรอว์เบอร์รี', nameEn: 'Strawberry', bgTint: '#FFE4E6', accentColor: '#E11D48' },
  butter: { id: 'butter', nameTh: 'เนยสมุนไพร', nameEn: 'Butter', bgTint: '#FEF9C3', accentColor: '#A16207' },
  potato: { id: 'potato', nameTh: 'มันฝรั่ง', nameEn: 'Potato', bgTint: '#FEF3C7', accentColor: '#92400E' },
};

export const RECIPES: Record<RecipeId, RecipeDef> = {
  burger: {
    id: 'burger',
    nameTh: 'เบอร์เกอร์ชีส',
    nameEn: 'Cheeseburger',
    imageUrl: '/src/assets/images/dish_burger_1798195726044.jpg',
    price: 70,
    unlockCost: 0,
    cookSeconds: 2.6,
    patienceSeconds: 42,
    ingredients: ['bun', 'beef', 'cheese', 'tomato'],
    stepsTh: ['หยิบวัตถุดิบ 4 อย่าง', 'ย่างในกระทะให้หอม', 'จัดจานแล้วเสิร์ฟ'],
    cookingVerbTh: 'ย่างเบอร์เกอร์',
    plateLabelTh: 'ประกบขนมปังและจัดจาน',
  },
  padthai: {
    id: 'padthai',
    nameTh: 'ผัดไทยกุ้งสด',
    nameEn: 'Shrimp Pad Thai',
    imageUrl: '/src/assets/images/dish_padthai_1798195725998.jpg',
    price: 85,
    unlockCost: 0,
    cookSeconds: 3.0,
    patienceSeconds: 45,
    ingredients: ['noodle', 'shrimp', 'egg', 'lime'],
    stepsTh: ['เลือกเส้น กุ้ง ไข่ มะนาว', 'ผัดไฟแรงในกระทะ', 'บีบมะนาวจัดจานเสิร์ฟ'],
    cookingVerbTh: 'ผัดไทยไฟแรง',
    plateLabelTh: 'โรยถั่วและจัดจาน',
  },
  ramen: {
    id: 'ramen',
    nameTh: 'ราเมนหมูชาชู',
    nameEn: 'Tonkotsu Ramen',
    imageUrl: '/src/assets/images/dish_ramen_1798195726464.jpg',
    price: 110,
    unlockCost: 180,
    cookSeconds: 3.4,
    patienceSeconds: 46,
    ingredients: ['noodle', 'pork', 'egg', 'scallion'],
    stepsTh: ['เตรียมเส้น หมู ไข่ ต้นหอม', 'ต้มซุปกระดูกหมูจนหอม', 'วางท็อปปิ้งจัดชามเสิร์ฟ'],
    cookingVerbTh: 'ต้มราเมน',
    plateLabelTh: 'วางหมูชาชูและไข่ยางมะตูม',
  },
  matcha_cake: {
    id: 'matcha_cake',
    nameTh: 'เค้กมัทฉะสตรอว์เบอร์รี',
    nameEn: 'Matcha Shortcake',
    imageUrl: '/src/assets/images/dish_matcha_cake_1798195728662.jpg',
    price: 120,
    unlockCost: 240,
    cookSeconds: 3.2,
    patienceSeconds: 48,
    ingredients: ['flour', 'matcha', 'cream', 'strawberry'],
    stepsTh: ['เตรียมแป้ง มัทฉะ ครีม เบอร์รี', 'อบเนื้อเค้กให้ฟูนุ่ม', 'แต่งหน้าเค้กจัดจานเสิร์ฟ'],
    cookingVerbTh: 'อบเค้กมัทฉะ',
    plateLabelTh: 'ปาดครีมและวางสตรอว์เบอร์รี',
  },
  steak: {
    id: 'steak',
    nameTh: 'สเต๊กเนื้อสมุนไพร',
    nameEn: 'Herb Butter Steak',
    imageUrl: '/src/assets/images/dish_steak_1798195726582.jpg',
    price: 160,
    unlockCost: 360,
    cookSeconds: 3.8,
    patienceSeconds: 50,
    ingredients: ['beef', 'butter', 'tomato', 'potato'],
    stepsTh: ['เตรียมเนื้อ เนย มะเขือเทศ มันฝรั่ง', 'จี่เนื้อบนกระทะไฟกลาง', 'ราดเนยสมุนไพรจัดจานเสิร์ฟ'],
    cookingVerbTh: 'ย่างสเต๊กเนื้อ',
    plateLabelTh: 'จัดคู่เฟรนช์ฟรายส์และมะเขือเทศ',
  },
};

export const RECIPE_ORDER: RecipeId[] = ['burger', 'padthai', 'ramen', 'matcha_cake', 'steak'];

export const CUSTOMER_PERSONAS: CustomerPersona[] = [
  { nameTh: 'มิ้นท์', shirtColor: '#16A34A', hairColor: '#3B2820', skinColor: '#F6D1B8', accentColor: '#DCFCE7' },
  { nameTh: 'ต้นกล้า', shirtColor: '#2563EB', hairColor: '#1E293B', skinColor: '#E9BE9F', accentColor: '#DBEAFE' },
  { nameTh: 'แพรวา', shirtColor: '#E11D48', hairColor: '#4A2C2A', skinColor: '#F7D7C4', accentColor: '#FFE4E6' },
  { nameTh: 'ภูมิ', shirtColor: '#D97706', hairColor: '#27272A', skinColor: '#E0B28F', accentColor: '#FEF3C7' },
  { nameTh: 'ใบเฟิร์น', shirtColor: '#0D9488', hairColor: '#3F271E', skinColor: '#F4CEB6', accentColor: '#CCFBF1' },
  { nameTh: 'ก้องภพ', shirtColor: '#7C3AED', hairColor: '#18181B', skinColor: '#E6BC9B', accentColor: '#EDE9FE' },
  { nameTh: 'ข้าวหอม', shirtColor: '#EA580C', hairColor: '#422006', skinColor: '#F8D8C2', accentColor: '#FFEDD5' },
  { nameTh: 'ธีร์', shirtColor: '#0284C7', hairColor: '#292524', skinColor: '#DFB08C', accentColor: '#E0F2FE' },
];

export interface UpgradeCatalogItem {
  key: keyof UpgradeLevels;
  titleTh: string;
  descTh: string;
  maxLevel: number;
  costs: [number, number]; // cost for Lv1->Lv2, Lv2->Lv3
  levelLabels: [string, string, string];
}

export const UPGRADE_CATALOG: UpgradeCatalogItem[] = [
  {
    key: 'seats',
    titleTh: 'ขยายที่นั่งลูกค้า',
    descTh: 'รับออเดอร์ลูกค้าพร้อมกันได้มากขึ้น เพิ่มรายได้ต่อวัน',
    maxLevel: 3,
    costs: [160, 320],
    levelLabels: ['2 ที่นั่ง', '3 ที่นั่ง', '4 ที่นั่ง'],
  },
  {
    key: 'stove',
    titleTh: 'อัปเกรดเตาไฟแรง',
    descTh: 'ปรุงอาหารสุกไวขึ้น ลดเวลารอของลูกค้า',
    maxLevel: 3,
    costs: [140, 280],
    levelLabels: ['ความเร็วปกติ', 'ไวขึ้น +35%', 'ไวขึ้น +75%'],
  },
  {
    key: 'decor',
    titleTh: 'ตกแต่งร้าน & แอร์เย็น',
    descTh: 'บรรยากาศสบาย ทำให้ลูกค้ารอนานขึ้นอย่างใจเย็น',
    maxLevel: 3,
    costs: [120, 250],
    levelLabels: ['เวลารอปกติ', 'รอนานขึ้น +8 วิ', 'รอนานขึ้น +16 วิ'],
  },
  {
    key: 'plating',
    titleTh: 'ชุดจานพรีเมียม',
    descTh: 'เสิร์ฟสวยงาม เพิ่มเงินทิปจากลูกค้าที่ประทับใจ',
    maxLevel: 3,
    costs: [150, 300],
    levelLabels: ['ทิปปกติ', 'ทิปเพิ่ม +25%', 'ทิปเพิ่ม +55%'],
  },
];

export function getMaxSeats(level: number): number {
  return Math.min(4, 1 + Math.max(1, level));
}

export function getCookSpeedMultiplier(level: number): number {
  if (level >= 3) return 1.75;
  if (level === 2) return 1.35;
  return 1.0;
}

export function getPatienceBonusSeconds(level: number): number {
  if (level >= 3) return 16;
  if (level === 2) return 8;
  return 0;
}

export function getTipMultiplier(level: number): number {
  if (level >= 3) return 1.55;
  if (level === 2) return 1.25;
  return 1.0;
}

export function getShopTierName(unlockedCount: number, seatsLevel: number): string {
  if (unlockedCount >= 5 && seatsLevel >= 3) return 'ภัตตาคาร 5 ดาว';
  if (unlockedCount >= 4) return 'บิสโทรยอดนิยม';
  if (unlockedCount >= 3) return 'คาเฟ่สุดน่ารัก';
  return 'ครัวเล็กอบอุ่น';
}

export function getDayConfig(day: number): {
  shiftSeconds: number;
  targetCoins: number;
  spawnIntervalMin: number;
  spawnIntervalMax: number;
} {
  const shiftSeconds = Math.min(120, 75 + (day - 1) * 6);
  const targetCoins = 220 + (day - 1) * 110;
  const spawnIntervalMin = Math.max(3.5, 7.5 - (day - 1) * 0.55);
  const spawnIntervalMax = Math.max(6.0, 12.0 - (day - 1) * 0.7);
  return { shiftSeconds, targetCoins, spawnIntervalMin, spawnIntervalMax };
}

export const DEFAULT_SAVE: GameSaveData = {
  day: 1,
  coins: 0,
  totalServed: 0,
  bestDayEarnings: 0,
  unlockedRecipes: ['burger', 'padthai'],
  upgrades: {
    seats: 1,
    stove: 1,
    decor: 1,
    plating: 1,
  },
  soundEnabled: true,
};

export const SAVE_STORAGE_KEY = 'cooking_time_save_v1';

export function loadSaveData(): GameSaveData {
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return DEFAULT_SAVE;
    const parsed = JSON.parse(raw) as Partial<GameSaveData>;
    const validRecipes = Array.isArray(parsed.unlockedRecipes)
      ? parsed.unlockedRecipes.filter((id): id is RecipeId => id in RECIPES)
      : DEFAULT_SAVE.unlockedRecipes;
    return {
      day: typeof parsed.day === 'number' && parsed.day >= 1 ? Math.floor(parsed.day) : 1,
      coins: typeof parsed.coins === 'number' && parsed.coins >= 0 ? Math.floor(parsed.coins) : 0,
      totalServed: typeof parsed.totalServed === 'number' ? Math.max(0, Math.floor(parsed.totalServed)) : 0,
      bestDayEarnings: typeof parsed.bestDayEarnings === 'number' ? Math.max(0, Math.floor(parsed.bestDayEarnings)) : 0,
      unlockedRecipes: validRecipes.length > 0 ? validRecipes : ['burger', 'padthai'],
      upgrades: {
        seats: Math.min(3, Math.max(1, Number(parsed.upgrades?.seats) || 1)),
        stove: Math.min(3, Math.max(1, Number(parsed.upgrades?.stove) || 1)),
        decor: Math.min(3, Math.max(1, Number(parsed.upgrades?.decor) || 1)),
        plating: Math.min(3, Math.max(1, Number(parsed.upgrades?.plating) || 1)),
      },
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    };
  } catch {
    return DEFAULT_SAVE;
  }
}

export function persistSaveData(data: GameSaveData): void {
  try {
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
}
