import { getRamadanDay, getRemainingDays, getRamadanProgress } from "../lib/ramadan";

interface ScoreDisplayProps {
  baseScore: number;
  bonusScore: number;
  totalScore: number;
  completionPct: number;
}

const ScoreDisplay = ({ baseScore, bonusScore, totalScore, completionPct }: ScoreDisplayProps) => {
  const ramadanDay = getRamadanDay();
  const remaining = getRemainingDays();
  const ramadanProgress = getRamadanProgress();

  return (
    <div className="space-y-4">
      {/* Ramadan Day Counter */}
      <div className="bg-card rounded-xl border border-border p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-muted-foreground font-medium">اليوم {ramadanDay} من رمضان</span>
          <span className="text-xs text-muted-foreground">متبقي {remaining} يوم</span>
        </div>
        <div className="w-full bg-secondary rounded-full h-2">
          <div
            className="bg-primary h-2 rounded-full transition-all duration-300"
            style={{ width: `${ramadanProgress}%` }}
          />
        </div>
      </div>

      {/* Score Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <DashboardCard label="النتيجة الكلية" value={`${totalScore}`} sub="نقطة" accent />
        <DashboardCard label="الإنجاز" value={`${completionPct}%`} sub="من الأساسي" />
        <DashboardCard label="النقاط الأساسية" value={`${baseScore}`} sub="/ 100" />
        <DashboardCard label="نقاط إضافية" value={`+${bonusScore}`} sub="مكافأة" highlight />
      </div>

      {/* Completion Progress */}
      <div className="bg-card rounded-xl border border-border p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-muted-foreground font-medium">نسبة الإنجاز الأساسي</span>
          <span className="text-sm font-bold text-accent">{completionPct}%</span>
        </div>
        <div className="w-full bg-secondary rounded-full h-3">
          <div
            className="bg-accent h-3 rounded-full transition-all duration-300"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </div>
    </div>
  );
};

const DashboardCard = ({ label, value, sub, accent, highlight }: {
  label: string; value: string; sub: string; accent?: boolean; highlight?: boolean;
}) => (
  <div className="bg-card rounded-xl border border-border p-4 text-center">
    <p className="text-[10px] text-muted-foreground font-medium mb-1">{label}</p>
    <p className={`text-2xl font-bold ${accent ? "text-accent" : highlight ? "text-highlight" : "text-foreground"}`}>
      {value}
    </p>
    <p className="text-[10px] text-muted-foreground">{sub}</p>
  </div>
);

export default ScoreDisplay;
