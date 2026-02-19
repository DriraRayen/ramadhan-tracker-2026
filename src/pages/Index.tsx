import { useState, useEffect, useCallback } from "react";
import TrackingSection from "../components/TrackingSection";
import TrackingCheckbox from "../components/TrackingCheckbox";
import NumberInput from "../components/NumberInput";
import ScoreDisplay from "../components/ScoreDisplay";
import { DayData, calculateScoreDetailed } from "../lib/scoring";
import { getTodayKey, loadDay, saveDay } from "../lib/storage";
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

  const { baseScore, bonusScore, totalScore, completionPct } = calculateScoreDetailed(data);

  const formatDate = (key: string) => {
    const d = new Date(key + "T00:00:00");
    return d.toLocaleDateString("ar-SA", { weekday: "long", month: "long", day: "numeric" });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-foreground">متتبع رمضان</h1>
            <p className="text-xs text-muted-foreground">{formatDate(todayKey)}</p>
          </div>
          <Link
            to="/history"
            className="text-sm font-medium text-primary hover:text-primary/80 px-3 py-1.5 rounded-lg bg-secondary"
          >
            السجل
          </Link>
        </div>

        {/* Quote */}
        <div className="bg-primary/5 rounded-xl p-4 mb-5 border border-primary/10">
          <p className="text-xs text-primary italic leading-relaxed">"{getQuoteOfTheDay()}"</p>
        </div>

        {/* Dashboard */}
        <div className="mb-6">
          <ScoreDisplay
            baseScore={baseScore}
            bonusScore={bonusScore}
            totalScore={totalScore}
            completionPct={completionPct}
          />
        </div>

        {/* Tracking Sections */}
        <div className="space-y-4">
          <TrackingSection title="الصلوات المفروضة" icon="🕌" badge="أساسي">
            <TrackingCheckbox label="الفجر" checked={data.prayers.fajr} onChange={(v) => update((p) => ({ ...p, prayers: { ...p.prayers, fajr: v } }))} />
            <TrackingCheckbox label="الظهر" checked={data.prayers.dhuhr} onChange={(v) => update((p) => ({ ...p, prayers: { ...p.prayers, dhuhr: v } }))} />
            <TrackingCheckbox label="العصر" checked={data.prayers.asr} onChange={(v) => update((p) => ({ ...p, prayers: { ...p.prayers, asr: v } }))} />
            <TrackingCheckbox label="المغرب" checked={data.prayers.maghrib} onChange={(v) => update((p) => ({ ...p, prayers: { ...p.prayers, maghrib: v } }))} />
            <TrackingCheckbox label="العشاء" checked={data.prayers.isha} onChange={(v) => update((p) => ({ ...p, prayers: { ...p.prayers, isha: v } }))} />
          </TrackingSection>

          <TrackingSection title="السنن الرواتب" icon="🤲" badge="أساسي">
            <TrackingCheckbox label="سنة الفجر" checked={data.sunnah.fajr} onChange={(v) => update((p) => ({ ...p, sunnah: { ...p.sunnah, fajr: v } }))} />
            <TrackingCheckbox label="الوتر" checked={data.sunnah.witr} onChange={(v) => update((p) => ({ ...p, sunnah: { ...p.sunnah, witr: v } }))} />
            <TrackingCheckbox label="التراويح" checked={data.sunnah.taraweeh} onChange={(v) => update((p) => ({ ...p, sunnah: { ...p.sunnah, taraweeh: v } }))} />
          </TrackingSection>

          <TrackingSection title="سنن إضافية" icon="✨" badge="مكافأة">
            <TrackingCheckbox label="سنة الظهر" checked={data.sunnah.dhuhr} onChange={(v) => update((p) => ({ ...p, sunnah: { ...p.sunnah, dhuhr: v } }))} />
            <TrackingCheckbox label="سنة المغرب" checked={data.sunnah.maghrib} onChange={(v) => update((p) => ({ ...p, sunnah: { ...p.sunnah, maghrib: v } }))} />
            <TrackingCheckbox label="سنة العشاء" checked={data.sunnah.isha} onChange={(v) => update((p) => ({ ...p, sunnah: { ...p.sunnah, isha: v } }))} />
          </TrackingSection>

          <TrackingSection title="القرآن الكريم" icon="📖" badge="أساسي">
            <NumberInput label="عدد الصفحات" value={data.quran.pages} onChange={(v) => update((p) => ({ ...p, quran: { ...p.quran, pages: v } }))} max={604} />
            {data.quran.pages > 0 && (
              <p className="text-xs text-muted-foreground mr-1">
                +{Math.round(Math.min(data.quran.pages, 80) * 0.25)} أساسي
                {data.quran.pages > 80 && ` | +${Math.round((data.quran.pages - 80) * 0.25)} مكافأة`}
              </p>
            )}
            <TrackingCheckbox label="حفظ القرآن" checked={data.quran.memorization} onChange={(v) => update((p) => ({ ...p, quran: { ...p.quran, memorization: v } }))} />
          </TrackingSection>

          <TrackingSection title="الأذكار" icon="📿" badge="أساسي">
            <TrackingCheckbox label="أذكار الصباح" checked={data.adhkar.morning} onChange={(v) => update((p) => ({ ...p, adhkar: { ...p.adhkar, morning: v } }))} />
            <TrackingCheckbox label="أذكار المساء" checked={data.adhkar.evening} onChange={(v) => update((p) => ({ ...p, adhkar: { ...p.adhkar, evening: v } }))} />
          </TrackingSection>

          <TrackingSection title="الأعمال الصالحة" icon="💚" badge="مكافأة">
            <TrackingCheckbox label="صدقة" checked={data.goodDeeds.sadaqa} onChange={(v) => update((p) => ({ ...p, goodDeeds: { ...p.goodDeeds, sadaqa: v } }))} />
            <TrackingCheckbox label="الدعاء" checked={data.goodDeeds.duas} onChange={(v) => update((p) => ({ ...p, goodDeeds: { ...p.goodDeeds, duas: v } }))} />
          </TrackingSection>

          <TrackingSection title="الانضباط" icon="⏰" badge="مختلط">
            <TrackingCheckbox label="لا عادات سيئة اليوم" checked={data.discipline.noBadHabits} onChange={(v) => update((p) => ({ ...p, discipline: { ...p.discipline, noBadHabits: v } }))} />
            <TrackingCheckbox label="نمت ١٠:٠٠–١٠:٣٠ مساءً" checked={data.discipline.sleptOnTime} onChange={(v) => update((p) => ({ ...p, discipline: { ...p.discipline, sleptOnTime: v } }))} />
            <NumberInput label="ساعات النوم (مع القيلولة)" value={data.discipline.hoursSleep} onChange={(v) => update((p) => ({ ...p, discipline: { ...p.discipline, hoursSleep: v } }))} max={24} step={0.5} />
          </TrackingSection>
        </div>

        <div className="h-8" />
      </div>
    </div>
  );
};

export default Index;
