import {
   getRamadanDay,
   getRemainingDays,
   getRamadanProgress,
} from "../lib/ramadan";

interface ScoreDisplayProps {
   baseScore: number;
   bonusScore: number;
   totalScore: number;
   completionPct: number;
}

const ScoreDisplay = ({
   baseScore,
   bonusScore,
   totalScore,
   completionPct,
}: ScoreDisplayProps) => {
   const ramadanDay = getRamadanDay();
   const remaining = getRemainingDays();
   const ramadanProgress = getRamadanProgress();

   return (
      <div className="space-y-4">
         {/* Ramadan Day Counter */}
         <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl border border-primary/20 p-5">
            <div className="flex items-center justify-between mb-3">
               <span className="text-sm text-primary font-bold">
                  اليوم {ramadanDay} من رمضان 🌙
               </span>
               <span className="text-sm text-primary/80 font-medium">
                  متبقي {remaining} يوم
               </span>
            </div>
            <div className="w-full bg-secondary rounded-full h-3">
               <div
                  className="bg-primary h-3 rounded-full transition-all duration-300 shadow-sm"
                  style={{ width: `${ramadanProgress}%` }}
               />
            </div>
         </div>

         {/* Score Dashboard */}
         <div className="grid grid-cols-2 gap-3">
            <DashboardCard
               label="نسبة الإنجاز اليومية"
               value={`${completionPct}%`}
               sub="من الأساسيات"
               accent
               large
            />
            <DashboardCard
               label="النقاط الإضافية"
               value={`+${bonusScore}`}
               sub="مكافأة"
               highlight
               large
            />
            <DashboardCard
               label="النقاط الأساسية"
               value={`${Math.round(baseScore)}`}
               sub="من 100"
            />
            <DashboardCard
               label="مجموع النقاط"
               value={`${Math.round(totalScore)}`}
               sub="نقطة"
            />
         </div>

         {/* Completion Progress Bar */}
         <div className="bg-card rounded-2xl border border-border p-5">
            <div className="flex items-center justify-between mb-3">
               <span className="text-sm text-muted-foreground font-bold">
                  نسبة الإنجاز الأساسي
               </span>
               <span className="text-lg font-black text-accent">
                  {completionPct}%
               </span>
            </div>
            <div className="w-full bg-secondary rounded-full h-4">
               <div
                  className="bg-gradient-to-l from-accent to-accent/80 h-4 rounded-full transition-all duration-300 shadow-sm"
                  style={{ width: `${completionPct}%` }}
               />
            </div>
            <p className="text-xs text-muted-foreground mt-2 text-center">
               {completionPct === 100
                  ? "🎉 ممتاز! أكملت جميع الأساسيات اليوم"
                  : completionPct >= 80
                    ? "قريب جداً من الكمال، واصل!"
                    : completionPct >= 60
                      ? "جيد جداً، بإمكانك الوصول للـ100%"
                      : "لا زال هناك متسع من الوقت، بارك الله فيك"}
            </p>
         </div>
      </div>
   );
};

const DashboardCard = ({
   label,
   value,
   sub,
   accent,
   highlight,
   large,
}: {
   label: string;
   value: string;
   sub: string;
   accent?: boolean;
   highlight?: boolean;
   large?: boolean;
}) => (
   <div
      className={`bg-card rounded-2xl border-2 ${
         accent
            ? "border-accent/30 bg-accent/5"
            : highlight
              ? "border-highlight/30 bg-highlight/5"
              : "border-border"
      } p-4 text-center shadow-sm hover:shadow-md transition-all`}
   >
      <p className="text-[10px] text-muted-foreground font-bold mb-1.5 uppercase tracking-wide">
         {label}
      </p>
      <p
         className={`font-black ${large ? "text-3xl" : "text-2xl"} ${
            accent
               ? "text-accent"
               : highlight
                 ? "text-highlight"
                 : "text-foreground"
         }`}
      >
         {value}
      </p>
      <p className="text-xs text-muted-foreground mt-0.5 font-medium">{sub}</p>
   </div>
);

export default ScoreDisplay;
