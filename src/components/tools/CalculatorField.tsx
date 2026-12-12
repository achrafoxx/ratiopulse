interface CalculatorFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  prefix?: string;
  suffix?: string;
  step?: string;
  min?: string;
  hint?: string;
  disabled?: boolean;
}

export default function CalculatorField({
  id,
  label,
  value,
  onChange,
  prefix,
  suffix,
  step = '0.01',
  min = '0',
  hint,
  disabled = false,
}: CalculatorFieldProps) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block text-xs font-semibold leading-snug text-slate-700">
        {label}
      </label>
      <div className="relative mt-1.5 flex items-center">
        {prefix && (
          <span className="pointer-events-none absolute left-3 text-sm font-medium text-slate-500">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          step={step}
          min={min}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          className={`min-h-[42px] w-full min-w-0 rounded-lg border border-slate-300 bg-white py-2 text-sm font-medium tabular-nums text-slate-900 transition-all focus:border-sky-600 focus:ring-3 focus:ring-sky-600/15 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 ${
            prefix ? 'pl-7' : 'pl-3'
          } ${suffix ? 'pr-9' : 'pr-3'}`}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-3 text-xs font-semibold text-slate-500">
            {suffix}
          </span>
        )}
      </div>
      {hint && <p className="mt-1 text-[11px] leading-snug text-slate-500">{hint}</p>}
    </div>
  );
}
