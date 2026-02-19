// Ramadan 2026 starts approximately March 17, 2026 (1447 AH)
// Adjust this date if needed
const RAMADAN_START = new Date("2026-02-28");
const RAMADAN_DAYS = 30;

export function getRamadanDay(date?: Date): number {
  const today = date || new Date();
  const start = new Date(RAMADAN_START);
  start.setHours(0, 0, 0, 0);
  const d = new Date(today);
  d.setHours(0, 0, 0, 0);

  const diff = Math.floor((d.getTime() - start.getTime()) / 86400000) + 1;
  return Math.max(0, Math.min(RAMADAN_DAYS, diff));
}

export function getRemainingDays(date?: Date): number {
  const day = getRamadanDay(date);
  if (day <= 0) return RAMADAN_DAYS;
  return Math.max(0, RAMADAN_DAYS - day);
}

export function getRamadanProgress(date?: Date): number {
  const day = getRamadanDay(date);
  if (day <= 0) return 0;
  return Math.round((day / RAMADAN_DAYS) * 100);
}

export function isRamadan(date?: Date): boolean {
  const day = getRamadanDay(date);
  return day >= 1 && day <= RAMADAN_DAYS;
}

export { RAMADAN_DAYS };
