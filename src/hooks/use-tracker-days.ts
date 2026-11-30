import { useEffect, useState } from "react";
import { loadAllDays, saveDay, syncAllDays } from "../lib/storage";
import type { DayData } from "../lib/scoring";
import { USE_SUPABASE } from "../lib/supabase";

export function useTrackerDays() {
   const [days, setDays] = useState(loadAllDays);
   const [loading, setLoading] = useState(USE_SUPABASE);

   useEffect(() => {
      if (!USE_SUPABASE) return;
      let active = true;
      syncAllDays().then((synced) => {
         if (active) setDays(synced);
      }).catch(console.error).finally(() => {
         if (active) setLoading(false);
      });
      return () => { active = false; };
   }, []);

   const updateDay = (key: string, day: DayData) => {
      saveDay(key, day);
      setDays((current) => ({ ...current, [key]: day }));
   };

   return { days, loading, updateDay };
}
