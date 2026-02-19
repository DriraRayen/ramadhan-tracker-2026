import { useState, useEffect, useCallback } from "react";
import TrackingSection from "../components/TrackingSection";
import TrackingCheckbox from "../components/TrackingCheckbox";
import NumberInput from "../components/NumberInput";
import ScoreDisplay from "../components/ScoreDisplay";
import { DayData, calculateScoreDetailed } from "../lib/scoring";
import {
   getTodayKey,
   loadDay,
   saveDay,
   loadAllDays,
   getUserGoals,
   saveUserGoals,
   loadAllDaysForUserAsync,
   type UserGoals,
} from "../lib/storage";
import { getQuoteOfTheDay } from "../lib/quotes";
import {
   getRamadanDay,
   getRamadanDayOrdinal,
   getRamadanProgress,
   isRamadan,
   isLastTenDays,
   isOddNight,
   getSpecialNightName,
} from "../lib/ramadan";
import { Link, useNavigate } from "react-router-dom";
import {
   getCurrentUser,
   logout,
   isAdmin as checkIsAdmin,
   getAllUsers,
} from "../lib/auth";
import { USE_SUPABASE } from "../lib/supabase";

const Index = () => {
   const navigate = useNavigate();
   const [currentDate, setCurrentDate] = useState(() => new Date());
   const dateKey = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}-${String(currentDate.getDate()).padStart(2, "0")}`;
   const [data, setData] = useState<DayData>(() => loadDay(dateKey));
   const [goals, setGoals] = useState<UserGoals>(() => getUserGoals());
   const [showGoalsModal, setShowGoalsModal] = useState(false);
   const [isLeading, setIsLeading] = useState(false);

   const currentUser = getCurrentUser();
   const isUserAdmin = checkIsAdmin();

   // Calculate stats from all days
   const allDays = loadAllDays();
   const totalPagesRead = Object.values(allDays).reduce(
      (sum, day) => sum + day.quran.pages,
      0,
   );
   const totalDaysTracked = Object.keys(allDays).length;
   const avgScore =
      totalDaysTracked > 0
         ? Object.values(allDays).reduce(
              (sum, day) => sum + calculateScoreDetailed(day).totalScore,
              0,
           ) / totalDaysTracked
         : 0;
   const bestDayScore =
      totalDaysTracked > 0
         ? Math.max(
              ...Object.values(allDays).map(
                 (day) => calculateScoreDetailed(day).totalScore,
              ),
           )
         : 0;

   // Check if user is leading (in useEffect for async support)
   useEffect(() => {
      const checkLeading = async () => {
         if (!currentUser) {
            setIsLeading(false);
            return;
         }

         const users = await getAllUsers();
         const userScores = await Promise.all(
            users.map(async (user) => {
               const allDaysForUser = await loadAllDaysForUserAsync(
                  USE_SUPABASE ? user.id || user.username : user.username,
               );
               const total = Object.values(allDaysForUser).reduce(
                  (sum: number, day: DayData) => {
                     return sum + calculateScoreDetailed(day).totalScore;
                  },
                  0,
               );
               return { username: user.username, total };
            }),
         );

         userScores.sort((a, b) => b.total - a.total);
         setIsLeading(
            userScores[0]?.username === currentUser.username &&
               userScores[0]?.total > 0,
         );
      };

      checkLeading();
   }, [currentUser, totalDaysTracked]);

   const ramadanDay = getRamadanDay(currentDate);
   const specialNight = getSpecialNightName(currentDate);
   const isSpecialNight = isLastTenDays(currentDate);
   const isOddNightToday = isOddNight(currentDate);

   useEffect(() => {
      setData(loadDay(dateKey));
   }, [dateKey]);

   useEffect(() => {
      saveDay(dateKey, data);
   }, [data, dateKey]);

   const navigateDay = useCallback(
      (direction: -1 | 1) => {
         const newDate = new Date(currentDate);
         newDate.setDate(newDate.getDate() + direction);
         setCurrentDate(newDate);
      },
      [currentDate],
   );

   const goToToday = useCallback(() => {
      setCurrentDate(new Date());
   }, []);

   const handleLogout = () => {
      logout();
      navigate("/login");
   };

   // Keyboard shortcuts
   useEffect(() => {
      const handleKeyPress = (e: KeyboardEvent) => {
         // Arrow keys for navigation
         if (e.key === "ArrowLeft" && !e.ctrlKey && !e.metaKey) {
            navigateDay(1); // Next day (RTL)
         } else if (e.key === "ArrowRight" && !e.ctrlKey && !e.metaKey) {
            navigateDay(-1); // Previous day (RTL)
         } else if (e.key === "t" && !e.ctrlKey && !e.metaKey) {
            goToToday();
         } else if (e.key === "h" && !e.ctrlKey && !e.metaKey) {
            navigate("/history");
         }
      };

      // Only add listener if not typing in input
      const handleKeyDown = (e: KeyboardEvent) => {
         const target = e.target as HTMLElement;
         if (target.tagName === "INPUT" || target.tagName === "TEXTAREA")
            return;
         handleKeyPress(e);
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
   }, [navigate, navigateDay, goToToday]);

   const isToday = dateKey === getTodayKey();

   const update = useCallback((updater: (prev: DayData) => DayData) => {
      setData((prev) => updater(prev));
   }, []);

   const { baseScore, bonusScore, totalScore, completionPct } =
      calculateScoreDetailed(data);

   const formatDate = (key: string) => {
      const d = new Date(key + "T00:00:00");
      return d.toLocaleDateString("ar-SA", {
         weekday: "long",
         month: "long",
         day: "numeric",
      });
   };

   return (
      <div className="min-h-screen bg-background">
         <div className="max-w-2xl mx-auto px-4 py-6">
            {/* Header */}
            <div className="mb-6">
               <div className="flex items-center justify-between mb-4">
                  <div>
                     <h1 className="text-2xl font-bold text-foreground">
                        رفيق رمضان
                     </h1>
                     <p className="text-xs text-muted-foreground">
                        مرحباً، {currentUser?.displayName}
                     </p>
                  </div>
                  <div className="flex gap-2">
                     <Link
                        to="/history"
                        className="text-sm font-medium text-primary hover:text-primary/80 px-4 py-2 rounded-lg bg-secondary transition-colors"
                     >
                        📊 السجل
                     </Link>
                     {isUserAdmin && (
                        <Link
                           to="/admin"
                           className="text-sm font-medium text-accent hover:text-accent/80 px-4 py-2 rounded-lg bg-accent/10 transition-colors"
                        >
                           👑 الإدارة
                        </Link>
                     )}
                     <button
                        onClick={handleLogout}
                        className="text-sm font-medium text-destructive hover:text-destructive/80 px-4 py-2 rounded-lg bg-destructive/10 transition-colors"
                     >
                        🚪 خروج
                     </button>
                  </div>
               </div>
               {/* Day Navigation */}
               <div
                  className={`flex items-center justify-between border rounded-xl p-3 ${
                     isOddNightToday
                        ? "bg-gradient-to-r from-amber-500/20 via-yellow-400/20 to-amber-500/20 border-amber-400 shadow-lg shadow-amber-500/20"
                        : isSpecialNight
                          ? "bg-gradient-to-r from-primary/15 to-accent/15 border-primary/40"
                          : "bg-card border-border"
                  }`}
               >
                  <button
                     onClick={() => navigateDay(-1)}
                     className="px-3 py-2 rounded-lg bg-secondary hover:bg-secondary/80 transition-colors font-bold"
                     title="السابق (→)"
                  >
                     ← اليوم السابق
                  </button>
                  <div className="text-center flex-1 mx-3">
                     {specialNight && (
                        <div className="flex items-center justify-center gap-2 mb-1">
                           <span className="text-2xl animate-pulse">
                              {ramadanDay === 27 ? "⭐" : "✨"}
                           </span>
                           <p className="text-sm font-bold text-amber-600 dark:text-amber-400">
                              {specialNight}
                           </p>
                           <span className="text-2xl animate-pulse">
                              {ramadanDay === 27 ? "⭐" : "✨"}
                           </span>
                        </div>
                     )}
                     {isRamadan(currentDate) && (
                        <p className="text-lg font-bold text-primary mb-1">
                           اليوم {getRamadanDayOrdinal(currentDate)} من رمضان
                           {isLeading && (
                              <span className="mr-2" title="أنت في المقدمة!">
                                 🏆
                              </span>
                           )}
                        </p>
                     )}
                     <p className="text-sm font-medium text-muted-foreground">
                        {formatDate(dateKey)}
                     </p>
                     {!isToday && (
                        <button
                           onClick={goToToday}
                           className="text-xs text-accent hover:underline mt-1"
                           title="اليوم (T)"
                        >
                           العودة لليوم
                        </button>
                     )}
                  </div>
                  <button
                     onClick={() => navigateDay(1)}
                     className="px-3 py-2 rounded-lg bg-secondary hover:bg-secondary/80 transition-colors font-bold"
                     title="التالي (←)"
                  >
                     اليوم التالي →
                  </button>
               </div>
            </div>

            {/* Quote */}
            <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl p-5 mb-6 border border-primary/20">
               <p className="text-sm text-foreground italic leading-relaxed text-center">
                  "{getQuoteOfTheDay()}"
               </p>
            </div>

            {/* Quick Stats & Goals */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
               <div className="bg-card border border-border rounded-xl p-3 text-center">
                  <p className="text-2xl font-bold text-primary">
                     {totalDaysTracked}
                  </p>
                  <p className="text-xs text-muted-foreground">أيام مسجلة</p>
               </div>
               <div className="bg-card border border-border rounded-xl p-3 text-center">
                  <p className="text-2xl font-bold text-accent">
                     {avgScore.toFixed(1)}
                  </p>
                  <p className="text-xs text-muted-foreground">المعدل اليومي</p>
               </div>
               <div className="bg-card border border-border rounded-xl p-3 text-center">
                  <p className="text-2xl font-bold text-green-600">
                     {totalPagesRead}
                  </p>
                  <p className="text-xs text-muted-foreground">صفحات القرآن</p>
               </div>
               <div className="bg-card border border-border rounded-xl p-3 text-center">
                  <p className="text-2xl font-bold text-orange-600">
                     {bestDayScore.toFixed(1)}
                  </p>
                  <p className="text-xs text-muted-foreground">أفضل يوم</p>
               </div>
            </div>

            {/* Quran Goal Progress */}
            <div className="bg-card border border-border rounded-xl p-4 mb-6">
               <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-bold text-foreground">
                     هدف القرآن الكريم
                  </h3>
                  <button
                     onClick={() => setShowGoalsModal(!showGoalsModal)}
                     className="text-xs text-primary hover:underline"
                  >
                     تغيير الهدف
                  </button>
               </div>
               <div className="mb-2">
                  <div className="flex justify-between text-xs text-muted-foreground mb-1">
                     <span>{totalPagesRead} صفحة</span>
                     <span>{goals.quranPagesTotal} صفحة</span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2.5">
                     <div
                        className="bg-gradient-to-r from-green-500 to-emerald-600 h-2.5 rounded-full transition-all duration-500"
                        style={{
                           width: `${Math.min((totalPagesRead / goals.quranPagesTotal) * 100, 100)}%`,
                        }}
                     ></div>
                  </div>
               </div>
               <p className="text-xs text-muted-foreground text-center">
                  {totalPagesRead >= goals.quranPagesTotal
                     ? "🎉 تهانينا! أكملت هدفك"
                     : `باقي ${goals.quranPagesTotal - totalPagesRead} صفحة`}
               </p>

               {showGoalsModal && (
                  <div className="mt-3 p-3 bg-secondary rounded-lg">
                     <NumberInput
                        label="الهدف الكلي لصفحات القرآن"
                        value={goals.quranPagesTotal}
                        onChange={(v) => {
                           const newGoals = { ...goals, quranPagesTotal: v };
                           setGoals(newGoals);
                           saveUserGoals(newGoals);
                        }}
                        max={3000}
                        step={10}
                     />
                     <p className="text-xs text-muted-foreground mt-2">
                        💡 القرآن الكامل = 604 صفحات | مرتين = 1208 صفحات
                     </p>
                  </div>
               )}
            </div>

            {/* Keyboard Shortcuts Hint */}
            <div className="bg-gradient-to-r from-accent/5 to-primary/5 rounded-lg p-2 mb-6 text-center">
               <p className="text-xs text-muted-foreground">
                  💡 اختصارات: ← التالي | → السابق | T اليوم | H السجل
               </p>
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
               <TrackingSection
                  title="الصلوات المفروضة"
                  icon="🕌"
                  badge="أساسي"
                  badgeColor="essential"
               >
                  <TrackingCheckbox
                     label="الفجر"
                     checked={data.prayers.fajr}
                     onChange={(v) =>
                        update((p) => ({
                           ...p,
                           prayers: { ...p.prayers, fajr: v },
                        }))
                     }
                  />
                  <TrackingCheckbox
                     label="الظهر"
                     checked={data.prayers.dhuhr}
                     onChange={(v) =>
                        update((p) => ({
                           ...p,
                           prayers: { ...p.prayers, dhuhr: v },
                        }))
                     }
                  />
                  <TrackingCheckbox
                     label="العصر"
                     checked={data.prayers.asr}
                     onChange={(v) =>
                        update((p) => ({
                           ...p,
                           prayers: { ...p.prayers, asr: v },
                        }))
                     }
                  />
                  <TrackingCheckbox
                     label="المغرب"
                     checked={data.prayers.maghrib}
                     onChange={(v) =>
                        update((p) => ({
                           ...p,
                           prayers: { ...p.prayers, maghrib: v },
                        }))
                     }
                  />
                  <TrackingCheckbox
                     label="العشاء"
                     checked={data.prayers.isha}
                     onChange={(v) =>
                        update((p) => ({
                           ...p,
                           prayers: { ...p.prayers, isha: v },
                        }))
                     }
                  />
               </TrackingSection>

               <TrackingSection
                  title="السنن والنوافل"
                  icon="🤲"
                  badge="أساسي"
                  badgeColor="essential"
               >
                  <TrackingCheckbox
                     label="صلاة الضحى"
                     checked={data.sunnah.duha}
                     onChange={(v) =>
                        update((p) => ({
                           ...p,
                           sunnah: { ...p.sunnah, duha: v },
                        }))
                     }
                  />
                  <TrackingCheckbox
                     label="سنة الفجر"
                     checked={data.sunnah.fajr}
                     onChange={(v) =>
                        update((p) => ({
                           ...p,
                           sunnah: { ...p.sunnah, fajr: v },
                        }))
                     }
                  />
                  <TrackingCheckbox
                     label="سنة الظهر"
                     checked={data.sunnah.dhuhr}
                     onChange={(v) =>
                        update((p) => ({
                           ...p,
                           sunnah: { ...p.sunnah, dhuhr: v },
                        }))
                     }
                  />
                  <TrackingCheckbox
                     label="سنة المغرب"
                     checked={data.sunnah.maghrib}
                     onChange={(v) =>
                        update((p) => ({
                           ...p,
                           sunnah: { ...p.sunnah, maghrib: v },
                        }))
                     }
                  />
                  <div className="flex items-center gap-2">
                     <TrackingCheckbox
                        label="التراويح"
                        checked={data.sunnah.taraweeh}
                        onChange={(v) =>
                           update((p) => ({
                              ...p,
                              sunnah: { ...p.sunnah, taraweeh: v },
                           }))
                        }
                     />
                     {data.sunnah.taraweeh && (
                        <NumberInput
                           label="عدد الركعات"
                           value={data.sunnah.taraweehRakaas}
                           onChange={(v) =>
                              update((p) => ({
                                 ...p,
                                 sunnah: { ...p.sunnah, taraweehRakaas: v },
                              }))
                           }
                           max={20}
                           step={2}
                        />
                     )}
                  </div>
                  <TrackingCheckbox
                     label="صلاة الشفع"
                     checked={data.sunnah.shafa}
                     onChange={(v) =>
                        update((p) => ({
                           ...p,
                           sunnah: { ...p.sunnah, shafa: v },
                        }))
                     }
                  />
                  <TrackingCheckbox
                     label="صلاة الوتر"
                     checked={data.sunnah.witr}
                     onChange={(v) =>
                        update((p) => ({
                           ...p,
                           sunnah: { ...p.sunnah, witr: v },
                        }))
                     }
                  />
               </TrackingSection>

               <TrackingSection
                  title="الأذكار"
                  icon="📿"
                  badge="أساسي"
                  badgeColor="essential"
               >
                  <TrackingCheckbox
                     label="أذكار الصباح"
                     checked={data.adhkar.morning}
                     onChange={(v) =>
                        update((p) => ({
                           ...p,
                           adhkar: { ...p.adhkar, morning: v },
                        }))
                     }
                  />
                  <TrackingCheckbox
                     label="أذكار المساء"
                     checked={data.adhkar.evening}
                     onChange={(v) =>
                        update((p) => ({
                           ...p,
                           adhkar: { ...p.adhkar, evening: v },
                        }))
                     }
                  />
               </TrackingSection>

               <TrackingSection
                  title="القرآن الكريم"
                  icon="📖"
                  badge="أساسي"
                  badgeColor="essential"
               >
                  <NumberInput
                     label="عدد الصفحات (الحد الأدنى: 20 صفحة)"
                     value={data.quran.pages}
                     onChange={(v) =>
                        update((p) => ({
                           ...p,
                           quran: { ...p.quran, pages: v },
                        }))
                     }
                     max={604}
                  />
                  {data.quran.pages > 0 && (
                     <p className="text-xs text-muted-foreground mr-1">
                        {data.quran.pages >= 20
                           ? `✅ ${Math.min(data.quran.pages, 20)} صفحة (أساسي: 10 نقاط)`
                           : `⚠️ ${data.quran.pages} صفحة (جزئي: ${Math.round((data.quran.pages / 20) * 10)} نقاط)`}
                        {data.quran.pages > 20 &&
                           ` | مكافأة: +${Math.round((data.quran.pages - 20) * 0.5)} نقطة`}
                     </p>
                  )}
               </TrackingSection>

               <TrackingSection
                  title="أعمال إضافية"
                  icon="✨"
                  badge="مكافأة"
                  badgeColor="bonus"
               >
                  <TrackingCheckbox
                     label="حفظ القرآن (جزء /حزب)"
                     checked={data.quran.memorization}
                     onChange={(v) =>
                        update((p) => ({
                           ...p,
                           quran: { ...p.quran, memorization: v },
                        }))
                     }
                  />
                  <NumberInput
                     label="حفظ آيات من القرآن"
                     value={data.quran.verses}
                     onChange={(v) =>
                        update((p) => ({
                           ...p,
                           quran: { ...p.quran, verses: v },
                        }))
                     }
                     max={100}
                  />
                  {data.quran.verses > 0 && (
                     <p className="text-xs text-muted-foreground mr-1">
                        مكافأة: +{Math.round(data.quran.verses * 0.5)} نقطة
                     </p>
                  )}
                  <TrackingCheckbox
                     label="صدقة"
                     checked={data.goodDeeds.sadaqa}
                     onChange={(v) =>
                        update((p) => ({
                           ...p,
                           goodDeeds: { ...p.goodDeeds, sadaqa: v },
                        }))
                     }
                  />
                  <TrackingCheckbox
                     label="الدعاء والذكر"
                     checked={data.goodDeeds.duas}
                     onChange={(v) =>
                        update((p) => ({
                           ...p,
                           goodDeeds: { ...p.goodDeeds, duas: v },
                        }))
                     }
                  />
                  <TrackingCheckbox
                     label="لا عادات سيئة اليوم"
                     checked={data.discipline.noBadHabits}
                     onChange={(v) =>
                        update((p) => ({
                           ...p,
                           discipline: { ...p.discipline, noBadHabits: v },
                        }))
                     }
                  />
                  <TrackingCheckbox
                     label="نمت مبكراً (11:00-11:30 م)"
                     checked={data.discipline.sleptOnTime}
                     onChange={(v) =>
                        update((p) => ({
                           ...p,
                           discipline: { ...p.discipline, sleptOnTime: v },
                        }))
                     }
                  />
                  <NumberInput
                     label="ساعات النوم (مع القيلولة)"
                     value={data.discipline.hoursSleep}
                     onChange={(v) =>
                        update((p) => ({
                           ...p,
                           discipline: { ...p.discipline, hoursSleep: v },
                        }))
                     }
                     max={24}
                     step={0.5}
                  />
               </TrackingSection>
            </div>

            <div className="h-8" />
         </div>
      </div>
   );
};

export default Index;
