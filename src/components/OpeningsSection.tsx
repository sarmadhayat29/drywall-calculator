import { useId } from 'react';
import type { Opening } from '../types';
import { clamp } from '../calc';

interface OpeningsSectionProps {
  openings: Opening[];
  onChange: (openings: Opening[]) => void;
}

export function OpeningsSection({ openings, onChange }: OpeningsSectionProps) {
  const baseId = useId();

  function toggleChecked(id: string) {
    onChange(openings.map(o => o.id === id ? { ...o, checked: !o.checked } : o));
  }

  function updateSqft(id: string, raw: string) {
    const v = clamp(parseFloat(raw) || 0, 0, 9999, 0);
    onChange(openings.map(o => o.id === id ? { ...o, sqft: v } : o));
  }

  function addCustom() {
    const newId = `custom-${Date.now()}`;
    onChange([...openings, { id: newId, label: 'Opening', checked: true, sqft: 15, isCustom: true }]);
  }

  function removeOpening(id: string) {
    onChange(openings.filter(o => o.id !== id));
  }

  function updateLabel(id: string, label: string) {
    onChange(openings.map(o => o.id === id ? { ...o, label } : o));
  }

  return (
    <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-5">
      <h3 className="text-sm font-semibold text-slate-200 mb-1">Opening Deductions</h3>
      <p className="text-xs text-slate-500 mb-3">Only checked openings are deducted from wall area.</p>

      <div
        className={`space-y-2 custom-scroll ${openings.length > 5 ? 'overflow-y-auto max-h-72' : ''}`}
        aria-label="Openings list"
      >
        {openings.map((o, i) => {
          const cbId = `${baseId}-cb-${o.id}`;
          const numId = `${baseId}-num-${o.id}`;
          return (
            <div
              key={o.id}
              className="flex items-center gap-2"
              role="group"
              aria-label={`Opening ${i + 1}: ${o.label}`}
            >
              {/* Checkbox */}
              <input
                id={cbId}
                type="checkbox"
                checked={o.checked}
                onChange={() => toggleChecked(o.id)}
                className="w-4 h-4 rounded accent-blue-500 flex-shrink-0 cursor-pointer"
                aria-label={`Include ${o.label}`}
              />

              {/* Label (editable if custom) */}
              {o.isCustom ? (
                <input
                  type="text"
                  value={o.label}
                  onChange={e => updateLabel(o.id, e.target.value)}
                  maxLength={20}
                  className="flex-1 min-w-0 bg-slate-900 border border-slate-600 rounded-lg px-2 py-1.5 text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  aria-label="Opening label"
                />
              ) : (
                <label htmlFor={cbId} className="flex-1 min-w-0 text-sm text-slate-300 truncate cursor-pointer select-none">
                  {o.label}
                </label>
              )}

              {/* sq ft input */}
              <div className="flex items-stretch flex-shrink-0">
                <input
                  id={numId}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={9999}
                  step={0.5}
                  value={o.sqft}
                  disabled={!o.checked}
                  onChange={e => updateSqft(o.id, e.target.value)}
                  aria-label={`${o.label} area in square feet`}
                  className={`w-16 bg-slate-900 border border-slate-600 rounded-l-lg px-2 py-1.5 text-white text-xs text-right focus:outline-none focus:ring-2 focus:ring-blue-500 transition-opacity
                    ${!o.checked ? 'opacity-30 cursor-not-allowed' : ''}`}
                />
                <span className="bg-slate-700 border border-l-0 border-slate-600 rounded-r-lg px-1.5 flex items-center text-slate-400 text-xs select-none">
                  ft²
                </span>
              </div>

              {/* Remove custom openings */}
              {o.isCustom && (
                <button
                  onClick={() => removeOpening(o.id)}
                  aria-label={`Remove ${o.label}`}
                  className="flex-shrink-0 text-slate-500 hover:text-red-400 transition-colors text-lg leading-none focus-visible:ring-2 focus-visible:ring-red-500 rounded"
                >
                  ×
                </button>
              )}
            </div>
          );
        })}
      </div>

      <button
        onClick={addCustom}
        className="mt-3 w-full flex items-center justify-center gap-2 py-2 rounded-lg border border-dashed border-slate-600 text-slate-400 text-sm hover:border-blue-500 hover:text-blue-400 transition-colors focus-visible:ring-2 focus-visible:ring-blue-500"
        aria-label="Add custom opening"
      >
        <span className="text-lg leading-none">+</span> Add Custom Opening
      </button>
    </div>
  );
}
