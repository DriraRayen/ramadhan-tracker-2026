export type FastingStatus = "fasted" | "not-fasted";

export const fastingLabels: Record<FastingStatus, string> = {
   fasted: "صمت",
   "not-fasted": "لم أصم",
};

export interface DayData {
   fasting?: FastingStatus | null;
   prayers: {
      fajr: boolean;
      dhuhr: boolean;
      asr: boolean;
      maghrib: boolean;
      isha: boolean;
   };
   sunnah: {
      fajr: boolean;
      dhuhr: boolean;
      maghrib: boolean;
      duha: boolean;
      shafa: boolean;
      witr: boolean;
      taraweeh: boolean;
      taraweehRakaas: number;
   };
   quran: { pages: number; memorization: boolean; verses: number };
   adhkar: { morning: boolean; evening: boolean };
   goodDeeds: { sadaqa: boolean; duas: boolean };
   discipline: {
      noBadHabits: boolean;
      sleptOnTime: boolean;
      hoursSleep: number;
   };
}

export function hasWorshipLog(day: DayData): boolean {
   return day.fasting === undefined || [
      day.prayers, day.sunnah, day.quran, day.adhkar, day.goodDeeds, day.discipline,
   ].some((group) => Object.values(group).some(Boolean));
}

export function hasDayLog(day: DayData): boolean {
   return Boolean(day.fasting) || hasWorshipLog(day);
}

// === New Weighted Scoring System ===
// ESSENTIAL items (required to reach 100%):
// 1. الصلوات الخمس (5 prayers) = 5 × 10 = 50
// 2. صلاة الضحى = 5
// 3. سنة الفجر = 5
// 4. سنة الظهر = 5
// 5. سنة المغرب = 5
// 6. التراويح = 5
// 7. الشفع والوتر = 5
// 8. أذكار الصباح = 5
// 9. أذكار المساء = 5
// 10. قراءة 20 صفحة على الأقل من القرآن = 10
// TOTAL = 100 points

const WEIGHTS = {
   // Essential (base score)
   prayer: 10, // Each of 5 obligatory prayers
   duha: 5, // Duha prayer
   sunnahFajr: 5, // Fajr sunnah
   sunnahDhuhr: 5, // Essential: Dhuhr sunnah
   sunnahMaghrib: 5, // Essential: Maghrib sunnah
   taraweeh: 5, // Taraweeh
   shafaWitr: 5, // Shafa + Witr (combined)
   adhkar: 5, // Each adhkar (morning/evening)
   quranBase: 10, // Reading at least 20 pages

   // Bonus only (don't affect 100%)
   quranPerPageBonus: 0.5, // Extra pages beyond 20
   memorization: 5,
   versesPerVerse: 0.5, // Per verse memorized
   sadaqa: 3,
   duas: 3,
   sleptOnTime: 3,
   noBadHabits: 5,
} as const;

export const QURAN_ESSENTIAL_PAGES = 20; // Minimum pages for 100%
export const BASE_MAX = 100;

export interface ScoreResult {
   baseScore: number; // out of 100
   bonusScore: number; // extra points
   totalScore: number; // base + bonus
   completionPct: number; // baseScore / BASE_MAX * 100, capped at 100
}

export function calculateScoreDetailed(data: DayData): ScoreResult {
   let baseScore = 0;
   let bonusScore = 0;

   // ESSENTIAL #1: 5 Obligatory prayers (50 pts)
   Object.values(data.prayers).forEach((v) => {
      if (v) baseScore += WEIGHTS.prayer;
   });

   // ESSENTIAL #2: صلاة الضحى (5 pts)
   if (data.sunnah.duha) baseScore += WEIGHTS.duha;

   // ESSENTIAL #3: سنة الفجر (5 pts)
   if (data.sunnah.fajr) baseScore += WEIGHTS.sunnahFajr;

   // ESSENTIAL #4: سنة الظهر (5 pts)
   if (data.sunnah.dhuhr) baseScore += WEIGHTS.sunnahDhuhr;

   // ESSENTIAL #5: سنة المغرب (5 pts)
   if (data.sunnah.maghrib) baseScore += WEIGHTS.sunnahMaghrib;

   // ESSENTIAL #6: التراويح (5 pts)
   if (data.sunnah.taraweeh) baseScore += WEIGHTS.taraweeh;

   // ESSENTIAL #7: الشفع والوتر (5 pts - must have both checked)
   if (data.sunnah.shafa && data.sunnah.witr) baseScore += WEIGHTS.shafaWitr;

   // ESSENTIAL #8 & #9: أذكار الصباح والمساء (5 pts each)
   if (data.adhkar.morning) baseScore += WEIGHTS.adhkar;
   if (data.adhkar.evening) baseScore += WEIGHTS.adhkar;

   // ESSENTIAL #10: قراءة 20 صفحة على الأقل (10 pts)
   if (data.quran.pages >= QURAN_ESSENTIAL_PAGES) {
      baseScore += WEIGHTS.quranBase;
   } else {
      // Partial credit for < 20 pages (proportional)
      baseScore +=
         (data.quran.pages / QURAN_ESSENTIAL_PAGES) * WEIGHTS.quranBase;
   }

   // === BONUS POINTS (don't affect 100%) ===

   // Extra Quran pages beyond 20
   const extraPages = Math.max(0, data.quran.pages - QURAN_ESSENTIAL_PAGES);
   bonusScore += extraPages * WEIGHTS.quranPerPageBonus;

   // Other bonuses
   if (data.quran.memorization) bonusScore += WEIGHTS.memorization;
   bonusScore += data.quran.verses * WEIGHTS.versesPerVerse;
   if (data.goodDeeds.sadaqa) bonusScore += WEIGHTS.sadaqa;
   if (data.goodDeeds.duas) bonusScore += WEIGHTS.duas;
   if (data.discipline.sleptOnTime) bonusScore += WEIGHTS.sleptOnTime;
   if (data.discipline.noBadHabits) bonusScore += WEIGHTS.noBadHabits;

   const totalScore = baseScore + bonusScore;
   const completionPct = Math.min(
      100,
      Math.round((baseScore / BASE_MAX) * 100),
   );

   return { baseScore, bonusScore, totalScore, completionPct };
}

// Legacy compat
export function calculateScore(data: DayData): number {
   return calculateScoreDetailed(data).totalScore;
}

export function getCompletionPercentage(data: DayData): number {
   return calculateScoreDetailed(data).completionPct;
}
