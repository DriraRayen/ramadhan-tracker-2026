interface NumberInputProps {
   label: string;
   value: number;
   onChange: (value: number) => void;
   min?: number;
   max?: number;
   step?: number;
}

const NumberInput = ({
   label,
   value,
   onChange,
   min = 0,
   max = 100,
   step = 1,
}: NumberInputProps) => {
   return (
      <div className="flex items-center justify-between py-2 px-2 rounded-lg hover:bg-muted/30 transition-colors">
         <span className="text-sm text-foreground font-medium">{label}</span>
         <input
            type="number"
            value={value}
            onChange={(e) => {
               const v = parseFloat(e.target.value) || 0;
               onChange(Math.min(max, Math.max(min, v)));
            }}
            min={min}
            max={max}
            step={step}
            className="w-24 h-9 text-center text-sm font-bold rounded-lg border-2 border-border bg-secondary text-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all"
         />
      </div>
   );
};

export default NumberInput;
