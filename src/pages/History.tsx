import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loadAllDays } from "../lib/storage";
import { calculateScoreDetailed, DayData } from "../lib/scoring";
import { getCurrentUser, logout, isAdmin as checkIsAdmin } from "../lib/auth";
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
   ResponsiveContainer,
   CartesianGrid,
   Legend,
   Area,
   AreaChart,
   RadarChart,
   PolarGrid,
   PolarAngleAxis,
   PolarRadiusAxis,
   Radar,
} from "recharts";

const History = () => {
   const navigate = useNavigate();
   const currentUser = getCurrentUser();
   const isUserAdmin = checkIsAdmin();

   const handleLogout = () => {
      logout();
      navigate("/login");
   };

   const {
      rows,
      bestDay,
      weeklyAvg,
      totalPages,
      avgSleep,
      chartData,
      weeklyChartData,
      radarData,
      completionData,
   } = useMemo(() => {
      const allDays = loadAllDays();
      const today = new Date();
      const rows: {
         date: string;
         total: number;
         base: number;
         bonus: number;
         completion: number;
         hours: number;
         pages: number;
         prayers: number;
         adhkar: number;
      }[] = [];

      for (let i = 0; i < 30; i++) {
         const d = new Date(today);
         d.setDate(d.getDate() - i);
         const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
         const dayData: DayData | undefined = allDays[key];

         if (dayData) {
            const s = calculateScoreDetailed(dayData);
            const prayersCount = Object.values(dayData.prayers).filter(
               Boolean,
            ).length;
            const adhkarCount = Object.values(dayData.adhkar).filter(
               Boolean,
            ).length;

            rows.push({
               date: key,
               total: s.totalScore,
               base: s.baseScore,
               bonus: s.bonusScore,
               completion: s.completionPct,
               hours: dayData.discipline.hoursSleep,
               pages: dayData.quran.pages,
               prayers: prayersCount,
               adhkar: adhkarCount,
            });
         }
      }

      const bestDay =
         rows.length > 0
            ? rows.reduce((a, b) => (b.total > a.total ? b : a)).date
            : null;

      const lastWeek = rows.slice(0, 7);
      const weeklyAvg =
         lastWeek.length > 0
            ? Math.round(
                 (lastWeek.reduce((sum, r) => sum + r.total, 0) /
                    lastWeek.length) *
                    10,
              ) / 10
            : 0;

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
         date: r.date.slice(5), // MM-DD
         الأساسي: Math.round(r.base),
         المكافآت: Math.round(r.bonus),
         المجموع: Math.round(r.total),
      }));

      // Completion percentage over time
      const completionData = [...rows].reverse().map((r) => ({
         date: r.date.slice(5),
         الإنجاز: r.completion,
      }));

      // Weekly averages
      const weeks: {
         label: string;
         avg: number;
         pages: number;
         sleep: number;
         completion: number;
      }[] = [];
      for (let i = 0; i < rows.length; i += 7) {
         const chunk = rows.slice(i, i + 7);
         if (chunk.length > 0) {
            weeks.push({
               label: `أسبوع ${weeks.length + 1}`,
               avg: Math.round(
                  chunk.reduce((s, r) => s + r.total, 0) / chunk.length,
               ),
               pages: chunk.reduce((s, r) => s + r.pages, 0),
               sleep:
                  Math.round(
                     (chunk.reduce((s, r) => s + r.hours, 0) / chunk.length) *
                        10,
                  ) / 10,
               completion: Math.round(
                  chunk.reduce((s, r) => s + r.completion, 0) / chunk.length,
               ),
            });
         }
      }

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
         rows,
         bestDay,
         weeklyAvg,
         totalPages,
         avgSleep,
         chartData,
         weeklyChartData: weeks.reverse(),
         radarData,
         completionData,
      };
   }, []);

   const formatDate = (key: string) => {
      const d = new Date(key + "T00:00:00");
      return d.toLocaleDateString("ar-SA", {
         month: "short",
         day: "numeric",
         weekday: "short",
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
      <div className="min-h-screen bg-background">
         <div className="max-w-4xl mx-auto px-4 py-6">
            <div className="flex items-center justify-between mb-6">
               <div>
                  <h1 className="text-2xl font-bold text-foreground">
                     📊 السجل والإحصائيات
                  </h1>
                  <p className="text-sm text-muted-foreground">
                     {currentUser?.displayName} - تحليل شامل لأدائك في رمضان
                  </p>
               </div>
               <div className="flex gap-2">
                  <Link
                     to="/"
                     className="text-sm font-medium text-primary hover:text-primary/80 px-4 py-2 rounded-lg bg-secondary transition-colors"
                  >
                     🏠 اليوم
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

            {rows.length === 0 ? (
               <div className="text-center py-20 bg-card rounded-2xl border border-border">
                  <span className="text-6xl mb-4 block">📝</span>
                  <p className="text-foreground text-lg font-bold mb-2">
                     لا توجد بيانات بعد
                  </p>
                  <p className="text-muted-foreground text-sm">
                     ابدأ رحلتك الروحانية اليوم وتتبع تقدمك!
                  </p>
               </div>
            ) : (
               <>
                  {/* Summary Cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                     <StatCard
                        label="أفضل يوم"
                        value={bestDay ? formatDate(bestDay) : "—"}
                        icon="⭐"
                     />
                     <StatCard
                        label="المعدل الأسبوعي"
                        value={`${weeklyAvg}`}
                        icon="📈"
                     />
                     <StatCard
                        label="إجمالي الصفحات"
                        value={`${totalPages}`}
                        icon="📖"
                     />
                     <StatCard
                        label="معدل النوم"
                        value={`${avgSleep} س`}
                        icon="😴"
                     />
                  </div>

                  {/* Main Charts Grid */}
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                     {/* Daily Score Breakdown */}
                     {chartData.length > 1 && (
                        <div className="bg-card rounded-2xl border border-border p-5 shadow-sm">
                           <h3 className="text-base font-bold text-foreground mb-4 flex items-center gap-2">
                              <span>📊</span> النقاط اليومية
                           </h3>
                           <ChartContainer
                              config={chartConfig}
                              className="h-[240px] w-full"
                           >
                              <AreaChart data={chartData}>
                                 <CartesianGrid
                                    strokeDasharray="3 3"
                                    opacity={0.2}
                                 />
                                 <XAxis
                                    dataKey="date"
                                    tick={{ fontSize: 10 }}
                                 />
                                 <YAxis tick={{ fontSize: 10 }} />
                                 <ChartTooltip
                                    content={<ChartTooltipContent />}
                                 />
                                 <Area
                                    type="monotone"
                                    dataKey="الأساسي"
                                    stackId="1"
                                    stroke="hsl(var(--accent))"
                                    fill="hsl(var(--accent))"
                                    fillOpacity={0.6}
                                 />
                                 <Area
                                    type="monotone"
                                    dataKey="المكافآت"
                                    stackId="1"
                                    stroke="hsl(var(--highlight))"
                                    fill="hsl(var(--highlight))"
                                    fillOpacity={0.6}
                                 />
                              </AreaChart>
                           </ChartContainer>
                        </div>
                     )}

                     {/* Completion Percentage Trend */}
                     {completionData.length > 1 && (
                        <div className="bg-card rounded-2xl border border-border p-5 shadow-sm">
                           <h3 className="text-base font-bold text-foreground mb-4 flex items-center gap-2">
                              <span>📈</span> نسبة الإنجاز اليومية
                           </h3>
                           <ChartContainer
                              config={completionConfig}
                              className="h-[240px] w-full"
                           >
                              <LineChart data={completionData}>
                                 <CartesianGrid
                                    strokeDasharray="3 3"
                                    opacity={0.2}
                                 />
                                 <XAxis
                                    dataKey="date"
                                    tick={{ fontSize: 10 }}
                                 />
                                 <YAxis
                                    domain={[0, 100]}
                                    tick={{ fontSize: 10 }}
                                 />
                                 <ChartTooltip
                                    content={<ChartTooltipContent />}
                                 />
                                 <Line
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

                  {/* Weekly Performance & Radar */}
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                     {/* Weekly Trends */}
                     {weeklyChartData.length > 0 && (
                        <div className="bg-card rounded-2xl border border-border p-5 shadow-sm">
                           <h3 className="text-base font-bold text-foreground mb-4 flex items-center gap-2">
                              <span>📅</span> الأداء الأسبوعي
                           </h3>
                           <ChartContainer
                              config={weeklyConfig}
                              className="h-[240px] w-full"
                           >
                              <BarChart data={weeklyChartData}>
                                 <CartesianGrid
                                    strokeDasharray="3 3"
                                    opacity={0.2}
                                 />
                                 <XAxis
                                    dataKey="label"
                                    tick={{ fontSize: 10 }}
                                 />
                                 <YAxis tick={{ fontSize: 10 }} />
                                 <ChartTooltip
                                    content={<ChartTooltipContent />}
                                 />
                                 <Bar
                                    dataKey="avg"
                                    fill="hsl(var(--accent))"
                                    radius={[8, 8, 0, 0]}
                                 />
                                 <Bar
                                    dataKey="completion"
                                    fill="hsl(var(--highlight))"
                                    radius={[8, 8, 0, 0]}
                                 />
                              </BarChart>
                           </ChartContainer>
                        </div>
                     )}

                     {/* Radar Chart - Performance Balance */}
                     {radarData.length > 0 && (
                        <div className="bg-card rounded-2xl border border-border p-5 shadow-sm">
                           <h3 className="text-base font-bold text-foreground mb-4 flex items-center gap-2">
                              <span>🎯</span> توازن الأداء
                           </h3>
                           <ChartContainer
                              config={radarConfig}
                              className="h-[240px] w-full"
                           >
                              <RadarChart data={radarData}>
                                 <PolarGrid />
                                 <PolarAngleAxis
                                    dataKey="category"
                                    tick={{ fontSize: 11 }}
                                 />
                                 <PolarRadiusAxis
                                    domain={[0, 100]}
                                    tick={{ fontSize: 10 }}
                                 />
                                 <Radar
                                    name="النسبة"
                                    dataKey="value"
                                    stroke="hsl(var(--accent))"
                                    fill="hsl(var(--accent))"
                                    fillOpacity={0.5}
                                    strokeWidth={2}
                                 />
                              </RadarChart>
                           </ChartContainer>
                        </div>
                     )}
                  </div>

                  {/* Table */}
                  <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
                     <div className="px-5 py-4 border-b border-border bg-gradient-to-l from-primary/5 to-transparent">
                        <h3 className="text-base font-bold text-foreground">
                           📋 السجل التفصيلي
                        </h3>
                     </div>
                     <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                           <thead>
                              <tr className="border-b border-border bg-muted/30">
                                 <th className="text-right p-4 text-xs text-muted-foreground font-bold">
                                    التاريخ
                                 </th>
                                 <th className="text-center p-4 text-xs text-muted-foreground font-bold">
                                    الإنجاز
                                 </th>
                                 <th className="text-center p-4 text-xs text-muted-foreground font-bold">
                                    النقاط
                                 </th>
                                 <th className="text-center p-4 text-xs text-muted-foreground font-bold">
                                    القرآن
                                 </th>
                                 <th className="text-center p-4 text-xs text-muted-foreground font-bold">
                                    النوم
                                 </th>
                              </tr>
                           </thead>
                           <tbody>
                              {rows.map((row) => (
                                 <tr
                                    key={row.date}
                                    className={`border-b border-border last:border-0 hover:bg-muted/20 transition-colors ${
                                       row.date === bestDay
                                          ? "bg-accent/10"
                                          : ""
                                    }`}
                                 >
                                    <td className="p-4 text-foreground font-medium">
                                       {formatDate(row.date)}
                                       {row.date === bestDay && (
                                          <span className="mr-2 text-xs text-accent font-bold">
                                             ⭐
                                          </span>
                                       )}
                                    </td>
                                    <td className="p-4 text-center">
                                       <span
                                          className={`font-bold ${
                                             row.completion === 100
                                                ? "text-accent"
                                                : row.completion >= 80
                                                  ? "text-primary"
                                                  : "text-muted-foreground"
                                          }`}
                                       >
                                          {row.completion}%
                                       </span>
                                    </td>
                                    <td className="p-4 text-center">
                                       <span className="font-bold text-foreground">
                                          {Math.round(row.total)}
                                       </span>
                                       {row.bonus > 0 && (
                                          <span className="text-xs text-highlight mr-1.5 font-bold">
                                             +{Math.round(row.bonus)}
                                          </span>
                                       )}
                                    </td>
                                    <td className="p-4 text-center text-muted-foreground font-medium">
                                       {row.pages} ص
                                    </td>
                                    <td className="p-4 text-center text-muted-foreground font-medium">
                                       {row.hours} س
                                    </td>
                                 </tr>
                              ))}
                           </tbody>
                        </table>
                     </div>
                  </div>
               </>
            )}

            <div className="h-8" />
         </div>
      </div>
   );
};

const StatCard = ({
   label,
   value,
   icon,
}: {
   label: string;
   value: string;
   icon?: string;
}) => (
   <div className="bg-card rounded-2xl border-2 border-border p-4 text-center shadow-sm hover:shadow-md transition-all hover:border-primary/30">
      {icon && <div className="text-2xl mb-2">{icon}</div>}
      <p className="text-xs text-muted-foreground font-bold mb-1.5 uppercase tracking-wide">
         {label}
      </p>
      <p className="text-xl font-black text-foreground">{value}</p>
   </div>
);

export default History;
