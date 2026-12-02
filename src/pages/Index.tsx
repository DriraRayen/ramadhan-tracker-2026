import { useEffect, useState } from "react";
import { BookOpen, CalendarDays, Check, ChevronLeft, ChevronRight, CircleCheck, HandHeart, MoonStar, Pencil, Sparkles, Star, Sunrise, Sunset, TrendingUp, Trophy } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AppShell from "../components/AppShell";
import NumberInput from "../components/NumberInput";
import ReflectionEditor from "../components/ReflectionEditor";
import ScoreDisplay from "../components/ScoreDisplay";
import TrackingCheckbox from "../components/TrackingCheckbox";
import TrackingSection from "../components/TrackingSection";
import { useTrackerDays } from "../hooks/use-tracker-days";
import { getAllUsers, getCurrentUser } from "../lib/auth";
import { getQuoteOfTheDay } from "../lib/quotes";
import { getRamadanDay, getSpecialNightName, RAMADAN_DAYS, RAMADAN_START } from "../lib/ramadan";
import { calculateScoreDetailed, fastingLabels, QURAN_ESSENTIAL_PAGES, hasDayLog, hasWorshipLog, type DayData, type FastingStatus } from "../lib/scoring";
import { getDefaultDay, getTodayKey, getUserGoals, loadAllDaysForUserAsync, saveUserGoals, syncUserGoals } from "../lib/storage";
import { USE_SUPABASE } from "../lib/supabase";

const prayers = [
   ["fajr", "الفجر"], ["dhuhr", "الظهر"], ["asr", "العصر"], ["maghrib", "المغرب"], ["isha", "العشاء"],
] as const;
const sunnah = [
   ["duha", "صلاة الضحى"], ["fajr", "سنة الفجر"], ["dhuhr", "سنة الظهر"], ["maghrib", "سنة المغرب"],
   ["taraweeh", "التراويح"], ["shafa", "صلاة الشفع"], ["witr", "صلاة الوتر"],
] as const;
const adhkar = [["morning", "أذكار الصباح"], ["evening", "أذكار المساء"]] as const;
const fastingOptions: { value: FastingStatus | null; label: string }[] = [
   { value: "fasted", label: fastingLabels.fasted },
   { value: "not-fasted", label: fastingLabels["not-fasted"] },
   { value: null, label: "غير مسجّل" },
];
const dateFormatter = new Intl.DateTimeFormat("ar-TN-u-ca-gregory", {
   weekday: "long", month: "long", day: "numeric", year: "numeric",
});

const arabicNumber = new Intl.NumberFormat("ar-TN-u-nu-arab");

