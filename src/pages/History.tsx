import { useMemo } from "react";
import { Link } from "react-router-dom";
import { loadAllDays } from "../lib/storage";
import { calculateScore, DayData } from "../lib/scoring";

const History = () => {
  const { rows, bestDay, weeklyAvg } = useMemo(() => {
    const allDays = loadAllDays();

    // Get last 30 days
    const today = new Date();
    const rows: { date: string; score: number; hours: number; pages: number }[] = [];

    for (let i = 0; i < 30; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const dayData: DayData | undefined = allDays[key];

      if (dayData) {
        rows.push({
          date: key,
          score: calculateScore(dayData),
          hours: dayData.discipline.hoursSleep,
          pages: dayData.quran.pages,
        });
      }
    }

    const bestDay = rows.length > 0 ? rows.reduce((a, b) => (b.score > a.score ? b : a)).date : null;

    // Weekly average (last 7 entries)
    const lastWeek = rows.slice(0, 7);
    const weeklyAvg = lastWeek.length > 0
      ? Math.round(lastWeek.reduce((sum, r) => sum + r.score, 0) / lastWeek.length * 10) / 10
      : 0;

    return { rows, bestDay, weeklyAvg };
  }, []);

  const formatDate = (key: string) => {
    const d = new Date(key + "T00:00:00");
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", weekday: "short" });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-lg mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-foreground">History</h1>
            <p className="text-xs text-muted-foreground">Last 30 days</p>
          </div>
          <Link
            to="/"
            className="text-sm font-medium text-primary hover:text-primary/80 px-3 py-1.5 rounded-lg bg-secondary"
          >
            Today
          </Link>
        </div>

        {/* Weekly Average */}
        <div className="bg-card rounded-xl border border-border p-4 mb-5">
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Weekly Average</p>
          <p className="text-2xl font-bold text-foreground">{weeklyAvg} <span className="text-sm font-normal text-muted-foreground">points</span></p>
        </div>

        {rows.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-sm">No data yet. Start tracking today!</p>
          </div>
        ) : (
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-3 text-xs text-muted-foreground font-medium">Date</th>
                  <th className="text-center p-3 text-xs text-muted-foreground font-medium">Score</th>
                  <th className="text-center p-3 text-xs text-muted-foreground font-medium">Sleep</th>
                  <th className="text-center p-3 text-xs text-muted-foreground font-medium">Quran</th>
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
                        <span className="ml-1.5 text-xs text-accent font-medium">⭐ Best</span>
                      )}
                    </td>
                    <td className="p-3 text-center font-medium text-foreground">{row.score}</td>
                    <td className="p-3 text-center text-muted-foreground">{row.hours}h</td>
                    <td className="p-3 text-center text-muted-foreground">{row.pages}p</td>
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

export default History;
