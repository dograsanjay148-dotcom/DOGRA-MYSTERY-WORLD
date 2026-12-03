import { generateDailyMissions } from '../data/gameData';
import { Difficulty, Language, SaveData } from '../types/game';

const STORAGE_KEY = 'dogra_mystery_world_save_v1';

export function getTodayDateStr(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function createInitialSave(): SaveData {
  const today = getTodayDateStr();
  return {
    playerName: 'Explorer Dogra',
    language: 'en',
    difficulty: 'normal',
    sfxEnabled: true,
    musicEnabled: true,
    coins: 120,
    diamonds: 10,
    totalScore: 0,
    equippedOutfitId: 'dogra_explorer',
    unlockedOutfits: ['dogra_explorer'],
    levelProgress: {},
    unlockedLevelNumber: 1,
    stats: {
      missionsCompleted: 0,
      totalRelics: 0,
      totalOrbs: 0,
      puzzlesSolved: 0,
      chestsOpened: 0,
      pulsesUsed: 0,
    },
    dailyDate: today,
    dailyMissions: generateDailyMissions(today),
    lastDailyGiftDate: '',
    dailyStreak: 0,
    claimedMilestones: [],
  };
}

export function loadSaveData(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const init = createInitialSave();
      saveGameData(init);
      return init;
    }
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const base = createInitialSave();
    const today = getTodayDateStr();

    const merged: SaveData = {
      ...base,
      ...parsed,
      stats: { ...base.stats, ...(parsed.stats || {}) },
      levelProgress: parsed.levelProgress || {},
      unlockedOutfits: Array.isArray(parsed.unlockedOutfits) && parsed.unlockedOutfits.length > 0
        ? parsed.unlockedOutfits
        : ['dogra_explorer'],
      claimedMilestones: Array.isArray(parsed.claimedMilestones) ? parsed.claimedMilestones : [],
      dailyDate: parsed.dailyDate === today ? today : today,
      dailyMissions:
        parsed.dailyDate === today && Array.isArray(parsed.dailyMissions) && parsed.dailyMissions.length === 3
          ? parsed.dailyMissions
          : generateDailyMissions(today),
    };
    return merged;
  } catch {
    return createInitialSave();
  }
}

export function saveGameData(data: SaveData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota errors
  }
}

export function resetSaveData(): SaveData {
  const fresh = createInitialSave();
  saveGameData(fresh);
  return fresh;
}

export function getTotalStars(save: SaveData): number {
  return Object.values(save.levelProgress).reduce((sum, item) => sum + (item.stars || 0), 0);
}

export function getDifficultyMultiplier(difficulty: Difficulty): number {
  if (difficulty === 'easy') return 1.0;
  if (difficulty === 'hard') return 2.2;
  return 1.5;
}

export function getLanguageLabel(lang: Language): string {
  return lang === 'hi' ? 'हिन्दी' : 'English';
}
