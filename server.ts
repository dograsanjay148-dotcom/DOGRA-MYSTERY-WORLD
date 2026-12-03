import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface LeaderboardRecord {
  id: string;
  playerName: string;
  score: number;
  stars: number;
  missionsCompleted: number;
  outfitId: string;
  difficulty: 'easy' | 'normal' | 'hard';
  updatedAt: string;
}

const DATA_DIR = path.resolve(__dirname, '.data');
const LEADERBOARD_FILE = path.join(DATA_DIR, 'leaderboard.json');

const SEED_LEADERBOARD: LeaderboardRecord[] = [
  { id: 'seed-1', playerName: 'Aarav Dogra', score: 48900, stars: 94, missionsCompleted: 36, outfitId: 'astral_sage', difficulty: 'hard', updatedAt: '2026-11-28T10:00:00Z' },
  { id: 'seed-2', playerName: 'Kavya Sharma', score: 42450, stars: 81, missionsCompleted: 31, outfitId: 'royal_maharaja', difficulty: 'hard', updatedAt: '2026-11-29T12:15:00Z' },
  { id: 'seed-3', playerName: 'Rohan Verma', score: 36800, stars: 69, missionsCompleted: 26, outfitId: 'crystal_guardian', difficulty: 'normal', updatedAt: '2026-11-30T08:45:00Z' },
  { id: 'seed-4', playerName: 'Meera Nair', score: 31200, stars: 58, missionsCompleted: 22, outfitId: 'shadow_seeker', difficulty: 'normal', updatedAt: '2026-12-01T09:30:00Z' },
  { id: 'seed-5', playerName: 'Vikram Rathore', score: 27400, stars: 50, missionsCompleted: 19, outfitId: 'royal_maharaja', difficulty: 'hard', updatedAt: '2026-12-01T14:20:00Z' },
  { id: 'seed-6', playerName: 'Elena Vance', score: 22950, stars: 44, missionsCompleted: 16, outfitId: 'crystal_guardian', difficulty: 'normal', updatedAt: '2026-12-01T18:10:00Z' },
  { id: 'seed-7', playerName: 'Kabir Malhotra', score: 18600, stars: 35, missionsCompleted: 13, outfitId: 'solar_mystic', difficulty: 'normal', updatedAt: '2026-12-02T05:00:00Z' },
  { id: 'seed-8', playerName: 'Ananya Joshi', score: 14200, stars: 28, missionsCompleted: 10, outfitId: 'shadow_seeker', difficulty: 'easy', updatedAt: '2026-12-02T11:40:00Z' },
  { id: 'seed-9', playerName: 'Kenji Takahashi', score: 11350, stars: 22, missionsCompleted: 8, outfitId: 'solar_mystic', difficulty: 'normal', updatedAt: '2026-12-02T16:20:00Z' },
  { id: 'seed-10', playerName: 'Priya Thakur', score: 7850, stars: 15, missionsCompleted: 6, outfitId: 'dogra_explorer', difficulty: 'easy', updatedAt: '2026-12-03T01:05:00Z' },
];

function readLeaderboard(): LeaderboardRecord[] {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(LEADERBOARD_FILE)) {
      fs.writeFileSync(LEADERBOARD_FILE, JSON.stringify(SEED_LEADERBOARD, null, 2));
      return [...SEED_LEADERBOARD];
    }
    const raw = fs.readFileSync(LEADERBOARD_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Fallback to seed
  }
  return [...SEED_LEADERBOARD];
}

function writeLeaderboard(records: LeaderboardRecord[]): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(LEADERBOARD_FILE, JSON.stringify(records, null, 2));
  } catch {
    // Ignore disk write failure in read-only env
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/leaderboard', (req, res) => {
    const difficulty = typeof req.query.difficulty === 'string' ? req.query.difficulty : 'all';
    const records = readLeaderboard();
    const filtered =
      difficulty === 'easy' || difficulty === 'normal' || difficulty === 'hard'
        ? records.filter((r) => r.difficulty === difficulty)
        : records;

    const sorted = [...filtered].sort((a, b) => b.score - a.score).slice(0, 50);
    res.json({ entries: sorted });
  });

  app.post('/api/leaderboard', (req, res) => {
    const body = req.body || {};
    const rawName = typeof body.playerName === 'string' ? body.playerName.trim() : '';
    const playerName = rawName.slice(0, 24) || 'Explorer Dogra';
    const score = Number.isFinite(Number(body.score)) ? Math.max(0, Math.floor(Number(body.score))) : 0;
    const stars = Number.isFinite(Number(body.stars)) ? Math.max(0, Math.floor(Number(body.stars))) : 0;
    const missionsCompleted = Number.isFinite(Number(body.missionsCompleted))
      ? Math.max(0, Math.floor(Number(body.missionsCompleted)))
      : 0;
    const outfitId = typeof body.outfitId === 'string' ? body.outfitId : 'dogra_explorer';
    const difficulty: 'easy' | 'normal' | 'hard' =
      body.difficulty === 'easy' || body.difficulty === 'hard' ? body.difficulty : 'normal';
    const clientId = typeof body.clientId === 'string' && body.clientId.length > 0
      ? body.clientId.slice(0, 48)
      : `player-${playerName.toLowerCase().replace(/[^a-z0-9]/g, '')}`;

    const records = readLeaderboard();
    const existingIdx = records.findIndex((r) => r.id === clientId);
    const updated: LeaderboardRecord = {
      id: clientId,
      playerName,
      score,
      stars,
      missionsCompleted,
      outfitId,
      difficulty,
      updatedAt: new Date().toISOString(),
    };

    if (existingIdx >= 0) {
      records[existingIdx] = {
        ...updated,
        score: Math.max(records[existingIdx].score, updated.score),
        stars: Math.max(records[existingIdx].stars, updated.stars),
        missionsCompleted: Math.max(records[existingIdx].missionsCompleted, updated.missionsCompleted),
      };
    } else {
      records.push(updated);
    }

    writeLeaderboard(records);
    const sorted = [...records].sort((a, b) => b.score - a.score).slice(0, 50);
    res.json({ ok: true, entries: sorted });
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DOGRA MYSTERY WORLD server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
