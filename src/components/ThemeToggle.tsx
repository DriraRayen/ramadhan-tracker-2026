import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export default function ThemeToggle({ showLabel = false }: { showLabel?: boolean }) {
   const { resolvedTheme, setTheme } = useTheme();
   const isDark = resolvedTheme === "dark";
   const Icon = isDark ? Sun : Moon;

   return (
      <button type="button" className={showLabel ? "theme-toggle theme-toggle-labeled" : "icon-button theme-toggle"}
         aria-label="الوضع الداكن" aria-pressed={isDark}
         title={isDark ? "التبديل إلى الوضع الفاتح" : "التبديل إلى الوضع الداكن"}
         onClick={() => setTheme(isDark ? "light" : "dark")}>
         <Icon size={19} aria-hidden="true" />
         {showLabel && <span>الوضع الداكن</span>}
      </button>
   );
}
