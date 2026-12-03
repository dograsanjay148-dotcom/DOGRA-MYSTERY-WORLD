import {
  AchievementMilestone,
  DailyMissionState,
  MissionConfig,
  OutfitConfig,
  PuzzleType,
  WorldConfig,
  WorldId,
} from '../types/game';

export const GAME_EMBLEM_URL = '/src/assets/images/emblem_dogra_mystery_1796294310712.jpg';

export const WORLDS: WorldConfig[] = [
  {
    id: 'emerald_ruins',
    order: 1,
    nameEn: 'Whispering Emerald Ruins',
    nameHi: 'रहस्यमयी हरित खंडहर',
    subtitleEn: 'Sanctuary of Ancient Spirit Trees',
    subtitleHi: 'प्राचीन आत्मा वृक्षों का मंदिर',
    descriptionEn: 'Moss-draped stone terraces suspended above golden mist, guarded by silent stone sentinels.',
    descriptionHi: 'सुनहरे कोहरे के ऊपर तैरते काई-ढके पत्थर के मंदिर और प्राचीन पहेलियाँ।',
    image: '/src/assets/images/world_emerald_ruins_1796294311322.jpg',
    unlockStars: 0,
    accentHex: '#10b981',
    skyHex: '#142623',
    fogHex: '#172e29',
    groundPrimary: '#243c32',
    groundSecondary: '#345746',
    ambientHex: '#6ee7b7',
    keyLightHex: '#fde68a',
    crystalHex: '#22d3ee',
  },
  {
    id: 'ember_caverns',
    order: 2,
    nameEn: 'Ember-Crystal Caverns',
    nameHi: 'अग्नि-स्फटिक गुफाएँ',
    subtitleEn: 'Volcanic Vaults of Living Amber',
    subtitleHi: 'जीवित अंबर और ज्वालामुखी की गुफा',
    descriptionEn: 'Dark basalt walkways spanning luminous magma fissures surrounded by glowing ruby spires.',
    descriptionHi: 'चमकते लावा और दमकते माणिक स्फटिकों से घिरे रहस्यमयी भूमिगत मार्ग।',
    image: '/src/assets/images/world_ember_caverns_1796294311153.jpg',
    unlockStars: 0,
    accentHex: '#f59e0b',
    skyHex: '#1e100d',
    fogHex: '#29140e',
    groundPrimary: '#2b1e1c',
    groundSecondary: '#472c26',
    ambientHex: '#fdba74',
    keyLightHex: '#fb923c',
    crystalHex: '#f97316',
  },
  {
    id: 'celestial_sanctum',
    order: 3,
    nameEn: 'Celestial Sky Sanctum',
    nameHi: 'दिव्य आकाश मंदिर',
    subtitleEn: 'Astral Citadels Above the Clouds',
    subtitleHi: 'बादलों के ऊपर स्वर्णिम नक्षत्र दुर्ग',
    descriptionEn: 'White marble terraces and rotating brass astrolabes suspended in twilight starlight.',
    descriptionHi: 'संध्या के तारों के बीच संगमरमर के चबूतरे और घूमते पीतल के नक्षत्र चक्र।',
    image: '/src/assets/images/world_celestial_sanctum_1796294311682.jpg',
    unlockStars: 0,
    accentHex: '#818cf8',
    skyHex: '#111631',
    fogHex: '#181f44',
    groundPrimary: '#313757',
    groundSecondary: '#4c527a',
    ambientHex: '#c7d2fe',
    keyLightHex: '#fef08a',
    crystalHex: '#a78bfa',
  },
  {
    id: 'frozen_citadel',
    order: 4,
    nameEn: 'Frozen Astral Citadel',
    nameHi: 'हिम नक्षत्र दुर्ग',
    subtitleEn: 'Aurora Sanctum of Eternal Ice',
    subtitleHi: 'शाश्वत हिम और अरोरा का लोक',
    descriptionEn: 'Sapphire glacier monoliths etched with glowing runes beneath shimmering polar auroras.',
    descriptionHi: 'चमकती ध्रुवीय रोशनी के नीचे रूनिक बर्फ के स्तंभ और हिम-स्फटिक पुल।',
    image: '/src/assets/images/world_frozen_citadel_1796294312523.jpg',
    unlockStars: 0,
    accentHex: '#38bdf8',
    skyHex: '#0b1b2b',
    fogHex: '#10283d',
    groundPrimary: '#1f3b52',
    groundSecondary: '#355c7d',
    ambientHex: '#bae6fd',
    keyLightHex: '#e0f2fe',
    crystalHex: '#2dd4bf',
  },
];

