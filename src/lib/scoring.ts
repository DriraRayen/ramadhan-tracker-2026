export interface DayData {
  prayers: { fajr: boolean; dhuhr: boolean; asr: boolean; maghrib: boolean; isha: boolean };
  sunnah: { fajr: boolean; dhuhr: boolean; maghrib: boolean; isha: boolean; witr: boolean; taraweeh: boolean };
  quran: { pages: number; memorization: boolean };
  adhkar: { morning: boolean; evening: boolean };
  goodDeeds: { sadaqa: boolean; duas: boolean };
  discipline: { noBadHabits: boolean; sleptOnTime: boolean; hoursSleep: number };
}

export function calculateScore(data: DayData): number {
  let score = 0;

  // Prayers (5)
  Object.values(data.prayers).forEach((v) => { if (v) score++; });

  // Sunnah (6)
  Object.values(data.sunnah).forEach((v) => { if (v) score++; });

  // Quran: 1 point per 2 pages + memorization
  score += Math.floor(data.quran.pages / 2);
  if (data.quran.memorization) score++;

  // Adhkar (2)
  Object.values(data.adhkar).forEach((v) => { if (v) score++; });

  // Good deeds (2)
  Object.values(data.goodDeeds).forEach((v) => { if (v) score++; });

  // Discipline (2 checkboxes)
  if (data.discipline.noBadHabits) score++;
  if (data.discipline.sleptOnTime) score++;

  return score;
}

export function getMaxCheckboxes(): number {
  // 5 prayers + 6 sunnah + 1 memorization + 2 adhkar + 2 good deeds + 2 discipline = 18
  return 18;
}

export function getCompletionPercentage(data: DayData): number {
  const score = calculateScore(data);
  const max = getMaxCheckboxes() + Math.floor(data.quran.pages / 2);
  // If no quran pages, max is just checkboxes
  const effectiveMax = max > 0 ? max : getMaxCheckboxes();
  return Math.min(100, Math.round((score / effectiveMax) * 100));
}
