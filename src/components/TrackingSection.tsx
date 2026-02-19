import { ReactNode } from "react";

interface TrackingSectionProps {
  title: string;
  icon: string;
  badge?: string;
  children: ReactNode;
}

const TrackingSection = ({ title, icon, badge, children }: TrackingSectionProps) => {
  const badgeColor = badge === "أساسي" ? "bg-accent/10 text-accent" 
    : badge === "مكافأة" ? "bg-highlight/10 text-highlight" 
    : "bg-muted text-muted-foreground";

  return (
    <div className="bg-card rounded-xl border border-border p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-primary flex items-center gap-2">
          <span>{icon}</span>
          {title}
        </h3>
        {badge && (
          <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${badgeColor}`}>
            {badge}
          </span>
        )}
      </div>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
};

export default TrackingSection;