export const OUTFITS: OutfitConfig[] = [
  {
    id: 'dogra_explorer',
    nameEn: 'Dogra Explorer',
    nameHi: 'डोगरा खोजकर्ता',
    titleEn: 'Classic Sanctuary Seeker',
    titleHi: 'प्राचीन रहस्य साधक',
    descriptionEn: 'Signature emerald and burnished gold expedition tunic with an Aether Prism pack.',
    descriptionHi: 'सुनहरे किनारे वाला पारंपरिक हरित खोजकर्ता परिधान और ईथर प्रिज्म बैग।',
    costCoins: 0,
    costDiamonds: 0,
    speedBonus: 0,
    pulseRangeBonus: 0,
    tunicColor: '#0f766e',
    accentColor: '#f59e0b',
    capeColor: '#134e4a',
    visorColor: '#22d3ee',
    trimColor: '#fbbf24',
    metalness: 0.35,
    roughness: 0.45,
  },
  {
    id: 'solar_mystic',
    nameEn: 'Solar Mystic',
    nameHi: 'सूर्य साधक',
    titleEn: 'Sunstone Envoy',
    titleHi: 'सूर्य-मणि दूत',
    descriptionEn: 'Saffron and ivory vestments woven with radiant solar threads for swift movement.',
    descriptionHi: 'तेज गति के लिए केसरिया और स्वर्ण धागों से बुना दिव्य परिधान।',
    costCoins: 180,
    costDiamonds: 0,
    speedBonus: 8,
    pulseRangeBonus: 12,
    tunicColor: '#d97706',
    accentColor: '#fef3c7',
    capeColor: '#9a3412',
    visorColor: '#fde047',
    trimColor: '#f59e0b',
    metalness: 0.45,
    roughness: 0.35,
  },
  {
    id: 'shadow_seeker',
    nameEn: 'Shadow Seeker',
    nameHi: 'छाया अन्वेषक',
    titleEn: 'Phantom Labyrinth Strider',
    titleHi: 'गुप्त भूलभुलैया पथिक',
    descriptionEn: 'Obsidian stealth weave with amethyst resonance optics for expanded scan range.',
    descriptionHi: 'विस्तृत पल्स स्कैन क्षमता वाला गहन काला और नीलमणि कवच।',
    costCoins: 350,
    costDiamonds: 8,
    speedBonus: 14,
    pulseRangeBonus: 20,
    tunicColor: '#1e293b',
    accentColor: '#a855f7',
    capeColor: '#312e81',
    visorColor: '#e879f9',
    trimColor: '#c084fc',
    metalness: 0.6,
    roughness: 0.3,
  },
  {
    id: 'crystal_guardian',
    nameEn: 'Crystal Guardian',
    nameHi: 'स्फटिक रक्षक',
    titleEn: 'Sapphire Vault Warden',
    titleHi: 'नीलम तिजोरी रक्षक',
    descriptionEn: 'Forged sapphire plating with silvered filigree, balanced for cavern expeditions.',
    descriptionHi: 'चांदी और नीलम प्लेटों से निर्मित संतुलित स्फटिक कवच।',
    costCoins: 550,
    costDiamonds: 15,
    speedBonus: 18,
    pulseRangeBonus: 28,
    tunicColor: '#0369a1',
    accentColor: '#e2e8f0',
    capeColor: '#0c4a6e',
    visorColor: '#38bdf8',
    trimColor: '#94a3b8',
    metalness: 0.72,
    roughness: 0.25,
  },
  {
    id: 'royal_maharaja',
    nameEn: 'Royal Dogra Sovereign',
    nameHi: 'शाही डोगरा सम्राट',
    titleEn: 'Regal Crest of the Citadel',
    titleHi: 'दुर्ग का राजसी मुकुट',
    descriptionEn: 'Crimson velvet and gleaming 24k gold ceremonial armor crafted for master explorers.',
    descriptionHi: 'महारथी खोजकर्ताओं के लिए लाल मखमल और शुद्ध स्वर्ण से बना राजसी कवच।',
    costCoins: 900,
    costDiamonds: 25,
    speedBonus: 24,
    pulseRangeBonus: 36,
    tunicColor: '#991b1b',
    accentColor: '#fbbf24',
    capeColor: '#7f1d1d',
    visorColor: '#fef08a',
    trimColor: '#f59e0b',
    metalness: 0.8,
    roughness: 0.22,
  },
  {
    id: 'astral_sage',
    nameEn: 'Astral Starlight Sage',
    nameHi: 'नक्षत्र महर्षि',
    titleEn: 'Master of Every Mystery',
    titleHi: 'हर रहस्य के महागुरु',
    descriptionEn: 'Celestial indigo mantle infused with living starlight, granting peak agility & pulse.',
    descriptionHi: 'जीवित तारों की चमक से युक्त सर्वोच्च गति और पल्स शक्ति वाला दिव्य वस्त्र।',
    costCoins: 1400,
    costDiamonds: 45,
    speedBonus: 32,
    pulseRangeBonus: 50,
    tunicColor: '#312e81',
    accentColor: '#2dd4bf',
    capeColor: '#1e1b4b',
    visorColor: '#5eead4',
    trimColor: '#38bdf8',
    metalness: 0.65,
    roughness: 0.2,
  },
];