function toDateKey(date: Date) {
   return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

export default function Index() {
   const navigate = useNavigate();
   const [params, setParams] = useSearchParams();
   const { days, loading, updateDay } = useTrackerDays();
   const [goals, setGoals] = useState(getUserGoals);
   const [editingGoal, setEditingGoal] = useState(false);
   const [goalLoading, setGoalLoading] = useState(USE_SUPABASE);
   const [isLeading, setIsLeading] = useState(false);
   const user = getCurrentUser();

   const today = getTodayKey();
   const requestedKey = params.get("date") ?? today;
   const requestedDate = new Date(requestedKey + "T12:00:00");
   const dateKey = /^\d{4}-\d{2}-\d{2}$/.test(requestedKey) && toDateKey(requestedDate) === requestedKey ? requestedKey : today;
   const selectedDate = new Date(dateKey + "T12:00:00");
   const ramadanDay = getRamadanDay(selectedDate);
   const specialNight = getSpecialNightName(selectedDate);
   const data = days[dateKey] ?? getDefaultDay();

   const trackedDays = Object.values(days).filter(hasDayLog);
   const totalPages = trackedDays.reduce((sum, day) => sum + day.quran.pages, 0);
   const dayScores = trackedDays.filter(hasWorshipLog).map((day) => calculateScoreDetailed(day).totalScore);
   const totalScore = dayScores.reduce((sum, score) => sum + score, 0);
   const prayerCount = Object.values(data.prayers).filter(Boolean).length;
   const dailyScore = calculateScoreDetailed(data);
   const goalPercent = goals.quranPagesTotal > 0 ? Math.min(100, Math.round(totalPages / goals.quranPagesTotal * 100)) : 0;

   useEffect(() => {
      if (!USE_SUPABASE) return;
      let active = true;
      syncUserGoals().then((synced) => {
         if (active) setGoals(synced);
      }).catch(console.error).finally(() => {
         if (active) setGoalLoading(false);
      });
      return () => { active = false; };
   }, []);

   useEffect(() => {
      if (!user?.username || !totalScore) {
         setIsLeading(false);
         return;
      }
      let active = true;
      getAllUsers().then(async (users) => {
         const scores = await Promise.all(users.map(async (member) => {
            if (member.username === user.username) return { name: member.username, score: totalScore };
            const memberDays = await loadAllDaysForUserAsync(member.id || member.username);
            const score = Object.values(memberDays).reduce((sum, day) => sum + calculateScoreDetailed(day).totalScore, 0);
            return { name: member.username, score };
         }));
         if (active) setIsLeading(scores.sort((a, b) => b.score - a.score)[0]?.name === user.username);
      }).catch(console.error);
      return () => { active = false; };
   }, [user?.username, totalScore]);

   const selectDate = (key: string) => setParams(key === today ? {} : { date: key }, { replace: true });
   const moveDay = (offset: number) => {
      const date = new Date(selectedDate);
      date.setDate(date.getDate() + offset);
      selectDate(toDateKey(date));
   };

   useEffect(() => {
      const onKeyDown = (event: KeyboardEvent) => {
         const target = event.target as HTMLElement;
         if (event.altKey || event.ctrlKey || event.metaKey || target.closest("input, textarea, select, button, a, [contenteditable]")) return;

         if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            const next = new Date(dateKey + "T12:00:00");
            next.setDate(next.getDate() + (event.key === "ArrowLeft" ? -1 : 1));
            const key = toDateKey(next);
            setParams(key === today ? {} : { date: key }, { replace: true });
         } else if (event.key.toLowerCase() === "t") {
            setParams({}, { replace: true });
         } else if (event.key.toLowerCase() === "h") {
            navigate("/history");
         }
      };
      window.addEventListener("keydown", onKeyDown);
      return () => window.removeEventListener("keydown", onKeyDown);
   }, [dateKey, navigate, setParams, today]);

   function change<Group extends Exclude<keyof DayData, "fasting">, Key extends keyof DayData[Group]>(group: Group, key: Key, value: DayData[Group][Key]) {
      updateDay(dateKey, { ...data, [group]: { ...data[group], [key]: value } });
   }

   return (
      <AppShell>
         <div className="page-wrap dashboard">
            <header className="page-heading">
               <div>
                  <h1>المتابعة اليومية</h1>
                  <p>أهلاً، <bdi>{user?.displayName}</bdi>{isLeading && <Trophy size={16} aria-label="أنت في المقدمة" />}</p>
               </div>
               <div className="date-navigation surface">
                  <button type="button" className="icon-button" aria-label="اليوم السابق" onClick={() => moveDay(-1)}><ChevronRight size={20} /></button>
                  <label className="date-picker">
                     <CalendarDays size={17} aria-hidden="true" />
                     <time dateTime={dateKey} aria-live="polite">{dateFormatter.format(selectedDate)}</time>
                     <input type="date" aria-label="اختر تاريخ المتابعة" value={dateKey}
                        onChange={(event) => { if (event.target.value) selectDate(event.target.value); }} />
                  </label>
                  <button type="button" className="icon-button" aria-label="اليوم التالي" onClick={() => moveDay(1)}><ChevronLeft size={20} /></button>
               </div>
            </header>

            <section className="ramadan-hero">
               <div className="hero-copy">
                  <span className="hero-tag"><MoonStar size={15} />{ramadanDay ? "اليوم " + ramadanDay + " من " + RAMADAN_DAYS : "رمضان ١٤٤٧ هـ"}</span>
                  <h2>رمضان مبارك</h2>
                  <p>{specialNight || "تابع عباداتك واجعل لكل يوم أثرًا."}</p>
                  {ramadanDay > 0 && <progress className="season-progress" value={ramadanDay} max={RAMADAN_DAYS} aria-label="أيام رمضان" />}
                  <div className="hero-actions">
                     {dateKey !== today && <button className="hero-link" onClick={() => selectDate(today)}>العودة إلى اليوم <ChevronLeft size={15} /></button>}
                     {!ramadanDay && <button className="hero-link" onClick={() => selectDate(RAMADAN_START)}>عرض أول يوم من رمضان <ChevronLeft size={15} /></button>}
                  </div>
               </div>
            </section>

            <ul className="stats-grid" aria-label="ملخص التقدم">
               {[
                  { icon: CalendarDays, label: "أيام مسجلة", value: trackedDays.length },
                  { icon: BookOpen, label: "صفحات مقروءة", value: totalPages },
                  { icon: TrendingUp, label: "المعدل اليومي", value: (totalScore / (dayScores.length || 1)).toFixed(1) },
                  { icon: Star, label: "أفضل نتيجة", value: dayScores.reduce((max, score) => Math.max(max, score), 0).toFixed(1) },
               ].map(({ icon: Icon, label, value }) => (
                  <li key={label} className="surface stat-tile">
                     <span className="section-icon" aria-hidden="true"><Icon size={19} /></span>
                     <div><p className="stat-label">{label}</p><strong className="stat-value">{value}</strong></div>
                  </li>
               ))}
            </ul>

            <div className="dashboard-columns">
               <section className="daily-panel" aria-labelledby="daily-heading">
                  <header className="block-heading">
                     <h2 id="daily-heading">عبادات اليوم</h2>
                     {loading && <span className="text-sm text-muted-foreground" role="status">جارٍ تحميل السجل…</span>}
                     {!loading && <a className="mobile-score" href="#daily-score"><TrendingUp size={16} aria-hidden="true" /> <span>الإنجاز</span> <b dir="ltr">{dailyScore.completionPct}%</b></a>}
                  </header>
                  <fieldset className="tracking-stack" disabled={loading}>
                     <TrackingSection className="prayer-section" title="الصلوات المفروضة" icon={<Sunrise size={20} />} detail={prayerCount + " من 5"}>
                        {prayers.map(([key, label]) => <TrackingCheckbox key={key} label={label} checked={data.prayers[key]} onChange={(value) => change("prayers", key, value)} />)}
                     </TrackingSection>

                     <TrackingSection title="صيام اليوم" icon={<Sunset size={20} />}>
                        <fieldset className="segmented-control fasting-options">
                           <legend className="sr-only">حالة صيام اليوم</legend>
                           {fastingOptions.map(({ value, label }) => (
                              <label key={label}>
                                 <input className="sr-only" type="radio" name="fasting" checked={(data.fasting ?? null) === value}
                                    onChange={() => updateDay(dateKey, { ...data, fasting: value })} />
                                 <span>{(data.fasting ?? null) === value && <Check size={15} aria-hidden="true" />}{label}</span>
                              </label>
                           ))}
                        </fieldset>
                     </TrackingSection>

                     <div className="tracking-pair">
                        <TrackingSection title="القرآن الكريم" icon={<BookOpen size={19} />}>
                           <NumberInput label="الصفحات المقروءة" value={data.quran.pages} onChange={(value) => change("quran", "pages", value)} max={604} />
                           <div className="quran-daily-goal">
                              <label htmlFor="quran-daily-progress">
                                 <strong>{arabicNumber.format(data.quran.pages)}</strong> من {arabicNumber.format(QURAN_ESSENTIAL_PAGES)} صفحة اليوم
                              </label>
                              <progress id="quran-daily-progress" className="goal-progress"
                                 value={Math.min(QURAN_ESSENTIAL_PAGES, data.quran.pages)} max={QURAN_ESSENTIAL_PAGES} />
                           </div>
                        </TrackingSection>
                        <TrackingSection title="الأذكار" icon={<MoonStar size={19} />}>
                           {adhkar.map(([key, label]) => <TrackingCheckbox key={key} label={label} checked={data.adhkar[key]} onChange={(value) => change("adhkar", key, value)} />)}
                        </TrackingSection>
                     </div>

                  </fieldset>
                  <details className="extra-worship" open>
                     <summary>السنن والأعمال الإضافية</summary>
                     <fieldset className="tracking-stack" disabled={loading}>
                        <TrackingSection title="السنن والنوافل" icon={<HandHeart size={19} />}>
                           {sunnah.map(([key, label]) => (
                              <div key={key} className="tracking-item">
                                 <TrackingCheckbox label={label} checked={data.sunnah[key]} onChange={(value) => change("sunnah", key, value)} />
                                 {key === "taraweeh" && data.sunnah.taraweeh && (
                                    <NumberInput label="ركعات التراويح" value={data.sunnah.taraweehRakaas} onChange={(value) => change("sunnah", "taraweehRakaas", value)} step={2} max={20} />
                                 )}
                              </div>
                           ))}
                        </TrackingSection>

                        <TrackingSection title="أعمال إضافية" icon={<Sparkles size={19} />} detail="نقاط إضافية">
                           <TrackingCheckbox label="حفظ القرآن (جزء أو حزب)" checked={data.quran.memorization} onChange={(value) => change("quran", "memorization", value)} />
                           <NumberInput label="الآيات المحفوظة" value={data.quran.verses} onChange={(value) => change("quran", "verses", value)} max={100} />
                           <TrackingCheckbox label="صدقة" checked={data.goodDeeds.sadaqa} onChange={(value) => change("goodDeeds", "sadaqa", value)} />
                           <TrackingCheckbox label="الدعاء والذكر" checked={data.goodDeeds.duas} onChange={(value) => change("goodDeeds", "duas", value)} />
                           <TrackingCheckbox label="تجنّبت العادات السيئة" checked={data.discipline.noBadHabits} onChange={(value) => change("discipline", "noBadHabits", value)} />
                           <TrackingCheckbox label="نمت مبكرًا (11:00–11:30 م)" checked={data.discipline.sleptOnTime} onChange={(value) => change("discipline", "sleptOnTime", value)} />
                           <NumberInput label="ساعات النوم مع القيلولة" value={data.discipline.hoursSleep} onChange={(value) => change("discipline", "hoursSleep", value)} max={24} step={0.5} />
                        </TrackingSection>
                     </fieldset>
                  </details>
                  <ReflectionEditor key={dateKey} dateKey={dateKey} />
               </section>

               <aside className="dashboard-aside" aria-label="الإنجاز والأهداف">
                  <ScoreDisplay {...dailyScore} />
                  <section className="surface goal-card">
                     <header className="tracking-heading">
                        <span className="section-icon"><BookOpen size={18} /></span>
                        <h2>هدف القرآن</h2>
                        <button className="icon-button" aria-label="تعديل هدف القرآن" aria-expanded={editingGoal}
                           disabled={goalLoading} onClick={() => setEditingGoal(!editingGoal)}><Pencil size={17} /></button>
                     </header>
                     <div className="goal-numbers"><span><strong>{totalPages}</strong> / {goals.quranPagesTotal} صفحة</span><b dir="ltr">{goalPercent}%</b></div>
                     <progress className="goal-progress" value={goalPercent} max={100} aria-label="التقدم نحو هدف القرآن" />
                     {editingGoal ? (
                        <div className="goal-editor">
                           <NumberInput label="عدد صفحات الهدف" value={goals.quranPagesTotal}
                              min={1} max={3000} step={10} onChange={(value) => {
                                 const next = { ...goals, quranPagesTotal: value };
                                 setGoals(next);
                                 saveUserGoals(next);
                              }} />
                        </div>
                     ) : (
                        <p className="tracking-note">{goalPercent === 100 ? "أكملت هدفك، بارك الله فيك!" : "تبقّى " + Math.max(goals.quranPagesTotal - totalPages, 0) + " صفحة"}</p>
                     )}
                  </section>
                  <figure className="daily-quote">
                     <figcaption><Sparkles size={17} /> تذكير اليوم</figcaption>
                     <blockquote>{getQuoteOfTheDay()}</blockquote>
                  </figure>
               </aside>
            </div>
            <footer className="dashboard-footer">
               <span><CircleCheck size={16} aria-hidden="true" /> يُسجَّل التقدم عند تعديل عباداتك.</span>
               <Link to={`/history?date=${dateKey}${ramadanDay ? "" : "&period=all"}#daily-score`}>عرض إنجاز هذا اليوم</Link>
            </footer>
         </div>
      </AppShell>
   );
}
