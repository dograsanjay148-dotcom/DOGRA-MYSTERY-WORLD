import { useCallback, useEffect, useMemo, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { ALL_MISSIONS } from './data/gameData';
import { CharacterSelectScreen } from './screens/CharacterSelectScreen';
import { GameplayScreen } from './screens/GameplayScreen';
import { IntroScreen } from './screens/IntroScreen';
import { LeaderboardScreen } from './screens/LeaderboardScreen';
import { LoadingScreen } from './screens/LoadingScreen';
import { MainMenuScreen } from './screens/MainMenuScreen';
import { MissionCompleteScreen } from './screens/MissionCompleteScreen';
import { RewardsScreen } from './screens/RewardsScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { WorldSelectScreen } from './screens/WorldSelectScreen';
import {
  AchievementMilestone,
  DailyMissionState,
  Difficulty,
  Language,
  MissionConfig,
  MissionResult,
  OutfitConfig,
  SaveData,
  ScreenId,
} from './types/game';
import {
  getTodayDateStr,
  getTotalStars,
  loadSaveData,
  resetSaveData,
  saveGameData,
} from './utils/storage';
import {
  notifyAndroidGameReady,
  setAndroidKeepScreenOn,
  triggerHaptic,
} from './utils/androidBridge';

const CLIENT_ID_KEY = 'dogra_mystery_client_id';

function getOrCreateClientId(): string {
  try {
    let id = localStorage.getItem(CLIENT_ID_KEY);
    if (!id) {
      id = `dogra-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(CLIENT_ID_KEY, id);
    }
    return id;
  } catch {
    return 'dogra-guest';
  }
}

export default function App() {
  const [save, setSave] = useState<SaveData>(() => loadSaveData());
  const [screen, setScreen] = useState<ScreenId>('intro');
  const [loadingTarget, setLoadingTarget] = useState<ScreenId>('menu');
  const [activeMission, setActiveMission] = useState<MissionConfig>(ALL_MISSIONS[0]);
  const [lastResult, setLastResult] = useState<MissionResult | null>(null);
  const clientId = useMemo(() => getOrCreateClientId(), []);

  useEffect(() => {
    notifyAndroidGameReady();
  }, []);

  useEffect(() => {
    setAndroidKeepScreenOn(screen === 'gameplay');
  }, [screen]);

  useEffect(() => {
    const onAndroidBack = () => {
      if (screen === 'characters' || screen === 'worlds' || screen === 'rewards' || screen === 'leaderboard' || screen === 'settings') {
        soundEngine.playClick();
        setScreen('menu');
      } else if (screen === 'complete') {
        soundEngine.playClick();
        setScreen('menu');
      }
    };
    window.addEventListener('dogra:android-back', onAndroidBack);
    return () => window.removeEventListener('dogra:android-back', onAndroidBack);
  }, [screen]);

  useEffect(() => {
    soundEngine.setSettings(save.sfxEnabled, save.musicEnabled);
    saveGameData(save);
  }, [save]);

  const syncLeaderboard = useCallback(
    async (nextSave: SaveData) => {
      try {
        await fetch('/api/leaderboard', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            clientId,
            playerName: nextSave.playerName,
            score: nextSave.totalScore,
            stars: getTotalStars(nextSave),
            missionsCompleted: nextSave.stats.missionsCompleted,
            outfitId: nextSave.equippedOutfitId,
            difficulty: nextSave.difficulty,
          }),
        });
      } catch {
        // Offline safe
      }
    },
    [clientId]
  );

  const navigate = (target: ScreenId) => {
    soundEngine.playClick();
    triggerHaptic(14);
    setScreen(target);
  };

  const startMissionWithLoading = (mission: MissionConfig) => {
    soundEngine.playClick();
    setActiveMission(mission);
    setLoadingTarget('gameplay');
    setScreen('loading');
  };

  const toggleLanguage = () => {
    soundEngine.playClick();
    setSave((prev) => ({ ...prev, language: prev.language === 'en' ? 'hi' : 'en' }));
  };

  const setLanguage = (language: Language) => {
    soundEngine.playClick();
    setSave((prev) => ({ ...prev, language }));
  };

  const setDifficulty = (difficulty: Difficulty) => {
    soundEngine.playClick();
    setSave((prev) => ({ ...prev, difficulty }));
  };

  const handleSelectOutfit = (outfit: OutfitConfig) => {
    soundEngine.playClick();
    setSave((prev) => {
      if (prev.unlockedOutfits.includes(outfit.id)) {
        return { ...prev, equippedOutfitId: outfit.id };
      }
      if (prev.coins < outfit.costCoins || prev.diamonds < outfit.costDiamonds) {
        return prev;
      }
      soundEngine.playPickupRelic();
      return {
        ...prev,
        coins: prev.coins - outfit.costCoins,
        diamonds: prev.diamonds - outfit.costDiamonds,
        unlockedOutfits: [...prev.unlockedOutfits, outfit.id],
        equippedOutfitId: outfit.id,
      };
    });
  };

  const handleSpendHint = (): boolean => {
    if (save.coins < 25) return false;
    setSave((prev) => ({ ...prev, coins: Math.max(0, prev.coins - 25) }));
    return true;
  };

  const handleStatIncrement = useCallback(
    (type: 'orbs' | 'relics' | 'chests' | 'pulse' | 'puzzle') => {
      setSave((prev) => {
        const nextStats = { ...prev.stats };
        if (type === 'orbs') nextStats.totalOrbs += 1;
        if (type === 'relics') nextStats.totalRelics += 1;
        if (type === 'chests') nextStats.chestsOpened += 1;
        if (type === 'pulse') nextStats.pulsesUsed += 1;
        if (type === 'puzzle') nextStats.puzzlesSolved += 1;

        const nextDaily = prev.dailyMissions.map((dm) => {
          if (dm.type === 'orbs' && type === 'orbs') return { ...dm, progress: dm.progress + 1 };
          if (dm.type === 'relics' && type === 'relics') return { ...dm, progress: dm.progress + 1 };
          if (dm.type === 'chests' && type === 'chests') return { ...dm, progress: dm.progress + 1 };
          if (dm.type === 'puzzles' && type === 'puzzle') return { ...dm, progress: dm.progress + 1 };
          return dm;
        });

        return { ...prev, stats: nextStats, dailyMissions: nextDaily };
      });
    },
    []
  );

  const handleMissionComplete = useCallback(
    (result: MissionResult) => {
      setLastResult(result);
      setSave((prev) => {
        const existing = prev.levelProgress[result.mission.id];
        const nextLevelProgress = {
          ...prev.levelProgress,
          [result.mission.id]: {
            stars: Math.max(existing?.stars || 0, result.stars),
            bestScore: Math.max(existing?.bestScore || 0, result.score),
            bestTimeSec: existing ? Math.min(existing.bestTimeSec, result.timeSec) : result.timeSec,
          },
        };

        const nextDaily = prev.dailyMissions.map((dm) =>
          dm.type === 'missions' ? { ...dm, progress: dm.progress + 1 } : dm
        );

        const nextSave: SaveData = {
          ...prev,
          coins: prev.coins + result.coinsEarned,
          diamonds: prev.diamonds + result.diamondsEarned,
          totalScore: prev.totalScore + result.score,
          unlockedLevelNumber: Math.min(
            120,
            Math.max(prev.unlockedLevelNumber, result.mission.globalNumber + 1)
          ),
          levelProgress: nextLevelProgress,
          stats: {
            ...prev.stats,
            missionsCompleted: prev.stats.missionsCompleted + 1,
          },
          dailyMissions: nextDaily,
        };

        syncLeaderboard(nextSave);
        return nextSave;
      });
      setScreen('complete');
    },
    [syncLeaderboard]
  );

  const handleClaimDailyGift = () => {
    const today = getTodayDateStr();
    if (save.lastDailyGiftDate === today) return;
    soundEngine.playPickupRelic();
    setSave((prev) => ({
      ...prev,
      coins: prev.coins + 100,
      diamonds: prev.diamonds + 5,
      lastDailyGiftDate: today,
      dailyStreak: prev.dailyStreak + 1,
    }));
  };

  const handleClaimDailyMission = (dm: DailyMissionState) => {
    if (dm.claimed || dm.progress < dm.target) return;
    soundEngine.playPickupRelic();
    setSave((prev) => ({
      ...prev,
      coins: prev.coins + dm.rewardCoins,
      diamonds: prev.diamonds + dm.rewardDiamonds,
      dailyMissions: prev.dailyMissions.map((item) =>
        item.id === dm.id ? { ...item, claimed: true } : item
      ),
    }));
  };

  const handleClaimMilestone = (ms: AchievementMilestone) => {
    if (save.claimedMilestones.includes(ms.id)) return;
    soundEngine.playPickupRelic();
    setSave((prev) => ({
      ...prev,
      coins: prev.coins + ms.rewardCoins,
      diamonds: prev.diamonds + ms.rewardDiamonds,
      claimedMilestones: [...prev.claimedMilestones, ms.id],
    }));
  };

  const handleResetProgress = () => {
    soundEngine.playClick();
    const fresh = resetSaveData();
    setSave(fresh);
  };

  return (
    <div className="h-full w-full overflow-hidden bg-[#090d16]">
      {screen === 'intro' && (
        <IntroScreen
          lang={save.language}
          onToggleLanguage={toggleLanguage}
          onEnter={() => {
            soundEngine.playClick();
            setLoadingTarget('menu');
            setScreen('loading');
          }}
        />
      )}

      {screen === 'loading' && (
        <LoadingScreen
          lang={save.language}
          durationMs={loadingTarget === 'gameplay' ? 1100 : 1350}
          onComplete={() => setScreen(loadingTarget)}
        />
      )}

      {screen === 'menu' && (
        <MainMenuScreen
          save={save}
          onNavigate={navigate}
          onStartMission={startMissionWithLoading}
          onToggleLanguage={toggleLanguage}
          onChangeDifficulty={setDifficulty}
        />
      )}

      {screen === 'characters' && (
        <CharacterSelectScreen
          save={save}
          onBack={() => navigate('menu')}
          onSelectOutfit={handleSelectOutfit}
        />
      )}

      {screen === 'worlds' && (
        <WorldSelectScreen
          save={save}
          onBack={() => navigate('menu')}
          onSelectMission={startMissionWithLoading}
        />
      )}

      {screen === 'gameplay' && (
        <GameplayScreen
          save={save}
          mission={activeMission}
          onSpendHint={handleSpendHint}
          onStatIncrement={handleStatIncrement}
          onMissionComplete={handleMissionComplete}
          onExitToMenu={() => navigate('menu')}
        />
      )}

      {screen === 'complete' && lastResult && (
        <MissionCompleteScreen
          lang={save.language}
          result={lastResult}
          onNextMission={startMissionWithLoading}
          onReplay={startMissionWithLoading}
          onMainMenu={() => navigate('menu')}
        />
      )}

      {screen === 'rewards' && (
        <RewardsScreen
          save={save}
          onBack={() => navigate('menu')}
          onClaimDailyGift={handleClaimDailyGift}
          onClaimDailyMission={handleClaimDailyMission}
          onClaimMilestone={handleClaimMilestone}
        />
      )}

      {screen === 'leaderboard' && (
        <LeaderboardScreen
          save={save}
          clientId={clientId}
          onBack={() => navigate('menu')}
          onUpdatePlayerName={(playerName) => setSave((prev) => ({ ...prev, playerName }))}
        />
      )}

      {screen === 'settings' && (
        <SettingsScreen
          save={save}
          onBack={() => navigate('menu')}
          onSetLanguage={setLanguage}
          onSetDifficulty={setDifficulty}
          onToggleSfx={() =>
            setSave((prev) => ({ ...prev, sfxEnabled: !prev.sfxEnabled }))
          }
          onToggleMusic={() =>
            setSave((prev) => ({ ...prev, musicEnabled: !prev.musicEnabled }))
          }
          onResetProgress={handleResetProgress}
        />
      )}
    </div>
  );
}
