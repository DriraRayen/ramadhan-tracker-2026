import { Check } from "lucide-react";

interface TrackingCheckboxProps {
   label: string;
   checked: boolean;
   onChange: (checked: boolean) => void;
}

export default function TrackingCheckbox({ label, checked, onChange }: TrackingCheckboxProps) {
   return (
      <label className="tracking-check">
         <span>{label}</span>
         <input className="sr-only" type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
         <span className="check-box" aria-hidden="true">{checked && <Check size={15} strokeWidth={2.5} />}</span>
      </label>
   );
}
