import { getCurrentUser } from "./auth";

function getReflectionStorageKey() {
   const user = getCurrentUser();
   return user ? `ramadan-reflections-${user.id ?? user.username}` : null;
}

function readReflections(storageKey: string): Record<string, string> {
   const raw = localStorage.getItem(storageKey);
   return raw ? JSON.parse(raw) : {};
}

export function loadReflections(): Record<string, string> {
   try {
      const key = getReflectionStorageKey();
      return key ? readReflections(key) : {};
   } catch {
      return {};
   }
}

export function saveReflection(dateKey: string, note: string): boolean {
   try {
      const key = getReflectionStorageKey();
      if (!key) return false;

      const reflections = readReflections(key);
      if (note.trim()) reflections[dateKey] = note;
      else delete reflections[dateKey];
      localStorage.setItem(key, JSON.stringify(reflections));
      return true;
   } catch {
      return false;
   }
}
