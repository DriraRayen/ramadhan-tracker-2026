import { useMemo } from "react";
import { Link } from "react-router-dom";
import { loadAllDays } from "../lib/storage";
import { calculateScoreDetailed, DayData } from "../lib/scoring";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "../components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, LineChart, Line, ResponsiveContainer } from "recharts";

const History = () => {
  const { rows, bestDay, weeklyAvg, totalPages, avgSleep, chartData, weeklyChartData } = useMemo(() => {
    const allDays = loadAllDays();
    const today = new Date();
    const rows: { date: string; total: number; base: number; bonus: number; hours: number; pages: number }[] = [];

    for (let i = 0; i < 30; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const dayData: DayData | undefined = allDays[key];

      if (dayData) {
        const s = calculateScoreDetailed(dayData);
        rows.push({
          date: key,
          total: s.totalScore,
          base: s.baseScore,
          bonus: s.bonusScore,
          hours: dayData.discipline.hoursSleep,
          pages: dayData.quran.pages,
        });
      }
    }

    const bestDay = rows.length > 0 ? rows.reduce((a, b) => (b.total > a.total ? b : a)).date : null;

    const lastWeek = rows.slice(0, 7);
    const weeklyAvg = lastWeek.length > 0
      ? Math.round(lastWeek.reduce((sum, r) => sum + r.total, 0) / lastWeek.length * 10) / 10
      : 0;

    const totalPages = rows.reduce((sum, r) => sum + r.pages, 0);
    const avgSleep = rows.length > 0
      ? Math.round(rows.reduce((sum, r) => sum + r.hours, 0) / rows.length * 10) / 10
      : 0;

    // Chart data (reversed for chronological order)
    const chartData = [...rows].reverse().map((r) => ({
      date: r.date.slice(5), // MM-DD
      النتيجة: r.total,
      الأساسي: r.base,
    }));

    // Weekly averages
    const weeks: { label: string; avg: number; pages: number; sleep: number }[] = [];
    for (let i = 0; i < rows.length; i += 7) {
      const chunk = rows.slice(i, i + 7);
      if (chunk.length > 0) {
        weeks.push({
          label: `أسبوع ${weeks.length + 1}`,
          avg: Math.round(chunk.reduce((s, r) => s + r.total, 0) / chunk.length),
          pages: chunk.reduce((s, r) => s + r.pages, 0),
          sleep: Math.round(chunk.reduce((s, r) => s + r.hours, 0) / chunk.length * 10) / 10,
        });
      }
    }

    return { rows, bestDay, weeklyAvg, totalPages, avgSleep, chartData, weeklyChartData: weeks.reverse() };
  }, []);

  const formatDate = (key: string) => {
    const d = new Date(key + "T00:00:00");
    return d.toLocaleDateString("ar-SA", { month: "short", day: "numeric", weekday: "short" });
  };

  const chartConfig = {
    النتيجة: { label: "النتيجة", color: "hsl(var(--accent))" },
    الأساسي: { label: "الأساسي", color: "hsl(var(--primary))" },
  };

  const weeklyConfig = {
    avg: { label: "المعدل", color: "hsl(var(--accent))" },
    pages: { label: "صفحات", color: "hsl(var(--primary))" },
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-foreground">السجل والإحصائيات</h1>
            <p className="text-xs text-muted-foreground">آخر ٣٠ يوم</p>
          </div>
          <Link
            to="/"
            className="text-sm font-medium text-primary hover:text-primary/80 px-3 py-1.5 rounded-lg bg-secondary"
          >
            اليوم
          </Link>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <StatCard label="المعدل الأسبوعي" value={`${weeklyAvg}`} />
          <StatCard label="إجمالي الصفحات" value={`${totalPages}`} />
          <StatCard label="معدل النوم" value={`${avgSleep} س`} />
          <StatCard label="أفضل يوم" value={bestDay ? formatDate(bestDay) : "—"} small />
        </div>

        {/* Daily Score Chart */}
        {chartData.length > 1 && (
          <div className="bg-card rounded-xl border border-border p-4 mb-4">
            <h3 className="text-sm font-semibold text-foreground mb-3">النتيجة اليومية</h3>
            <ChartContainer config={chartConfig} className="h-[200px] w-full">
              <BarChart data={chartData}>
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="النتيجة" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </div>
        )}

        {/* Weekly Chart */}
        {weeklyChartData.length > 1 && (
          <div className="bg-card rounded-xl border border-border p-4 mb-4">
            <h3 className="text-sm font-semibold text-foreground mb-3">المعدل الأسبوعي</h3>
            <ChartContainer config={weeklyConfig} className="h-[180px] w-full">
              <LineChart data={weeklyChartData}>
                <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line type="monotone" dataKey="avg" stroke="hsl(var(--accent))" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ChartContainer>
          </div>
        )}

        {/* Table */}
        {rows.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-sm">لا توجد بيانات بعد. ابدأ التتبع اليوم!</p>
          </div>
        ) : (
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-right p-3 text-xs text-muted-foreground font-medium">التاريخ</th>
                  <th className="text-center p-3 text-xs text-muted-foreground font-medium">النتيجة</th>
                  <th className="text-center p-3 text-xs text-muted-foreground font-medium">النوم</th>
                  <th className="text-center p-3 text-xs text-muted-foreground font-medium">القرآن</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={row.date}
                    className={`border-b border-border last:border-0 ${
                      row.date === bestDay ? "bg-accent/10" : ""
                    }`}
                  >
                    <td className="p-3 text-foreground">
                      {formatDate(row.date)}
                      {row.date === bestDay && (
                        <span className="mr-1.5 text-xs text-accent font-medium">⭐ الأفضل</span>
                      )}
                    </td>
                    <td className="p-3 text-center font-medium text-foreground">
                      {row.total}
                      {row.bonus > 0 && <span className="text-xs text-highlight mr-1">+{row.bonus}</span>}
                    </td>
                    <td className="p-3 text-center text-muted-foreground">{row.hours} س</td>
                    <td className="p-3 text-center text-muted-foreground">{row.pages} ص</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="h-8" />
      </div>
    </div>
  );
};

const StatCard = ({ label, value, small }: { label: string; value: string; small?: boolean }) => (
  <div className="bg-card rounded-xl border border-border p-3 text-center">
    <p className="text-[10px] text-muted-foreground font-medium mb-1">{label}</p>
    <p className={`font-bold text-foreground ${small ? "text-sm" : "text-xl"}`}>{value}</p>
  </div>
);

export default History;
