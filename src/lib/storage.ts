import { DayData } from "./scoring";

const STORAGE_KEY = "ramadan-tracker";

export function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function loadDay(dateKey: string): DayData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const all = raw ? JSON.parse(raw) : {};
    return all[dateKey] || getDefaultDay();
  } catch {
    return getDefaultDay();
  }
}

export function saveDay(dateKey: string, data: DayData): void {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const all = raw ? JSON.parse(raw) : {};
    all[dateKey] = data;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch (e) {
    console.error("Failed to save", e);
  }
}

export function loadAllDays(): Record<string, DayData> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function getDefaultDay(): DayData {
  return {
    prayers: { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false },
    sunnah: { fajr: false, dhuhr: false, maghrib: false, isha: false, witr: false, taraweeh: false },
    quran: { pages: 0, memorization: false },
    adhkar: { morning: false, evening: false },
    goodDeeds: { sadaqa: false, duas: false },
    discipline: { noBadHabits: false, sleptOnTime: false, hoursSleep: 0 },
  };
}
