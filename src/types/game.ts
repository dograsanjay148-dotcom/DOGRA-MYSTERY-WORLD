export type Language = 'en' | 'hi';

export type Difficulty = 'easy' | 'normal' | 'hard';

export type ScreenId =
  | 'intro'
  | 'loading'
  | 'menu'
  | 'characters'
  | 'worlds'
  | 'gameplay'
  | 'complete'
  | 'rewards'
  | 'leaderboard'
  | 'settings';

export type WorldId =
  | 'emerald_ruins'
  | 'ember_caverns'
  | 'celestial_sanctum'
  | 'frozen_citadel';

export type PuzzleType =
  | 'arcane_dial'
  | 'elemental_memory'
  | 'sacred_matrix'
  | 'rune_cipher';

export interface WorldConfig {
  id: WorldId;
  order: number;
  nameEn: string;
  nameHi: string;
  subtitleEn: string;
  subtitleHi: string;
  descriptionEn: string;
  descriptionHi: string;
  image: string;
  unlockStars: number;
  accentHex: string;
  skyHex: string;
  fogHex: string;
  groundPrimary: string;
  groundSecondary: string;
  ambientHex: string;
  keyLightHex: string;
  crystalHex: string;
}

export interface OutfitConfig {
  id: string;
  nameEn: string;
  nameHi: string;
  titleEn: string;
  titleHi: string;
  descriptionEn: string;
  descriptionHi: string;
  costCoins: number;
  costDiamonds: number;
  speedBonus: number;
  pulseRangeBonus: number;
  tunicColor: string;
  accentColor: string;
  capeColor: string;
  visorColor: string;
  trimColor: string;
  metalness: number;
  roughness: number;
}

export interface MissionConfig {
  id: string;
  globalNumber: number; // 1..120
  worldId: WorldId;
  levelInWorld: number; // 1..30
  titleEn: string;
  titleHi: string;
  objectiveEn: string;
  objectiveHi: string;
  puzzleType: PuzzleType;
  relicsCount: number;
  orbsCount: number;
  chestsCount: number;
  sentinelsCount: number;
  hazardsCount: number;
  parTimeSec: number;
  rewardCoins: number;
  rewardDiamonds: number;
  seed: number;
}

export interface DailyMissionState {
  id: string;
  type: 'orbs' | 'puzzles' | 'relics' | 'missions' | 'chests';
  titleEn: string;
  titleHi: string;
  target: number;
  progress: number;
  rewardCoins: number;
  rewardDiamonds: number;
  claimed: boolean;
}

export interface AchievementMilestone {
  id: string;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
  metric: 'missionsCompleted' | 'totalRelics' | 'totalOrbs' | 'totalStars' | 'puzzlesSolved' | 'chestsOpened';
  target: number;
  rewardCoins: number;
  rewardDiamonds: number;
}

export interface LevelProgress {
  stars: number; // 1..3
  bestScore: number;
  bestTimeSec: number;
}

export interface SaveData {
  playerName: string;
  language: Language;
  difficulty: Difficulty;
  sfxEnabled: boolean;
  musicEnabled: boolean;
  coins: number;
  diamonds: number;
  totalScore: number;
  equippedOutfitId: string;
  unlockedOutfits: string[];
  levelProgress: Record<string, LevelProgress>;
  unlockedLevelNumber: number; // highest unlocked global level 1..120
  stats: {
    missionsCompleted: number;
    totalRelics: number;
    totalOrbs: number;
    puzzlesSolved: number;
    chestsOpened: number;
    pulsesUsed: number;
  };
  dailyDate: string;
  dailyMissions: DailyMissionState[];
  lastDailyGiftDate: string;
  dailyStreak: number;
  claimedMilestones: string[];
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  score: number;
  stars: number;
  missionsCompleted: number;
  outfitId: string;
  difficulty: Difficulty;
  isCurrentPlayer?: boolean;
  updatedAt: string;
}

export interface GameplayHudState {
  hearts: number;
  maxHearts: number;
  energy: number;
  maxEnergy: number;
  pulseCooldown: number; // 0..1 (0 = ready)
  relicsFound: number;
  relicsTotal: number;
  orbsCollected: number;
  orbsTotal: number;
  chestsOpened: number;
  chestsTotal: number;
  coinsEarned: number;
  diamondsEarned: number;
  score: number;
  elapsedSec: number;
  doorUnlocked: boolean;
  nearPrompt: null | {
    kind: 'door' | 'chest' | 'portal';
    locked: boolean;
    id: string;
  };
  compassBearingDeg: number; // relative angle to nearest objective
  nearestDistMeters: number;
  toastText: string | null;
}

export interface MissionResult {
  mission: MissionConfig;
  score: number;
  stars: number;
  timeSec: number;
  coinsEarned: number;
  diamondsEarned: number;
  relicsFound: number;
  orbsCollected: number;
  chestsOpened: number;
  isNewBest: boolean;
}
