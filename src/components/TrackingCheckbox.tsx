interface TrackingCheckboxProps {
   label: string;
   checked: boolean;
   onChange: (checked: boolean) => void;
}

const TrackingCheckbox = ({
   label,
   checked,
   onChange,
}: TrackingCheckboxProps) => {
   return (
      <label className="flex items-center gap-3 py-2 cursor-pointer select-none group rounded-lg px-2 hover:bg-muted/30 transition-colors">
         <div
            className={`w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${
               checked
                  ? "bg-accent border-accent shadow-sm scale-110"
                  : "border-muted-foreground/40 bg-card group-hover:border-accent/50"
            }`}
            onClick={() => onChange(!checked)}
         >
            {checked && (
               <svg width="14" height="14" viewBox="0 0 12 12" fill="none">
                  <path
                     d="M2 6L5 9L10 3"
                     stroke="white"
                     strokeWidth="2.5"
                     strokeLinecap="round"
                     strokeLinejoin="round"
                  />
               </svg>
            )}
         </div>
         <span
            className={`text-sm font-medium transition-all ${
               checked
                  ? "text-muted-foreground/70 line-through"
                  : "text-foreground group-hover:text-accent"
            }`}
         >
            {label}
         </span>
      </label>
   );
};

export default TrackingCheckbox;
