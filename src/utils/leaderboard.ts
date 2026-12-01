export interface LeaderboardEntry {
  id: string;
  studentName: string;
  totalScore: number;
  slicedCount: number;
  accuracyPercent: number;
  timeUsedSeconds: number;
  speakBonus: number;
  createdAt: string;
  isSample?: boolean;
}

const STORAGE_KEY = 'sunny_kitchen_food_leaderboard_v1';

const DEFAULT_SAMPLE_ENTRIES: LeaderboardEntry[] = [
  {
    id: 'sample-1',
    studentName: 'Emma L.',
    totalScore: 1960,
    slicedCount: 15,
    accuracyPercent: 100,
    timeUsedSeconds: 34,
    speakBonus: 300,
    createdAt: '2026-11-30T09:15:00.000Z',
    isSample: true,
  },
  {
    id: 'sample-2',
    studentName: 'Lucas W.',
    totalScore: 1810,
    slicedCount: 15,
    accuracyPercent: 93,
    timeUsedSeconds: 41,
    speakBonus: 300,
    createdAt: '2026-11-30T09:20:00.000Z',
    isSample: true,
  },
  {
    id: 'sample-3',
    studentName: 'Chloe Z.',
    totalScore: 1680,
    slicedCount: 15,
    accuracyPercent: 88,
    timeUsedSeconds: 46,
    speakBonus: 300,
    createdAt: '2026-11-30T09:25:00.000Z',
    isSample: true,
  },
];

function sortEntries(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    if (b.accuracyPercent !== a.accuracyPercent) return b.accuracyPercent - a.accuracyPercent;
    return a.timeUsedSeconds - b.timeUsedSeconds;
  });
}

export function getLeaderboard(): LeaderboardEntry[] {
  if (typeof window === 'undefined') return DEFAULT_SAMPLE_ENTRIES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SAMPLE_ENTRIES));
      return DEFAULT_SAMPLE_ENTRIES;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_SAMPLE_ENTRIES;
    return sortEntries(parsed);
  } catch {
    return DEFAULT_SAMPLE_ENTRIES;
  }
}

export function addLeaderboardEntry(
  entry: Omit<LeaderboardEntry, 'id' | 'createdAt'>
): { entries: LeaderboardEntry[]; newEntry: LeaderboardEntry } {
  const newEntry: LeaderboardEntry = {
    ...entry,
    id: `score-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  const current = getLeaderboard();
  const updated = sortEntries([newEntry, ...current]).slice(0, 30);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage quota errors
  }
  return { entries: updated, newEntry };
}

export function clearLeaderboard(): LeaderboardEntry[] {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
  } catch {
    // ignore
  }
  return [];
}
