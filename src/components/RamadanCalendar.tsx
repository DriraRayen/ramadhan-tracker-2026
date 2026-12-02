import { CalendarDays } from "lucide-react";
import { Link } from "react-router-dom";
import { RAMADAN_DAYS, RAMADAN_START } from "../lib/ramadan";
import { fastingLabels, type DayData } from "../lib/scoring";
import { getTodayKey } from "../lib/storage";

const dateFormatter = new Intl.DateTimeFormat("ar-TN-u-ca-gregory", {
   weekday: "long", day: "numeric", month: "long", timeZone: "UTC",
});
const arabicNumber = new Intl.NumberFormat("ar-TN-u-nu-arab");
const dates = Array.from({ length: RAMADAN_DAYS }, (_, index) => {
   const date = new Date(RAMADAN_START);
   date.setUTCDate(date.getUTCDate() + index);
   return { key: date.toISOString().slice(0, 10), number: arabicNumber.format(index + 1), label: dateFormatter.format(date) };
});

export default function RamadanCalendar({ days, loading }: { days: Record<string, DayData>; loading: boolean }) {
   const today = getTodayKey();

   return (
      <section className="surface ramadan-calendar" aria-labelledby="ramadan-calendar-heading" aria-busy={loading}>
         <header>
            <CalendarDays size={21} aria-hidden="true" />
            <h2 id="ramadan-calendar-heading">تقويم رمضان</h2>
            <span>١٤٤٧ هـ</span>
         </header>
         <ol className="ramadan-days">
            {dates.map(({ key, number, label }) => {
               const fasting = days[key]?.fasting;
               return (
                  <li key={key}>
                     <Link to={`/?date=${key}`} aria-current={key === today ? "date" : undefined}
                        aria-label={`${number} رمضان، ${label}، ${fasting ? fastingLabels[fasting] : "الصيام غير مسجّل"}`}
                        data-fasting={fasting ?? "unlogged"}>
                        {number}<span className="fasting-mark" aria-hidden="true" />
                     </Link>
                  </li>
               );
            })}
         </ol>
         <ul className="calendar-legend" aria-label="حالة الصيام">
            <li data-fasting="fasted"><span className="fasting-mark" aria-hidden="true" />{fastingLabels.fasted}</li>
            <li data-fasting="not-fasted"><span className="fasting-mark" aria-hidden="true" />{fastingLabels["not-fasted"]}</li>
            <li><span className="fasting-mark" aria-hidden="true" />الصيام غير مسجّل</li>
         </ul>
      </section>
   );
}
