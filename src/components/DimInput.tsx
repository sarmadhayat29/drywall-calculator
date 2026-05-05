import React, { useId } from 'react';

/** Clamp a raw number input value to [min, max], returning fallback for invalid */
export function sanitizeNum(raw: number | string, min: number, max: number, fallback: number): number {
  const n = typeof raw === 'string' ? parseFloat(raw) : raw;
  if (!isFinite(n) || isNaN(n)) return fallback;
  return Math.min(Math.max(n, min), max);
}

interface DimInputProps {
  id: string;
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  error?: string;
  onChange: (v: number) => void;
}

export function DimInput({ id, label, value, min = 1, max = 10000, step = 0.5, unit = 'ft', error, onChange }: DimInputProps) {
  const baseId = useId();
  const inputId = `${baseId}-${id}`;
  const errId = `${baseId}-err`;

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = parseFloat(e.target.value);
    // Allow empty/partial entry — clamp only on blur
    if (e.target.value === '' || e.target.value === '-') {
      onChange(min);
      return;
    }
    const clamped = sanitizeNum(raw, min, max, min);
    onChange(clamped);
  }

  function handleBlur(e: React.FocusEvent<HTMLInputElement>) {
    const raw = parseFloat(e.target.value);
    onChange(sanitizeNum(raw, min, max, min));
  }

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={inputId} className="text-sm font-medium text-slate-300">
        {label}
      </label>
      <div className="flex items-stretch">
        <input
          id={inputId}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-describedby={error ? errId : undefined}
          aria-invalid={!!error}
          className={`flex-1 bg-slate-900 border rounded-l-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors
            ${error ? 'border-red-500 focus:ring-red-500' : 'border-slate-600 hover:border-slate-500'}`}
        />
        <span className="bg-slate-700 border border-l-0 border-slate-600 rounded-r-lg px-3 flex items-center text-slate-400 text-sm font-medium select-none">
          {unit}
        </span>
      </div>
      {error && (
        <p id={errId} role="alert" className="text-red-400 text-xs mt-0.5">{error}</p>
      )}
    </div>
  );
}
