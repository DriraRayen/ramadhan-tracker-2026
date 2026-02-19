import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { isAdmin, getAllUsers, getCurrentUser, User } from "../lib/auth";
import { loadAllDaysForUserAsync } from "../lib/storage";
import { calculateScoreDetailed, DayData } from "../lib/scoring";
import { USE_SUPABASE } from "../lib/supabase";

interface UserStats {
   username: string;
   displayName: string;
   totalDays: number;
   avgCompletion: number;
   totalScore: number;
   bestDay: string | null;
   bestDayScore: number;
}

const Admin = () => {
   const navigate = useNavigate();
   const [stats, setStats] = useState<UserStats[]>([]);
   const [loading, setLoading] = useState(true);

   useEffect(() => {
      if (!isAdmin()) {
         navigate("/");
         return;
      }

      calculateAllStats();
   }, [navigate]);

   const calculateAllStats = async () => {
      setLoading(true);
      const users = await getAllUsers();
      const allStats: UserStats[] = [];

      for (const user of users) {
         const allDays = await loadAllDaysForUserAsync(
            USE_SUPABASE ? user.id || user.username : user.username,
         );
         const days = Object.entries(allDays);

         if (days.length === 0) {
            allStats.push({
               username: user.username,
               displayName: user.displayName,
               totalDays: 0,
               avgCompletion: 0,
               totalScore: 0,
               bestDay: null,
               bestDayScore: 0,
            });
            continue;
         }

         let totalCompletion = 0;
         let totalScore = 0;
         let bestDay: { date: string; score: number } = { date: "", score: 0 };

         days.forEach(([date, data]: [string, DayData]) => {
            const result = calculateScoreDetailed(data);
            totalCompletion += result.completionPct;
            totalScore += result.totalScore;

            if (result.totalScore > bestDay.score) {
               bestDay = { date, score: result.totalScore };
            }
         });

         allStats.push({
            username: user.username,
            displayName: user.displayName,
            totalDays: days.length,
            avgCompletion: Math.round(totalCompletion / days.length),
            totalScore: Math.round(totalScore),
            bestDay: bestDay.date,
            bestDayScore: Math.round(bestDay.score),
         });
      }

      // Sort by totalScore descending
      allStats.sort((a, b) => b.totalScore - a.totalScore);
      setStats(allStats);
      setLoading(false);
   };

   const formatDate = (dateKey: string | null) => {
      if (!dateKey) return "—";
      const d = new Date(dateKey + "T00:00:00");
      return d.toLocaleDateString("ar-SA", { month: "short", day: "numeric" });
   };

   const currentUser = getCurrentUser();

   return (
      <div className="min-h-screen bg-background">
         <div className="max-w-6xl mx-auto px-4 py-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
               <div>
                  <h1 className="text-2xl font-bold text-foreground">
                     👑 لوحة الإدارة
                  </h1>
                  <p className="text-sm text-muted-foreground">
                     مرحباً، {currentUser?.displayName}
                  </p>
               </div>
               <button
                  onClick={() => navigate("/")}
                  className="text-sm font-medium text-primary hover:text-primary/80 px-4 py-2 rounded-lg bg-secondary transition-colors"
               >
                  🏠 الصفحة الرئيسية
               </button>
            </div>

            {/* Stats Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
               <StatCard
                  label="إجمالي المستخدمين"
                  value={stats.length.toString()}
                  icon="👥"
               />
               <StatCard
                  label="إجمالي الأيام"
                  value={stats
                     .reduce((sum, s) => sum + s.totalDays, 0)
                     .toString()}
                  icon="📅"
               />
               <StatCard
                  label="متوسط الإنجاز"
                  value={`${Math.round(stats.reduce((sum, s) => sum + s.avgCompletion, 0) / (stats.length || 1))}%`}
                  icon="📊"
               />
               <StatCard
                  label="أعلى نقاط"
                  value={stats[0]?.totalScore.toString() || "0"}
                  icon="⭐"
               />
            </div>

            {/* Users Leaderboard */}
            <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
               <div className="px-6 py-4 border-b  border-border bg-gradient-to-l from-primary/5 to-transparent">
                  <h3 className="text-lg font-bold text-foreground">
                     🏆 لوحة المتصدرين - التحدي
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">
                     صاحب أعلى نقاط في نهاية رمضان يحصل على الكأس 🏆
                  </p>
               </div>

               {stats.length === 0 && !loading ? (
                  <div className="p-12 text-center">
                     <p className="text-muted-foreground">لا توجد بيانات بعد</p>
                  </div>
               ) : loading ? (
                  <div className="p-12 text-center">
                     <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
                     <p className="text-muted-foreground mt-4">
                        جاري تحميل البيانات...
                     </p>
                  </div>
               ) : (
                  <div className="overflow-x-auto">
                     <table className="w-full">
                        <thead>
                           <tr className="border-b border-border bg-muted/30">
                              <th className="text-right p-4 text-sm font-bold text-muted-foreground">
                                 #
                              </th>
                              <th className="text-right p-4 text-sm font-bold text-muted-foreground">
                                 المستخدم
                              </th>
                              <th className="text-center p-4 text-sm font-bold text-muted-foreground">
                                 الأيام
                              </th>
                              <th className="text-center p-4 text-sm font-bold text-muted-foreground">
                                 متوسط الإنجاز
                              </th>
                              <th className="text-center p-4 text-sm font-bold text-muted-foreground">
                                 إجمالي النقاط
                              </th>
                              <th className="text-center p-4 text-sm font-bold text-muted-foreground">
                                 أفضل يوم
                              </th>
                           </tr>
                        </thead>
                        <tbody>
                           {stats.map((stat, index) => (
                              <tr
                                 key={stat.username}
                                 className={`border-b border-border last:border-0 hover:bg-muted/20 transition-colors ${
                                    index === 0
                                       ? "bg-gradient-to-l from-amber-500/10 via-yellow-400/5 to-transparent"
                                       : ""
                                 }`}
                              >
                                 <td className="p-4">
                                    <span
                                       className={`font-bold ${
                                          index === 0
                                             ? "text-xl text-accent"
                                             : index === 1
                                               ? "text-lg text-primary"
                                               : index === 2
                                                 ? "text-lg text-highlight"
                                                 : "text-muted-foreground"
                                       }`}
                                    >
                                       {index === 0
                                          ? "🥇"
                                          : index === 1
                                            ? "🥈"
                                            : index === 2
                                              ? "🥉"
                                              : `${index + 1}`}
                                    </span>
                                 </td>
                                 <td className="p-4">
                                    <div className="flex items-center gap-2">
                                       <div>
                                          <p className="font-bold text-foreground flex items-center gap-2">
                                             {stat.displayName}
                                             {index === 0 && (
                                                <span
                                                   className="text-2xl animate-bounce"
                                                   title="المتصدر الحالي!"
                                                >
                                                   🏆
                                                </span>
                                             )}
                                          </p>
                                          <p className="text-xs text-muted-foreground">
                                             @{stat.username}
                                          </p>
                                       </div>
                                    </div>
                                 </td>
                                 <td className="p-4 text-center font-medium text-foreground">
                                    {stat.totalDays}
                                 </td>
                                 <td className="p-4 text-center">
                                    <span
                                       className={`font-bold ${
                                          stat.avgCompletion === 100
                                             ? "text-accent"
                                             : stat.avgCompletion >= 80
                                               ? "text-primary"
                                               : "text-muted-foreground"
                                       }`}
                                    >
                                       {stat.avgCompletion}%
                                    </span>
                                 </td>
                                 <td className="p-4 text-center font-black text-lg text-foreground">
                                    {stat.totalScore}
                                 </td>
                                 <td className="p-4 text-center">
                                    <div className="text-sm">
                                       <p className="font-medium text-foreground">
                                          {formatDate(stat.bestDay)}
                                       </p>
                                       <p className="text-xs text-highlight font-bold">
                                          {stat.bestDayScore} نقطة
                                       </p>
                                    </div>
                                 </td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                  </div>
               )}
            </div>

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
   icon: string;
}) => (
   <div className="bg-card rounded-2xl border-2 border-border p-4 text-center shadow-sm hover:shadow-md transition-all">
      <div className="text-3xl mb-2">{icon}</div>
      <p className="text-xs text-muted-foreground font-bold mb-1.5 uppercase tracking-wide">
         {label}
      </p>
      <p className="text-2xl font-black text-foreground">{value}</p>
   </div>
);

export default Admin;