const LEVEL_ADJECTIVES_EN = [
  'Hidden', 'Whispering', 'Sunken', 'Golden', 'Silent', 'Astral', 'Shifting', 'Forgotten', 'Luminous', 'Sacred',
  'Veiled', 'Crimson', 'Echoing', 'Ancient', 'Mystic', 'Phantom', 'Radiant', 'Crystal', 'Timeless', 'Shattered',
  'Celestial', 'Ember', 'Twilight', 'Emerald', 'Sovereign', 'Runic', 'Obsidian', 'Infinite', 'Enchanted', 'Eternal',
];

const LEVEL_NOUNS_EN = [
  'Gate', 'Vault', 'Sanctum', 'Obelisk', 'Labyrinth', 'Reliquary', 'Bridge', 'Shrine', 'Astrolabe', 'Citadel',
  'Arch', 'Prism', 'Chamber', 'Terrace', 'Keystone', 'Courtyard', 'Pillar', 'Compass', 'Beacon', 'Spire',
  'Crypt', 'Orchard', 'Forge', 'Observatory', 'Gallery', 'Threshold', 'Bastion', 'Monolith', 'Altar', 'Crown',
];

const LEVEL_ADJECTIVES_HI = [
  'गुप्त', 'गूंजता', 'प्राचीन', 'स्वर्णिम', 'शांत', 'दिव्य', 'रहस्यमयी', 'विस्मृत', 'चमकता', 'पवित्र',
  'अदृश्य', 'रक्तमणि', 'प्रतिध्वनित', 'सनातन', 'मायावी', 'छाया', 'दीप्तिमान', 'स्फटिक', 'अनंत', 'खंडित',
  'आकाशीय', 'अग्नि', 'संध्या', 'हरित', 'शाही', 'रूनिक', 'काला', 'असीम', 'मंत्रमुग्ध', 'शाश्वत',
];

const LEVEL_NOUNS_HI = [
  'द्वार', 'तिजोरी', 'मंदिर', 'स्तंभ', 'भूलभुलैया', 'मंजूषा', 'सेतु', 'पीठ', 'नक्षत्रचक्र', 'दुर्ग',
  'तोरण', 'प्रिज्म', 'कक्ष', 'चबूतरा', 'शिला', 'प्रांगण', 'मीनार', 'दिशासूचक', 'दीपस्तंभ', 'शिखर',
  'गुहा', 'उपवन', 'अग्निकुंड', 'वेधशाला', 'वीथी', 'देहली', 'गढ़', 'प्रस्तर', 'वेदी', 'मुकुट',
];

