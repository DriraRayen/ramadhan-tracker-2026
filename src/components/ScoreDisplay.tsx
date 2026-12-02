import { TrendingUp } from "lucide-react";
import type { ScoreResult } from "../lib/scoring";

export default function ScoreDisplay({ baseScore, bonusScore, totalScore, completionPct }: ScoreResult) {
   const circumference = 2 * Math.PI * 41;

   return (
      <section className="surface score-card" id="daily-score">
         <header className="tracking-heading">
            <span className="section-icon" aria-hidden="true"><TrendingUp size={19} /></span>
            <h2>إنجاز اليوم</h2>
         </header>
         <div className="score-ring">
            <svg viewBox="0 0 100 100" aria-hidden="true">
               <circle cx="50" cy="50" r="41" fill="none" stroke="var(--green-soft)" strokeWidth="7" />
               <circle visibility={completionPct ? "visible" : "hidden"} cx="50" cy="50" r="41" fill="none" stroke="var(--green)" strokeWidth="7"
                  strokeLinecap="round" strokeDasharray={circumference}
                  strokeDashoffset={circumference * (1 - completionPct / 100)}
                  transform="rotate(-90 50 50)" />
            </svg>
            <div><strong dir="ltr">{completionPct}%</strong><span>من الأساسيات</span></div>
         </div>
         <dl className="score-breakdown">
            <div><dt>الأساسية</dt><dd>{Math.round(baseScore)}</dd></div>
            <div><dt>الإضافية</dt><dd dir="ltr">+{Math.round(bonusScore)}</dd></div>
            <div><dt>المجموع</dt><dd>{Math.round(totalScore)}</dd></div>
         </dl>
      </section>
   );
}
