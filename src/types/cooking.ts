export type ScreenMode = 'TITLE' | 'PLAYING' | 'DAY_SUMMARY' | 'SHOP' | 'HOW_TO_PLAY';

export type IngredientId =
  | 'bun'
  | 'beef'
  | 'cheese'
  | 'tomato'
  | 'noodle'
  | 'shrimp'
  | 'egg'
  | 'lime'
  | 'pork'
  | 'scallion'
  | 'flour'
  | 'matcha'
  | 'cream'
  | 'strawberry'
  | 'butter'
  | 'potato';

export interface IngredientDef {
  id: IngredientId;
  nameTh: string;
  nameEn: string;
  bgTint: string;
  accentColor: string;
}

export type RecipeId = 'burger' | 'padthai' | 'ramen' | 'matcha_cake' | 'steak';

export interface RecipeDef {
  id: RecipeId;
  nameTh: string;
  nameEn: string;
  imageUrl: string;
  price: number;
  unlockCost: number;
  cookSeconds: number;
  patienceSeconds: number;
  ingredients: IngredientId[];
  stepsTh: [string, string, string];
  cookingVerbTh: string;
  plateLabelTh: string;
}

export interface CustomerPersona {
  nameTh: string;
  shirtColor: string;
  hairColor: string;
  skinColor: string;
  accentColor: string;
}

export interface CustomerOrder {
  id: string;
  seatIndex: number;
  persona: CustomerPersona;
  recipeId: RecipeId;
  totalPatience: number;
  remainingPatience: number;
  createdAt: number;
  leaving?: boolean;
}

export type StationPhase = 'PREP' | 'COOKING' | 'READY' | 'PLATED';

export interface UpgradeLevels {
  seats: number;     // 1..3 -> 2, 3, 4 seats
  stove: number;     // 1..3 -> 1.0x, 1.35x, 1.75x cook speed
  decor: number;     // 1..3 -> +0s, +9s, +18s patience
  plating: number;   // 1..3 -> +0%, +25%, +55% tip bonus
}

export interface GameSaveData {
  day: number;
  coins: number;
  totalServed: number;
  bestDayEarnings: number;
  unlockedRecipes: RecipeId[];
  upgrades: UpgradeLevels;
  soundEnabled: boolean;
}

export interface ServedItemLog {
  id: string;
  recipeId: RecipeId;
  customerName: string;
  basePrice: number;
  tip: number;
  waitSeconds: number;
  satisfaction: number; // 0..100
}

export interface DayResult {
  day: number;
  targetCoins: number;
  earnedCoins: number;
  totalTips: number;
  servedCount: number;
  missedCount: number;
  avgSatisfaction: number;
  avgWaitSeconds: number;
  grade: 'S' | 'A' | 'B' | 'C';
  servedItems: ServedItemLog[];
  dayGoalMet: boolean;
}

export interface FloatingNotice {
  id: number;
  text: string;
  subtext?: string;
  tone: 'gold' | 'green' | 'red' | 'amber';
}