const PUZZLE_TYPES: PuzzleType[] = ['arcane_dial', 'elemental_memory', 'sacred_matrix', 'rune_cipher'];

export function buildAllMissions(): MissionConfig[] {
  const missions: MissionConfig[] = [];
  let globalNumber = 1;

  for (const world of WORLDS) {
    for (let lvl = 1; lvl <= 30; lvl++) {
      const adjIdx = (lvl * 3 + world.order * 7) % LEVEL_ADJECTIVES_EN.length;
      const nounIdx = (lvl * 5 + world.order * 11) % LEVEL_NOUNS_EN.length;
      const puzzleType = PUZZLE_TYPES[(lvl + world.order) % PUZZLE_TYPES.length];

      const relicsCount = Math.min(5, 2 + Math.floor((lvl - 1) / 8));
      const orbsCount = 6 + Math.min(10, Math.floor(lvl / 3));
      const chestsCount = lvl % 2 === 0 ? 2 : 1;
      const sentinelsCount = Math.min(6, 1 + Math.floor((lvl + world.order * 2) / 6));
      const hazardsCount = Math.min(8, 1 + Math.floor(lvl / 4));
      const parTimeSec = 75 + relicsCount * 15 + Math.floor(lvl * 1.5);

      missions.push({
        id: `${world.id}_${lvl}`,
        globalNumber,
        worldId: world.id,
        levelInWorld: lvl,
        titleEn: `The ${LEVEL_ADJECTIVES_EN[adjIdx]} ${LEVEL_NOUNS_EN[nounIdx]}`,
        titleHi: `${LEVEL_ADJECTIVES_HI[adjIdx]} ${LEVEL_NOUNS_HI[nounIdx]}`,
        objectiveEn: `Recover ${relicsCount} hidden relics, collect energy orbs & unseal the Secret Door.`,
        objectiveHi: `${relicsCount} गुप्त अवशेष खोजें, ऊर्जा गोले जुटाएँ और गुप्त द्वार खोलें।`,
        puzzleType,
        relicsCount,
        orbsCount,
        chestsCount,
        sentinelsCount,
        hazardsCount,
        parTimeSec,
        rewardCoins: 45 + lvl * 8 + world.order * 20,
        rewardDiamonds: lvl % 5 === 0 ? 5 + world.order : 2,
        seed: globalNumber * 7919 + world.order * 104729,
      });

      globalNumber++;
    }
  }

  return missions;
}

export const ALL_MISSIONS: MissionConfig[] = buildAllMissions();

export function generateDailyMissions(dateStr: string): DailyMissionState[] {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash * 31 + dateStr.charCodeAt(i)) >>> 0;
  }

  const pool: Omit<DailyMissionState, 'progress' | 'claimed'>[] = [
    {
      id: 'daily_orbs',
      type: 'orbs',
      titleEn: 'Gather 18 Aether Energy Orbs',
      titleHi: '18 ईथर ऊर्जा गोले एकत्र करें',
      target: 18,
      rewardCoins: 120,
      rewardDiamonds: 4,
    },
    {
      id: 'daily_relics',
      type: 'relics',
      titleEn: 'Discover 6 Hidden Mystery Relics',
      titleHi: '6 गुप्त रहस्य अवशेष खोजें',
      target: 6,
      rewardCoins: 150,
      rewardDiamonds: 5,
    },
    {
      id: 'daily_puzzles',
      type: 'puzzles',
      titleEn: 'Break 3 Ancient Door Seals',
      titleHi: '3 प्राचीन द्वार पहेलियाँ सुलझाएँ',
      target: 3,
      rewardCoins: 160,
      rewardDiamonds: 6,
    },
    {
      id: 'daily_missions',
      type: 'missions',
      titleEn: 'Complete 2 Mystery Levels',
      titleHi: '2 रहस्य मिशन पूरे करें',
      target: 2,
      rewardCoins: 180,
      rewardDiamonds: 7,
    },
    {
      id: 'daily_chests',
      type: 'chests',
      titleEn: 'Unlock 3 Secret Treasure Chests',
      titleHi: '3 गुप्त खजाने के संदूक खोलें',
      target: 3,
      rewardCoins: 140,
      rewardDiamonds: 5,
    },
  ];

  const chosen: DailyMissionState[] = [];
  const used = new Set<number>();
  for (let i = 0; i < 3; i++) {
    let idx = (hash + i * 7) % pool.length;
    while (used.has(idx)) {
      idx = (idx + 1) % pool.length;
    }
    used.add(idx);
    chosen.push({
      ...pool[idx],
      progress: 0,
      claimed: false,
    });
  }
  return chosen;
}

