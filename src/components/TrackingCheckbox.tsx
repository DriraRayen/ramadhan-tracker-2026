interface TrackingCheckboxProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

const TrackingCheckbox = ({ label, checked, onChange }: TrackingCheckboxProps) => {
  return (
    <label className="flex items-center gap-3 py-1.5 cursor-pointer select-none group">
      <div
        className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
          checked
            ? "bg-accent border-accent"
            : "border-muted-foreground/40 bg-card"
        }`}
        onClick={() => onChange(!checked)}
      >
        {checked && (
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
      <span className={`text-sm ${checked ? "text-muted-foreground line-through" : "text-foreground"}`}>
        {label}
      </span>
    </label>
  );
};

export default TrackingCheckbox;
