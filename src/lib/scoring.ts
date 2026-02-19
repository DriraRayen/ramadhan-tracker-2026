export interface DayData {
  prayers: { fajr: boolean; dhuhr: boolean; asr: boolean; maghrib: boolean; isha: boolean };
  sunnah: { fajr: boolean; dhuhr: boolean; maghrib: boolean; isha: boolean; witr: boolean; taraweeh: boolean };
  quran: { pages: number; memorization: boolean };
  adhkar: { morning: boolean; evening: boolean };
  goodDeeds: { sadaqa: boolean; duas: boolean };
  discipline: { noBadHabits: boolean; sleptOnTime: boolean; hoursSleep: number };
}

// === Weighted Scoring System ===
// Base score = 100 points for 100% completion
// Level 1 (Core): 5 prayers × 10 = 50
// Level 2 (Strong Sunnah): key sunnah (fajr,witr,taraweeh) × 5 = 15, adhkar × 5 = 10
// Level 3 (Growth): Quran 80 pages = 20, no bad habits = 5
// Base total = 100

const WEIGHTS = {
  prayer: 10,        // Level 1 - each obligatory prayer
  keySunnah: 5,      // Level 2 - fajr sunnah, witr, taraweeh
  adhkar: 5,         // Level 2 - morning/evening
  quranPerPage: 0.25,// Level 3 - per page (cap 80 pages = 20 pts for base)
  noBadHabits: 5,    // Level 3
  // Bonus only:
  extraSunnah: 3,    // dhuhr, maghrib, isha sunnah
  memorization: 5,
  sadaqa: 3,
  duas: 3,
  sleptOnTime: 3,
} as const;

const QURAN_BASE_PAGES = 80;
const QURAN_BASE_POINTS = QURAN_BASE_PAGES * WEIGHTS.quranPerPage; // 20

export const BASE_MAX = 100; // 50 + 15 + 10 + 20 + 5

export interface ScoreResult {
  baseScore: number;    // out of 100
  bonusScore: number;   // extra points
  totalScore: number;   // base + bonus
  completionPct: number;// baseScore / BASE_MAX * 100, capped at 100
}

export function calculateScoreDetailed(data: DayData): ScoreResult {
  let baseScore = 0;
  let bonusScore = 0;

  // Level 1: Obligatory prayers (50 pts base)
  Object.values(data.prayers).forEach((v) => { if (v) baseScore += WEIGHTS.prayer; });

  // Level 2: Key sunnah (15 pts base)
  if (data.sunnah.fajr) baseScore += WEIGHTS.keySunnah;
  if (data.sunnah.witr) baseScore += WEIGHTS.keySunnah;
  if (data.sunnah.taraweeh) baseScore += WEIGHTS.keySunnah;

  // Level 2: Adhkar (10 pts base)
  if (data.adhkar.morning) baseScore += WEIGHTS.adhkar;
  if (data.adhkar.evening) baseScore += WEIGHTS.adhkar;

  // Level 3: Quran pages (20 pts base from first 80 pages)
  const basePages = Math.min(data.quran.pages, QURAN_BASE_PAGES);
  baseScore += basePages * WEIGHTS.quranPerPage;

  // Bonus from extra pages beyond 80
  const extraPages = Math.max(0, data.quran.pages - QURAN_BASE_PAGES);
  bonusScore += extraPages * WEIGHTS.quranPerPage;

  // Level 3: No bad habits (5 pts base)
  if (data.discipline.noBadHabits) baseScore += WEIGHTS.noBadHabits;

  // === Bonus only ===
  if (data.sunnah.dhuhr) bonusScore += WEIGHTS.extraSunnah;
  if (data.sunnah.maghrib) bonusScore += WEIGHTS.extraSunnah;
  if (data.sunnah.isha) bonusScore += WEIGHTS.extraSunnah;
  if (data.quran.memorization) bonusScore += WEIGHTS.memorization;
  if (data.goodDeeds.sadaqa) bonusScore += WEIGHTS.sadaqa;
  if (data.goodDeeds.duas) bonusScore += WEIGHTS.duas;
  if (data.discipline.sleptOnTime) bonusScore += WEIGHTS.sleptOnTime;

  const totalScore = baseScore + bonusScore;
  const completionPct = Math.min(100, Math.round((baseScore / BASE_MAX) * 100));

  return { baseScore, bonusScore, totalScore, completionPct };
}

// Legacy compat
export function calculateScore(data: DayData): number {
  return calculateScoreDetailed(data).totalScore;
}

export function getCompletionPercentage(data: DayData): number {
  return calculateScoreDetailed(data).completionPct;
}
