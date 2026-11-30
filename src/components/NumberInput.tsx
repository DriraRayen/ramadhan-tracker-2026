import { useId } from "react";
import { Minus, Plus } from "lucide-react";

interface NumberInputProps {
   label: string;
   value: number;
   onChange: (value: number) => void;
   min?: number;
   max?: number;
   step?: number;
}

export default function NumberInput({ label, value, onChange, min = 0, max = 100, step = 1 }: NumberInputProps) {
   const id = useId();
   const changeValue = (next: number) => onChange(Math.min(max, Math.max(min, next)));

   return (
      <div className="number-row">
         <label htmlFor={id}>{label}</label>
         <div className="stepper" dir="ltr">
            <button type="button" disabled={value <= min} aria-label={"تقليل " + label} onClick={() => changeValue(value - step)}><Minus size={16} /></button>
            <input id={id} type="number" inputMode={step < 1 ? "decimal" : "numeric"} value={value}
               min={min} max={max} step="any"
               onChange={(event) => changeValue(event.target.valueAsNumber || 0)} />
            <button type="button" disabled={value >= max} aria-label={"زيادة " + label} onClick={() => changeValue(value + step)}><Plus size={16} /></button>
         </div>
      </div>
   );
}
