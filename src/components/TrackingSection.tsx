import type { ReactNode } from "react";

interface TrackingSectionProps {
   title: string;
   icon: ReactNode;
   detail?: string;
   className?: string;
   children: ReactNode;
}

export default function TrackingSection({ title, icon, detail, className, children }: TrackingSectionProps) {
   return (
      <section className={className ? `surface tracking-section ${className}` : "surface tracking-section"}>
         <header className="tracking-heading">
            <span className="section-icon" aria-hidden="true">{icon}</span>
            <h3>{title}</h3>
            {detail && <span className="section-detail">{detail}</span>}
         </header>
         <div className="tracking-rows">{children}</div>
      </section>
   );
}
