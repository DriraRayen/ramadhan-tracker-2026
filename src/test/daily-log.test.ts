import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getCurrentUser } from "../lib/auth";
import { loadReflections, saveReflection } from "../lib/reflections";
import { calculateScoreDetailed, hasDayLog, hasWorshipLog } from "../lib/scoring";
import { getDefaultDay } from "../lib/storage";

vi.mock("../lib/auth", () => ({ getCurrentUser: vi.fn() }));

const date = "2026-02-19";
const firstUser = { username: "maryam", displayName: "مريم", isAdmin: false };
const secondUser = { username: "omar", displayName: "عمر", isAdmin: false };

beforeEach(() => {
   const stored = new Map<string, string>();
   vi.stubGlobal("localStorage", {
      getItem: (key: string) => stored.get(key) ?? null,
      setItem: (key: string, value: string) => stored.set(key, value),
   });
   vi.mocked(getCurrentUser).mockReturnValue(firstUser);
});

afterEach(() => vi.unstubAllGlobals());

describe("daily Ramadan log", () => {
   it("keeps fasting separate from worship scoring and handles cleared check-ins", () => {
      const fasting = { ...getDefaultDay(), fasting: "fasted" } as const;
      const cleared = { ...fasting, fasting: null };
      const existing = getDefaultDay();
      existing.prayers.fajr = true;

      expect(hasDayLog(fasting)).toBe(true);
      expect(hasWorshipLog(fasting)).toBe(false);
      expect(hasDayLog(cleared)).toBe(false);
      expect(hasWorshipLog(existing)).toBe(true);
      expect(calculateScoreDetailed({ ...existing, fasting: "fasted" })).toEqual(calculateScoreDetailed(existing));
   });

   it("keeps reflections scoped to their account and removes cleared notes", () => {
      expect(saveReflection(date, "الحمد لله")).toBe(true);
      vi.mocked(getCurrentUser).mockReturnValue(secondUser);
      expect(loadReflections()).toEqual({});
      expect(saveReflection(date, "دعاء اليوم")).toBe(true);

      vi.mocked(getCurrentUser).mockReturnValue(firstUser);
      expect(loadReflections()).toEqual({ [date]: "الحمد لله" });
      expect(saveReflection(date, "   ")).toBe(true);
      expect(loadReflections()).toEqual({});
   });
});
