import { DayData } from "./scoring";
import { getCurrentUser } from "./auth";
import { supabase, USE_SUPABASE } from "./supabase";

const STORAGE_KEY = "ramadan-tracker";
const pendingDayWrites = new Map<string, Promise<void>>();

function getUserStorageKey(): string {
   const user = getCurrentUser();
   return user ? `${STORAGE_KEY}-${user.username}` : STORAGE_KEY;
}

export function getTodayKey(): string {
   const d = new Date();
   return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// ===== SUPABASE MODE =====

async function loadDayFromSupabase(dateKey: string): Promise<DayData> {
   if (!supabase) return getDefaultDay();

   try {
      const user = getCurrentUser();
      if (!user?.id) return getDefaultDay();

      const { data, error } = await supabase
         .from("day_data")
         .select("data")
         .eq("user_id", user.id)
         .eq("date_key", dateKey)
         .single();

      if (error || !data) return getDefaultDay();
      return data.data as DayData;
   } catch {
      return getDefaultDay();
   }
}

async function saveDayToSupabase(
   userId: string,
   dateKey: string,
   data: DayData,
): Promise<void> {
   if (!supabase) return;

   try {
      const { error } = await supabase.from("day_data").upsert(
         {
            user_id: userId,
            date_key: dateKey,
            data: data,
            updated_at: new Date().toISOString(),
         },
         {
            onConflict: "user_id,date_key",
         },
      );

      if (error) console.error("Failed to save to Supabase:", error);
   } catch (e) {
      console.error("Failed to save", e);
   }
}

async function loadAllDaysFromSupabase(): Promise<Record<string, DayData>> {
   if (!supabase) return {};

   try {
      const user = getCurrentUser();
      if (!user?.id) return {};

      const { data, error } = await supabase
         .from("day_data")
         .select("date_key, data")
         .eq("user_id", user.id);

      if (error || !data) return {};

      const result: Record<string, DayData> = {};
      data.forEach((item) => {
         result[item.date_key] = item.data;
      });
      return result;
   } catch {
      return {};
   }
}

async function loadAllDaysForUserFromSupabase(
   userId: string,
): Promise<Record<string, DayData>> {
   if (!supabase) return {};

   try {
      const { data, error } = await supabase
         .from("day_data")
         .select("date_key, data")
         .eq("user_id", userId);

      if (error || !data) return {};

      const result: Record<string, DayData> = {};
      data.forEach((item) => {
         result[item.date_key] = item.data;
      });
      return result;
   } catch {
      return {};
   }
}

async function getUserGoalsFromSupabase(): Promise<UserGoals | null> {
   if (!supabase) return null;

   try {
      const user = getCurrentUser();
      if (!user?.id) return null;

      const { data, error } = await supabase
         .from("user_goals")
         .select("quran_pages_total")
         .eq("user_id", user.id)
         .single();

      if (error || !data) return null;
      return { quranPagesTotal: data.quran_pages_total };
   } catch {
      return null;
   }
}

async function saveUserGoalsToSupabase(goals: UserGoals): Promise<void> {
   if (!supabase) return;

   try {
      const user = getCurrentUser();
      if (!user?.id) return;

      const { error } = await supabase.from("user_goals").upsert({
         user_id: user.id,
         quran_pages_total: goals.quranPagesTotal,
         updated_at: new Date().toISOString(),
      }, { onConflict: "user_id" });

      if (error) console.error("Failed to save goals to Supabase:", error);
   } catch (e) {
      console.error("Failed to save goals", e);
   }
}

// ===== LOCALSTORAGE MODE =====

function loadDayFromLocalStorage(dateKey: string): DayData {
   try {
      const raw = localStorage.getItem(getUserStorageKey());
      const all = raw ? JSON.parse(raw) : {};
      return all[dateKey] || getDefaultDay();
   } catch {
      return getDefaultDay();
   }
}

function saveDayToLocalStorage(dateKey: string, data: DayData): void {
   try {
      const storageKey = getUserStorageKey();
      const raw = localStorage.getItem(storageKey);
      const all = raw ? JSON.parse(raw) : {};
      all[dateKey] = data;
      localStorage.setItem(storageKey, JSON.stringify(all));
   } catch (e) {
      console.error("Failed to save", e);
   }
}

function loadAllDaysFromLocalStorage(): Record<string, DayData> {
   try {
      const raw = localStorage.getItem(getUserStorageKey());
      return raw ? JSON.parse(raw) : {};
   } catch {
      return {};
   }
}

function loadAllDaysForUserFromLocalStorage(
   username: string,
): Record<string, DayData> {
   try {
      const raw = localStorage.getItem(`${STORAGE_KEY}-${username}`);
      return raw ? JSON.parse(raw) : {};
   } catch {
      return {};
   }
}

function getUserGoalsFromLocalStorage(): UserGoals {
   try {
      const user = getCurrentUser();
      if (!user) return { quranPagesTotal: 600 };
      const key = `${STORAGE_KEY}-${user.username}${GOALS_KEY_SUFFIX}`;
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : { quranPagesTotal: 600 };
   } catch {
      return { quranPagesTotal: 600 };
   }
}

function saveUserGoalsToLocalStorage(goals: UserGoals): void {
   try {
      const user = getCurrentUser();
      if (!user) return;
      const key = `${STORAGE_KEY}-${user.username}${GOALS_KEY_SUFFIX}`;
      localStorage.setItem(key, JSON.stringify(goals));
   } catch (e) {
      console.error("Failed to save goals", e);
   }
}

// ===== PUBLIC API (Auto-switches between Supabase and localStorage) =====

export function loadDay(dateKey: string): DayData {
   // Synchronous load from cache for immediate rendering
   // In Supabase mode, also trigger background sync
   if (USE_SUPABASE) {
      loadDayFromSupabase(dateKey).then((data) => {
         // Update localStorage cache
         saveDayToLocalStorage(dateKey, data);
      });
   }
   return loadDayFromLocalStorage(dateKey);
}

export function saveDay(dateKey: string, data: DayData): void {
   // Always save to localStorage immediately (cache)
   saveDayToLocalStorage(dateKey, data);

   // Also save to Supabase if enabled
   if (USE_SUPABASE) {
      const userId = getCurrentUser()?.id;
      if (!userId) return;

      const writeKey = `${userId}/${dateKey}`;
      const previous = pendingDayWrites.get(writeKey) ?? Promise.resolve();
      const pending = previous.then(() => saveDayToSupabase(userId, dateKey, data)).finally(() => {
         if (pendingDayWrites.get(writeKey) === pending) pendingDayWrites.delete(writeKey);
      });
      pendingDayWrites.set(writeKey, pending);
   }
}

export function loadAllDays(): Record<string, DayData> {
   return loadAllDaysFromLocalStorage();
}

export async function syncAllDays(): Promise<Record<string, DayData>> {
   if (!USE_SUPABASE) return loadAllDays();

   const storageKey = getUserStorageKey();
   const cached = loadAllDays();
   const userId = getCurrentUser()?.id;
   const pendingDates = new Set(Object.keys(cached).filter((key) => pendingDayWrites.has(`${userId}/${key}`)));
   const remote = await loadAllDaysFromSupabase();
   if (getUserStorageKey() !== storageKey) return cached;

   const latest = loadAllDays();
   const merged = { ...latest, ...remote };
   for (const [key, day] of Object.entries(latest)) {
      if (pendingDates.has(key) || JSON.stringify(day) !== JSON.stringify(cached[key])) merged[key] = day;
   }
   localStorage.setItem(storageKey, JSON.stringify(merged));
   return merged;
}

export function loadAllDaysForUser(
   usernameOrId: string,
): Record<string, DayData> {
   if (USE_SUPABASE) {
      // In Supabase mode, usernameOrId is actually the user ID
      // This is async, so caller needs to handle Promise
      // For now, return empty and let caller use async version
      return {};
   }
   return loadAllDaysForUserFromLocalStorage(usernameOrId);
}

export async function loadAllDaysForUserAsync(
   usernameOrId: string,
): Promise<Record<string, DayData>> {
   if (USE_SUPABASE) {
      return await loadAllDaysForUserFromSupabase(usernameOrId);
   }
   return loadAllDaysForUserFromLocalStorage(usernameOrId);
}

export function getUserGoals(): UserGoals {
   return getUserGoalsFromLocalStorage();
}

export async function syncUserGoals(): Promise<UserGoals> {
   if (!USE_SUPABASE) return getUserGoals();

   const storageKey = getUserStorageKey();
   const cached = getUserGoals();
   const remote = await getUserGoalsFromSupabase();
   if (remote && getUserStorageKey() === storageKey && getUserGoals().quranPagesTotal === cached.quranPagesTotal) {
      saveUserGoalsToLocalStorage(remote);
   }
   return getUserGoals();
}

export function saveUserGoals(goals: UserGoals): void {
   saveUserGoalsToLocalStorage(goals);

   if (USE_SUPABASE) {
      saveUserGoalsToSupabase(goals);
   }
}

export function getDefaultDay(): DayData {
   return {
      prayers: {
         fajr: false,
         dhuhr: false,
         asr: false,
         maghrib: false,
         isha: false,
      },
      sunnah: {
         fajr: false,
         dhuhr: false,
         maghrib: false,
         duha: false,
         shafa: false,
         witr: false,
         taraweeh: false,
         taraweehRakaas: 0,
      },
      quran: { pages: 0, memorization: false, verses: 0 },
      adhkar: { morning: false, evening: false },
      goodDeeds: { sadaqa: false, duas: false },
      discipline: { noBadHabits: false, sleptOnTime: false, hoursSleep: 0 },
   };
}

// Goals Management
export interface UserGoals {
   quranPagesTotal: number; // Total pages goal for Ramadan
}

const GOALS_KEY_SUFFIX = "-goals";
