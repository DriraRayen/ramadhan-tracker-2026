import { useState, useEffect, useCallback } from "react";
import TrackingSection from "../components/TrackingSection";
import TrackingCheckbox from "../components/TrackingCheckbox";
import NumberInput from "../components/NumberInput";
import ScoreDisplay from "../components/ScoreDisplay";
import { DayData, calculateScore, getCompletionPercentage } from "../lib/scoring";
import { getTodayKey, loadDay, saveDay, getDefaultDay } from "../lib/storage";
import { getQuoteOfTheDay } from "../lib/quotes";
import { Link } from "react-router-dom";

const Index = () => {
  const todayKey = getTodayKey();
  const [data, setData] = useState<DayData>(() => loadDay(todayKey));

  useEffect(() => {
    saveDay(todayKey, data);
  }, [data, todayKey]);

  const update = useCallback((updater: (prev: DayData) => DayData) => {
    setData((prev) => updater(prev));
  }, []);

  const score = calculateScore(data);
  const percentage = getCompletionPercentage(data);

  const formatDate = (key: string) => {
    const d = new Date(key + "T00:00:00");
    return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-lg mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-foreground">Ramadan Tracker</h1>
            <p className="text-xs text-muted-foreground">{formatDate(todayKey)}</p>
          </div>
          <Link
            to="/history"
            className="text-sm font-medium text-primary hover:text-primary/80 px-3 py-1.5 rounded-lg bg-secondary"
          >
            History
          </Link>
        </div>

        {/* Quote */}
        <div className="bg-primary/5 rounded-xl p-4 mb-5 border border-primary/10">
          <p className="text-xs text-primary italic leading-relaxed">"{getQuoteOfTheDay()}"</p>
        </div>

        {/* Score */}
        <div className="mb-5">
          <ScoreDisplay score={score} percentage={percentage} />
        </div>

        {/* Tracking Sections */}
        <div className="space-y-4">
          <TrackingSection title="Prayers" icon="🕌">
            <TrackingCheckbox label="Fajr" checked={data.prayers.fajr} onChange={(v) => update((p) => ({ ...p, prayers: { ...p.prayers, fajr: v } }))} />
            <TrackingCheckbox label="Dhuhr" checked={data.prayers.dhuhr} onChange={(v) => update((p) => ({ ...p, prayers: { ...p.prayers, dhuhr: v } }))} />
            <TrackingCheckbox label="Asr" checked={data.prayers.asr} onChange={(v) => update((p) => ({ ...p, prayers: { ...p.prayers, asr: v } }))} />
            <TrackingCheckbox label="Maghrib" checked={data.prayers.maghrib} onChange={(v) => update((p) => ({ ...p, prayers: { ...p.prayers, maghrib: v } }))} />
            <TrackingCheckbox label="Isha" checked={data.prayers.isha} onChange={(v) => update((p) => ({ ...p, prayers: { ...p.prayers, isha: v } }))} />
          </TrackingSection>

          <TrackingSection title="Sunnah Prayers" icon="🤲">
            <TrackingCheckbox label="Sunnah Fajr" checked={data.sunnah.fajr} onChange={(v) => update((p) => ({ ...p, sunnah: { ...p.sunnah, fajr: v } }))} />
            <TrackingCheckbox label="Sunnah Dhuhr" checked={data.sunnah.dhuhr} onChange={(v) => update((p) => ({ ...p, sunnah: { ...p.sunnah, dhuhr: v } }))} />
            <TrackingCheckbox label="Sunnah Maghrib" checked={data.sunnah.maghrib} onChange={(v) => update((p) => ({ ...p, sunnah: { ...p.sunnah, maghrib: v } }))} />
            <TrackingCheckbox label="Sunnah Isha" checked={data.sunnah.isha} onChange={(v) => update((p) => ({ ...p, sunnah: { ...p.sunnah, isha: v } }))} />
            <TrackingCheckbox label="Witr" checked={data.sunnah.witr} onChange={(v) => update((p) => ({ ...p, sunnah: { ...p.sunnah, witr: v } }))} />
            <TrackingCheckbox label="Taraweeh (in mosque)" checked={data.sunnah.taraweeh} onChange={(v) => update((p) => ({ ...p, sunnah: { ...p.sunnah, taraweeh: v } }))} />
          </TrackingSection>

          <TrackingSection title="Quran" icon="📖">
            <NumberInput label="Pages read" value={data.quran.pages} onChange={(v) => update((p) => ({ ...p, quran: { ...p.quran, pages: v } }))} />
            {data.quran.pages > 0 && (
              <p className="text-xs text-muted-foreground ml-1">+{Math.floor(data.quran.pages / 2)} points from pages</p>
            )}
            <TrackingCheckbox label="Memorization done" checked={data.quran.memorization} onChange={(v) => update((p) => ({ ...p, quran: { ...p.quran, memorization: v } }))} />
          </TrackingSection>

          <TrackingSection title="Adhkar" icon="📿">
            <TrackingCheckbox label="Morning Adhkar" checked={data.adhkar.morning} onChange={(v) => update((p) => ({ ...p, adhkar: { ...p.adhkar, morning: v } }))} />
            <TrackingCheckbox label="Evening Adhkar" checked={data.adhkar.evening} onChange={(v) => update((p) => ({ ...p, adhkar: { ...p.adhkar, evening: v } }))} />
          </TrackingSection>

          <TrackingSection title="Good Deeds" icon="💚">
            <TrackingCheckbox label="Small sadaqa" checked={data.goodDeeds.sadaqa} onChange={(v) => update((p) => ({ ...p, goodDeeds: { ...p.goodDeeds, sadaqa: v } }))} />
            <TrackingCheckbox label="Duas made" checked={data.goodDeeds.duas} onChange={(v) => update((p) => ({ ...p, goodDeeds: { ...p.goodDeeds, duas: v } }))} />
          </TrackingSection>

          <TrackingSection title="Discipline" icon="⏰">
            <TrackingCheckbox label="No bad habits today" checked={data.discipline.noBadHabits} onChange={(v) => update((p) => ({ ...p, discipline: { ...p.discipline, noBadHabits: v } }))} />
            <TrackingCheckbox label="Slept 10:00–10:30 PM" checked={data.discipline.sleptOnTime} onChange={(v) => update((p) => ({ ...p, discipline: { ...p.discipline, sleptOnTime: v } }))} />
            <NumberInput label="Total hours slept (incl. nap)" value={data.discipline.hoursSleep} onChange={(v) => update((p) => ({ ...p, discipline: { ...p.discipline, hoursSleep: v } }))} max={24} step={0.5} />
          </TrackingSection>
        </div>

        <div className="h-8" />
      </div>
    </div>
  );
};

export default Index;
