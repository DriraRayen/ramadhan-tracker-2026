import { ReactNode } from "react";

interface TrackingSectionProps {
   title: string;
   icon: string;
   badge?: string;
   badgeColor?: "essential" | "bonus";
   children: ReactNode;
}

const TrackingSection = ({
   title,
   icon,
   badge,
   badgeColor = "essential",
   children,
}: TrackingSectionProps) => {
   const badgeStyles =
      badgeColor === "essential"
         ? "bg-accent/15 text-accent border border-accent/30"
         : "bg-highlight/15 text-highlight border border-highlight/30";

   return (
      <div className="bg-card rounded-2xl border border-border p-5 shadow-sm hover:shadow-md transition-shadow">
         <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-foreground flex items-center gap-2">
               <span className="text-xl">{icon}</span>
               {title}
            </h3>
            {badge && (
               <span
                  className={`text-xs font-bold px-3 py-1 rounded-full ${badgeStyles}`}
               >
                  {badge}
               </span>
            )}
         </div>
         <div className="space-y-1">{children}</div>
      </div>
   );
};

export default TrackingSection;