export const ACHIEVEMENT_MILESTONES: AchievementMilestone[] = [
  {
    id: 'ms_first_mystery',
    titleEn: 'Awakened Seeker',
    titleHi: 'जागृत खोजकर्ता',
    descEn: 'Complete your first mystery mission',
    descHi: 'अपना पहला रहस्य मिशन पूरा करें',
    metric: 'missionsCompleted',
    target: 1,
    rewardCoins: 100,
    rewardDiamonds: 5,
  },
  {
    id: 'ms_5_missions',
    titleEn: 'Temple Pathfinder',
    titleHi: 'मंदिर पथप्रदर्शक',
    descEn: 'Complete 5 mystery missions',
    descHi: '5 रहस्य मिशन पूरे करें',
    metric: 'missionsCompleted',
    target: 5,
    rewardCoins: 250,
    rewardDiamonds: 10,
  },
  {
    id: 'ms_20_missions',
    titleEn: 'Realm Chronicler',
    titleHi: 'लोक इतिहासकार',
    descEn: 'Complete 20 mystery missions',
    descHi: '20 रहस्य मिशन पूरे करें',
    metric: 'missionsCompleted',
    target: 20,
    rewardCoins: 600,
    rewardDiamonds: 25,
  },
  {
    id: 'ms_50_orbs',
    titleEn: 'Aether Conduit',
    titleHi: 'ईथर ऊर्जा वाहक',
    descEn: 'Collect 50 Aether Energy Orbs',
    descHi: '50 ईथर ऊर्जा गोले एकत्र करें',
    metric: 'totalOrbs',
    target: 50,
    rewardCoins: 200,
    rewardDiamonds: 8,
  },
  {
    id: 'ms_25_relics',
    titleEn: 'Relic Archivist',
    titleHi: 'अवशेष संग्राहक',
    descEn: 'Discover 25 Hidden Relics',
    descHi: '25 गुप्त अवशेष खोजें',
    metric: 'totalRelics',
    target: 25,
    rewardCoins: 300,
    rewardDiamonds: 14,
  },
  {
    id: 'ms_15_chests',
    titleEn: 'Treasure Hunter',
    titleHi: 'खजाना शिकारी',
    descEn: 'Open 15 Secret Treasure Chests',
    descHi: '15 गुप्त खजाने खोलें',
    metric: 'chestsOpened',
    target: 15,
    rewardCoins: 320,
    rewardDiamonds: 15,
  },
  {
    id: 'ms_30_stars',
    titleEn: 'Starlight Sovereign',
    titleHi: 'नक्षत्र सम्राट',
    descEn: 'Earn 30 total Mission Stars',
    descHi: 'कुल 30 मिशन सितारे अर्जित करें',
    metric: 'totalStars',
    target: 30,
    rewardCoins: 450,
    rewardDiamonds: 20,
  },
  {
    id: 'ms_100_stars',
    titleEn: 'Legend of Dogra World',
    titleHi: 'डोगरा लोक के महानायक',
    descEn: 'Earn 100 total Mission Stars',
    descHi: 'कुल 100 मिशन सितारे अर्जित करें',
    metric: 'totalStars',
    target: 100,
    rewardCoins: 1000,
    rewardDiamonds: 50,
  },
];
