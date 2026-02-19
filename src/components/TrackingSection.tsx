import { ReactNode } from "react";

interface TrackingSectionProps {
  title: string;
  icon: string;
  children: ReactNode;
}

const TrackingSection = ({ title, icon, children }: TrackingSectionProps) => {
  return (
    <div className="bg-card rounded-xl border border-border p-5">
      <h3 className="text-sm font-semibold text-primary mb-3 flex items-center gap-2">
        <span>{icon}</span>
        {title}
      </h3>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
};

export default TrackingSection;
