import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { BookOpen, BookOpenText, CalendarDays, ChartNoAxesCombined, Moon, Star, Sunset } from "lucide-react";
import AppShell from "../components/AppShell";
import RamadanCalendar from "../components/RamadanCalendar";
import ScoreDisplay from "../components/ScoreDisplay";
import { useTrackerDays } from "../hooks/use-tracker-days";
import { getRamadanDay } from "../lib/ramadan";
import { loadReflections } from "../lib/reflections";
import { calculateScoreDetailed, fastingLabels, hasDayLog, hasWorshipLog } from "../lib/scoring";
import { getDefaultDay, getTodayKey } from "../lib/storage";
import {
   ChartContainer,
   ChartTooltip,
   ChartTooltipContent,
} from "../components/ui/chart";
import {
   BarChart,
   Bar,
   XAxis,
   YAxis,
   LineChart,
   Line,
   CartesianGrid,
   Area,
   AreaChart,
   RadarChart,
   PolarGrid,
   PolarAngleAxis,
   PolarRadiusAxis,
   Radar,
} from "recharts";

const History = () => {
   const { days: allDays, loading } = useTrackerDays();
   const [reflections] = useState(loadReflections);
   const [params, setParams] = useSearchParams();
   const { hash } = useLocation();
   const scorePanel = useRef<HTMLDivElement>(null);
   const requestedPeriod = params.get("period");
   const period = requestedPeriod === "recent" || requestedPeriod === "all" ? requestedPeriod : "ramadan";
   const requestedDate = params.get("date") ?? "";
   const parsedDate = new Date(requestedDate + "T00:00:00Z");
   const scoreDate = /^\d{4}-\d{2}-\d{2}$/.test(requestedDate) && !Number.isNaN(parsedDate.getTime())
      && parsedDate.toISOString().slice(0, 10) === requestedDate ? requestedDate : null;

   useEffect(() => {
      if (hash !== "#daily-score" || !scoreDate || loading) return;
      const frame = requestAnimationFrame(() => scorePanel.current?.scrollIntoView({ block: "start" }));
      return () => cancelAnimationFrame(frame);
   }, [hash, loading, scoreDate]);

   const {
      records,
      bestDay,
      bestScore,
      meanScore,
      weeklyAvg,
      totalPages,
      avgSleep,
      fastingDays,
      reflectionDays,
      chartData,
      weeklyChartData,
      radarData,
      completionData,
   } = useMemo(() => {
      const today = getTodayKey();
      const dayMs = 86_400_000;
      const recentStart = new Date(Date.parse(today) - 29 * dayMs).toISOString().slice(0, 10);
      const weekStart = new Date(Date.parse(today) - 6 * dayMs).toISOString().slice(0, 10);
      const loggedDates = Object.keys(allDays).filter((date) => hasDayLog(allDays[date]));
      const dates = [...new Set([...loggedDates, ...Object.keys(reflections)])]
         .filter((date) => {
            if (period === "ramadan") return getRamadanDay(new Date(date + "T12:00:00")) > 0;
            return period === "all" || (date >= recentStart && date <= today);
         })
         .sort((a, b) => b.localeCompare(a));

      const records = dates.map((date) => {
         const day = allDays[date];
         const score = day && hasWorshipLog(day) ? calculateScoreDetailed(day) : null;
         return {
            date,
            fasting: day?.fasting,
            hasReflection: Boolean(reflections[date]),
            activity: day && score ? {
               date,
               total: score.totalScore,
               base: score.baseScore,
               bonus: score.bonusScore,
               completion: score.completionPct,
               hours: day.discipline.hoursSleep,
               pages: day.quran.pages,
               prayers: Object.values(day.prayers).filter(Boolean).length,
               adhkar: Object.values(day.adhkar).filter(Boolean).length,
            } : null,
         };
      });
      const rows = records.flatMap(({ activity }) => activity ? [activity] : []);
      const fastingDays = records.filter(({ fasting }) => fasting === "fasted").length;
      const reflectionDays = records.filter(({ hasReflection }) => hasReflection).length;

      const bestRecord =
         rows.length > 0
            ? rows.reduce((a, b) => (b.total > a.total ? b : a))
            : null;

      const lastWeek = rows.filter(({ date }) => date >= weekStart && date <= today);
      const weeklyAvg =
         lastWeek.length > 0
            ? Math.round(
                 (lastWeek.reduce((sum, r) => sum + r.total, 0) /
                    lastWeek.length) *
                    10,
              ) / 10
            : null;

      const totalPages = rows.reduce((sum, r) => sum + r.pages, 0);
      const avgSleep =
         rows.length > 0
            ? Math.round(
                 (rows.reduce((sum, r) => sum + r.hours, 0) / rows.length) * 10,
              ) / 10
            : 0;

      const avgCompletion =
         rows.length > 0
            ? Math.round(
                 rows.reduce((sum, r) => sum + r.completion, 0) / rows.length,
              )
            : 0;

      // Chart data (reversed for chronological order)
      const chartData = [...rows].reverse().map((r) => ({
         date: period === "all" ? r.date : r.date.slice(5),
         الأساسي: Math.round(r.base),
         المكافآت: Math.round(r.bonus),
         المجموع: Math.round(r.total),
      }));

      // Completion percentage over time
      const completionData = [...rows].reverse().map((r) => ({
         date: period === "all" ? r.date : r.date.slice(5),
         الإنجاز: r.completion,
      }));

      const byWeek = new Map<string, typeof rows>();
      for (const row of rows) {
         const date = new Date(row.date);
         const sinceMonday = (date.getUTCDay() + 6) % 7;
         const monday = new Date(date.getTime() - sinceMonday * dayMs).toISOString().slice(0, 10);
         const week = byWeek.get(monday) ?? [];
         week.push(row);
         byWeek.set(monday, week);
      }
      const weeks = [...byWeek.entries()].reverse().map(([monday, week]) => ({
         label: period === "all" ? monday : monday.slice(5),
         avg: Math.round(week.reduce((sum, row) => sum + row.total, 0) / week.length),
         completion: Math.round(week.reduce((sum, row) => sum + row.completion, 0) / week.length),
      }));

      // Radar chart - average performance across categories
      const radarData =
         rows.length > 0
            ? [
                 {
                    category: "الصلوات",
                    value: Math.round(
                       (rows.reduce((s, r) => s + r.prayers, 0) /
                          rows.length /
                          5) *
                          100,
                    ),
                 },
                 {
                    category: "الأذكار",
                    value: Math.round(
                       (rows.reduce((s, r) => s + r.adhkar, 0) /
                          rows.length /
                          2) *
                          100,
                    ),
                 },
                 {
                    category: "القرآن",
                    value: Math.round(
                       Math.min(
                          100,
                          (rows.reduce((s, r) => s + r.pages, 0) /
                             rows.length /
                             20) *
                             100,
                       ),
                    ),
                 },
                 {
                    category: "النوم",
                    value: Math.round(
                       Math.min(
                          100,
                          (rows.reduce((s, r) => s + r.hours, 0) /
                             rows.length /
                             8) *
                             100,
                       ),
                    ),
                 },
                 {
                    category: "الإنجاز",
                    value: avgCompletion,
                 },
              ]
            : [];

      return {
         records,
         bestDay: bestRecord?.date ?? null,
         bestScore: bestRecord?.total ?? null,
         meanScore: rows.length ? rows.reduce((sum, row) => sum + row.total, 0) / rows.length : null,
         weeklyAvg,
         totalPages,
         avgSleep,
         fastingDays,
         reflectionDays,
         chartData,
         weeklyChartData: weeks,
         radarData,
         completionData,
      };
   }, [allDays, period, reflections]);

   const formatDate = (key: string) => {
      const d = new Date(key + "T00:00:00");
      return d.toLocaleDateString("ar-TN-u-ca-gregory", {
         month: "short",
         day: "numeric",
         weekday: "short",
         year: period === "all" ? "numeric" : undefined,
      });
   };

   const chartConfig = {
      الأساسي: { label: "الأساسي", color: "hsl(var(--accent))" },
      المكافآت: { label: "المكافآت", color: "hsl(var(--highlight))" },
      المجموع: { label: "المجموع", color: "hsl(var(--primary))" },
   };

   const completionConfig = {
      الإنجاز: { label: "نسبة الإنجاز %", color: "hsl(var(--accent))" },
   };

   const weeklyConfig = {
      avg: { label: "المعدل", color: "hsl(var(--accent))" },
      pages: { label: "الصفحات", color: "hsl(var(--primary))" },
      completion: { label: "الإنجاز %", color: "hsl(var(--highlight))" },
   };

   const radarConfig = {
      value: { label: "النسبة %", color: "hsl(var(--accent))" },
   };

   return (
      <AppShell>
         <div className="page-wrap history-page">
            <header className="page-heading">
               <div>
                  <h1>سجل الإنجاز</h1>
                  <p>راجع عباداتك وصيامك وتأمّلاتك.</p>
               </div>
            </header>

            <RamadanCalendar days={allDays} loading={loading} />
            {scoreDate && (
               <div className="history-score" ref={scorePanel}>
                  <div>
                     <time dateTime={scoreDate}>{parsedDate.toLocaleDateString("ar-TN-u-ca-gregory", { dateStyle: "full", timeZone: "UTC" })}</time>
                     <Link className="record-link" to={`/?date=${scoreDate}`}>افتح يوميّات هذا اليوم</Link>
                  </div>
                  {loading ? <p role="status">جارٍ تحميل الإنجاز…</p> : (
                     <ScoreDisplay {...calculateScoreDetailed(allDays[scoreDate] ?? getDefaultDay())} />
                  )}
               </div>
            )}

            <div className="history-records-heading">
               <div>
                  <h2>الأنشطة المسجّلة</h2>
                  {!loading && <p>{records.length} يومًا في السجل</p>}
               </div>
               <fieldset className="segmented-control history-period surface">
                  <legend className="sr-only">الفترة المعروضة في السجل</legend>
                  <label>
                     <input className="sr-only" type="radio" name="period" checked={period === "ramadan"} onChange={() => setParams({}, { replace: true })} />
                     <span>رمضان</span>
                  </label>
                  <label>
                     <input className="sr-only" type="radio" name="period" checked={period === "recent"} onChange={() => setParams({ period: "recent" }, { replace: true })} />
                     <span>آخر 30 يومًا</span>
                  </label>
                  <label>
                     <input className="sr-only" type="radio" name="period" checked={period === "all"} onChange={() => setParams({ period: "all" }, { replace: true })} />
                     <span>كل الأيام</span>
                  </label>
               </fieldset>
            </div>

            {loading && records.length === 0 ? (
               <div className="surface empty-state" role="status">جارٍ تحميل السجل…</div>
            ) : records.length === 0 ? (
               <div className="surface empty-state">
                  <span className="section-icon" aria-hidden="true"><CalendarDays size={24} /></span>
                  <h2>{period === "recent" ? "لا توجد أيام مسجّلة خلال آخر 30 يومًا" :
                     period === "ramadan" ? "لا توجد أيام مسجّلة في رمضان" : "لا توجد أيام مسجّلة"}</h2>
                  <p>سجّل عباداتك أو تأمّلاتك اليومية لعرضها هنا.</p>
                  <Link to="/" className="primary-button">اذهب إلى المتابعة اليومية</Link>
               </div>
            ) : (
               <>
                  <div className="stats-grid history-stats">
                     <StatCard
                        label="أفضل يوم"
                        value={bestDay ? formatDate(bestDay) : "—"}
                        icon={<Star size={19} />}
                     />
                     <StatCard
                        label="متوسط آخر 7 أيام"
                        value={weeklyAvg === null ? "—" : String(weeklyAvg)}
                        icon={<ChartNoAxesCombined size={19} />}
                     />
                     <StatCard
                        label="أفضل نتيجة"
                        value={bestScore === null ? "—" : bestScore.toFixed(1)}
                        icon={<Star size={19} />}
                     />
                     <StatCard
                        label="متوسط النقاط"
                        value={meanScore === null ? "—" : meanScore.toFixed(1)}
                        icon={<ChartNoAxesCombined size={19} />}
                     />
                     <StatCard
                        label="إجمالي الصفحات"
                        value={`${totalPages}`}
                        icon={<BookOpen size={19} />}
                     />
                     <StatCard
                        label="معدل النوم"
                        value={`${avgSleep} س`}
                        icon={<Moon size={19} />}
                     />
                     <StatCard label="أيام الصيام" value={String(fastingDays)} icon={<Sunset size={19} />} />
                     <StatCard label="أيام التأمّل" value={String(reflectionDays)} icon={<BookOpenText size={19} />} />
                  </div>

                  {/* Main Charts Grid */}
                  <div className="history-charts">
                     {chartData.length > 1 && (
                        <div className="surface chart-card">
                           <h3 className="text-base font-black text-foreground mb-4 flex items-center gap-2">
                              النقاط اليومية
                           </h3>
                           <ChartContainer
                              config={chartConfig}
                              className="h-[240px] w-full"
                           >
                              <AreaChart data={chartData}>
                                 <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                                 <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                                 <YAxis tick={{ fontSize: 10 }} />
                                 <ChartTooltip content={<ChartTooltipContent />} />
                                 <Area
                                    isAnimationActive={false}
                                    type="monotone"
                                    dataKey="الأساسي"
                                    stackId="1"
                                    stroke="hsl(var(--accent))"
                                    fill="hsl(var(--accent))"
                                    fillOpacity={0.5}
                                 />
                                 <Area
                                    isAnimationActive={false}
                                    type="monotone"
                                    dataKey="المكافآت"
                                    stackId="1"
                                    stroke="hsl(var(--highlight))"
                                    fill="hsl(var(--highlight))"
                                    fillOpacity={0.5}
                                 />
                              </AreaChart>
                           </ChartContainer>
                        </div>
                     )}

                     {completionData.length > 1 && (
                        <div className="surface chart-card">
                           <h3 className="text-base font-black text-foreground mb-4 flex items-center gap-2">
                              نسبة الإنجاز اليومية
                           </h3>
                           <ChartContainer
                              config={completionConfig}
                              className="h-[240px] w-full"
                           >
                              <LineChart data={completionData}>
                                 <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                                 <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                                 <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                                 <ChartTooltip content={<ChartTooltipContent />} />
                                 <Line
                                    isAnimationActive={false}
                                    type="monotone"
                                    dataKey="الإنجاز"
                                    stroke="hsl(var(--accent))"
                                    strokeWidth={3}
                                    dot={{ r: 4, fill: "hsl(var(--accent))" }}
                                 />
                              </LineChart>
                           </ChartContainer>
                        </div>
                     )}
                  </div>

                  <div className="history-charts">
                     {weeklyChartData.length > 0 && (
                        <div className="surface chart-card">
                           <h3 className="text-base font-black text-foreground mb-4 flex items-center gap-2">
                              الأداء الأسبوعي
                           </h3>
                           <ChartContainer
                              config={weeklyConfig}
                              className="h-[240px] w-full"
                           >
                              <BarChart data={weeklyChartData}>
                                 <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                                 <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                                 <YAxis tick={{ fontSize: 10 }} />
                                 <ChartTooltip content={<ChartTooltipContent />} />
                                 <Bar isAnimationActive={false} dataKey="avg" fill="hsl(var(--accent))" radius={[8, 8, 0, 0]} />
                                 <Bar isAnimationActive={false} dataKey="completion" fill="hsl(var(--highlight))" radius={[8, 8, 0, 0]} />
                              </BarChart>
                           </ChartContainer>
                        </div>
                     )}

                     {radarData.length > 0 && (
                        <div className="surface chart-card">
                           <h3 className="text-base font-black text-foreground mb-4 flex items-center gap-2">
                              توازن الأداء
                           </h3>
                           <ChartContainer
                              config={radarConfig}
                              className="h-[240px] w-full"
                           >
                              <RadarChart data={radarData}>
                                 <PolarGrid />
                                 <PolarAngleAxis dataKey="category" tick={{ fontSize: 11 }} />
                                 <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                                 <Radar
                                    isAnimationActive={false}
                                    name="النسبة"
                                    dataKey="value"
                                    stroke="hsl(var(--accent))"
                                    fill="hsl(var(--accent))"
                                    fillOpacity={0.4}
                                    strokeWidth={2}
                                 />
                              </RadarChart>
                           </ChartContainer>
                        </div>
                     )}
                  </div>

                  {/* Table */}
                  <div className="surface overflow-hidden">
                     <div className="px-5 py-4 border-b border-border/30">
                        <h3 className="text-base font-black text-foreground">
                           السجل التفصيلي
                        </h3>
                     </div>
                     <div className="table-scroll overflow-x-auto">
                        <table className="history-table w-full text-sm">
                           <thead>
                              <tr className="border-b border-border/30 bg-secondary/20">
                                 <th className="text-right p-4 text-xs text-muted-foreground font-black">التاريخ</th>
                                 <th className="text-center p-4 text-xs text-muted-foreground font-black">الصيام</th>
                                 <th className="text-center p-4 text-xs text-muted-foreground font-black">الإنجاز</th>
                                 <th className="text-center p-4 text-xs text-muted-foreground font-black">النقاط</th>
                                 <th className="text-center p-4 text-xs text-muted-foreground font-black">القرآن</th>
                                 <th className="text-center p-4 text-xs text-muted-foreground font-black">النوم</th>
                              </tr>
                           </thead>
                           <tbody>
                              {records.map(({ date, fasting, hasReflection, activity }) => (
                                 <tr
                                    key={date}
                                    className={`border-b border-border/20 last:border-0 hover:bg-secondary/20 transition-colors ${
                                       date === bestDay ? "bg-primary/5" : ""
                                    }`}
                                 >
                                    <td className="p-4 text-foreground font-bold">
                                       <Link to={"/?date=" + date} className="record-link">{formatDate(date)}</Link>
                                       {date === bestDay && <Star className="record-star" size={13} aria-label="أفضل يوم" />}
                                       {hasReflection && <Link to={"/?date=" + date + "#daily-reflection"} className="record-reflection"><BookOpenText size={13} aria-hidden="true" /> قراءة التأمّل</Link>}
                                    </td>
                                    <td className="p-4 text-center">
                                       {fasting ? <span className={"fasting-status " + fasting}>{fastingLabels[fasting]}</span> : "—"}
                                    </td>
                                    <td className="p-4 text-center">
                                       <span
                                          className={`font-black ${
                                             activity?.completion === 100
                                                ? "text-accent"
                                                : (activity?.completion ?? 0) >= 80
                                                  ? "text-primary"
                                                  : "text-muted-foreground"
                                          }`}
                                       >
                                          {activity ? activity.completion + "%" : "—"}
                                       </span>
                                    </td>
                                    <td className="p-4 text-center">
                                       {activity ? (
                                          <Link className="record-link font-bold"
                                             aria-label={`تفاصيل نقاط ${formatDate(date)}`}
                                             to={`?period=${period}&date=${date}#daily-score`}>{Math.round(activity.total)}</Link>
                                       ) : "—"}
                                       {activity && activity.bonus > 0 && (
                                          <span className="text-xs text-highlight mr-1.5 font-black">
                                             +{Math.round(activity.bonus)}
                                          </span>
                                       )}
                                    </td>
                                    <td className="p-4 text-center text-muted-foreground font-bold">
                                       {activity ? activity.pages + " ص" : "—"}
                                    </td>
                                    <td className="p-4 text-center text-muted-foreground font-bold">
                                       {activity ? activity.hours + " س" : "—"}
                                    </td>
                                 </tr>
                              ))}
                           </tbody>
                        </table>
                     </div>
                  </div>
               </>
            )}

         </div>
      </AppShell>
   );
};

const StatCard = ({
   label,
   value,
   icon,
}: {
   label: string;
   value: string;
   icon: React.ReactNode;
}) => (
   <div className="surface stat-tile">
      <span className="section-icon" aria-hidden="true">{icon}</span>
      <div><p className="stat-label">{label}</p><strong className="stat-value">{value}</strong></div>
   </div>
);

export default History;
