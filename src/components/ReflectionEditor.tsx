import { useEffect, useRef, useState } from "react";
import { BookOpenText } from "lucide-react";
import { useLocation } from "react-router-dom";
import { loadReflections, saveReflection } from "../lib/reflections";
import TrackingSection from "./TrackingSection";

const MAX_LENGTH = 600;

export default function ReflectionEditor({ dateKey }: { dateKey: string }) {
   const { hash } = useLocation();
   const section = useRef<HTMLDivElement>(null);
   const [note, setNote] = useState(() => loadReflections()[dateKey] ?? "");
   const [saveFailed, setSaveFailed] = useState(false);

   useEffect(() => {
      if (hash !== "#daily-reflection") return;
      const frame = requestAnimationFrame(() => section.current?.scrollIntoView({ block: "start" }));
      return () => cancelAnimationFrame(frame);
   }, [hash]);

   return (
      <div ref={section} id="daily-reflection" className="reflection-anchor">
         <TrackingSection title="تأمّل اليوم" icon={<BookOpenText size={19} />}>
            <div className="reflection-field">
               <label htmlFor="reflection-note">ما الذي تودّ أن تتذكّره من هذا اليوم؟</label>
               <textarea id="reflection-note" rows={3} maxLength={MAX_LENGTH} value={note}
                  placeholder="اكتب تأمّلك أو دعاءً تودّ تذكّره…" aria-describedby="reflection-status"
                  onChange={(event) => {
                     const next = event.target.value;
                     setNote(next);
                     setSaveFailed(!saveReflection(dateKey, next));
                  }} />
               <div className="reflection-meta">
                  <span id="reflection-status" role="status" className={saveFailed ? "text-destructive" : ""}>
                     {saveFailed ? "تعذّر حفظ الملاحظة في هذا المتصفح." : "تُحفظ ملاحظاتك في هذا المتصفح."}
                  </span>
                  <span dir="ltr">{note.length}/{MAX_LENGTH}</span>
               </div>
            </div>
         </TrackingSection>
      </div>
   );
}
