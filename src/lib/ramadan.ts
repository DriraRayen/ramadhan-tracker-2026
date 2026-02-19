// Ramadan 2026 starts February 19, 2026 (1447 AH)
const RAMADAN_START = new Date("2026-02-19");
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

export function getRamadanDayOrdinal(date?: Date): string {
   const day = getRamadanDay(date);
   if (day <= 0 || day > RAMADAN_DAYS) return "";

   const ordinals = [
      "الأول",
      "الثاني",
      "الثالث",
      "الرابع",
      "الخامس",
      "السادس",
      "السابع",
      "الثامن",
      "التاسع",
      "العاشر",
      "الحادي عشر",
      "الثاني عشر",
      "الثالث عشر",
      "الرابع عشر",
      "الخامس عشر",
      "السادس عشر",
      "السابع عشر",
      "الثامن عشر",
      "التاسع عشر",
      "العشرون",
      "الحادي والعشرون",
      "الثاني والعشرون",
      "الثالث والعشرون",
      "الرابع والعشرون",
      "الخامس والعشرون",
      "السادس والعشرون",
      "السابع والعشرون",
      "الثامن والعشرون",
      "التاسع والعشرون",
      "الثلاثون",
   ];

   return ordinals[day - 1] || "";
}

// Last 10 days of Ramadan (Laylat al-Qadr period)
export function isLastTenDays(date?: Date): boolean {
   const day = getRamadanDay(date);
   return day >= 21 && day <= RAMADAN_DAYS;
}

// Odd nights in last 10 days (most likely for Laylat al-Qadr)
export function isOddNight(date?: Date): boolean {
   const day = getRamadanDay(date);
   return day >= 21 && day % 2 === 1;
}

// Get special night name
export function getSpecialNightName(date?: Date): string | null {
   const day = getRamadanDay(date);
   if (day === 27) return "ليلة القدر المرجحة";
   if (isOddNight(date) && day >= 21) return "ليلة وتر";
   if (isLastTenDays(date)) return "العشر الأواخر";
   return null;
}

export { RAMADAN_DAYS };
