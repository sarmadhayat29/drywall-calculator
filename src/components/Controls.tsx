import React, { useId } from 'react';
import type { SheetSize, Complexity } from '../types';
import { SHEET_OPTIONS, COMPLEXITY_OPTIONS } from '../calc';
import { Tooltip } from './Tooltip';

// ─── Sheet Size Selector ───────────────────────────────────────────────────────
interface SheetSizeSelectorProps {
  value: SheetSize;
  onChange: (v: SheetSize) => void;
}
export function SheetSizeSelector({ value, onChange }: SheetSizeSelectorProps) {
  const baseId = useId();
  return (
    <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-5">
      <h3 className="text-sm font-semibold text-slate-200 mb-3">Sheet Size</h3>
      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Sheet size selection">
        {SHEET_OPTIONS.map(opt => (
          <Tooltip key={opt.size} text={`Weight: ${opt.weight} — Best for: ${opt.best}`}>
            <button
              role="radio"
              aria-checked={value === opt.size}
              id={`${baseId}-sheet-${opt.size}`}
              onClick={() => onChange(opt.size)}
              className={`w-full text-left rounded-lg border px-3 py-2.5 transition-all focus-visible:ring-2 focus-visible:ring-blue-500
                ${value === opt.size
                  ? 'border-blue-500 bg-blue-500/20 text-blue-200'
                  : 'border-slate-600 bg-slate-900/50 text-slate-300 hover:border-slate-500'
                }`}
            >
              <div className="font-semibold text-sm">{opt.label}</div>
              <div className="text-xs opacity-60">{opt.size} sq ft · {opt.weight}</div>
            </button>
          </Tooltip>
        ))}
      </div>
    </div>
  );
}

// ─── Waste Factor Control ─────────────────────────────────────────────────────
interface WasteFactorProps {
  value: number;
  complexityAdj: number;
  onChange: (v: number) => void;
}
export function WasteFactorControl({ value, complexityAdj, onChange }: WasteFactorProps) {
  const id = useId();
  const total = value + complexityAdj;

  function handleSlider(e: React.ChangeEvent<HTMLInputElement>) {
    onChange(parseInt(e.target.value, 10));
  }
  function handleNumber(e: React.ChangeEvent<HTMLInputElement>) {
    const n = parseInt(e.target.value, 10);
    if (!isNaN(n)) onChange(Math.min(Math.max(n, 5), 20));
  }

  return (
    <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-slate-200">Waste Factor</h3>
          <Tooltip text="Typical waste: 10–15% for simple rooms, 20% for complex cuts and angles">
            <span className="text-slate-500 text-xs cursor-help border border-slate-600 rounded-full w-4 h-4 flex items-center justify-center">?</span>
          </Tooltip>
        </div>
        <div className="flex items-center gap-1">
          <input
            id={`${id}-num`}
            type="number"
            min={5} max={20} step={1}
            value={value}
            onChange={handleNumber}
            aria-label="Waste factor percentage"
            className="w-14 bg-slate-900 border border-slate-600 rounded-lg px-2 py-1 text-white text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <span className="text-slate-400 text-sm">%</span>
        </div>
      </div>

      <input
        id={`${id}-slider`}
        type="range"
        min={5} max={20} step={1}
        value={value}
        onChange={handleSlider}
        aria-label={`Waste factor ${value}%`}
        aria-valuemin={5} aria-valuemax={20} aria-valuenow={value}
      />
      <div className="flex justify-between text-xs text-slate-500 mt-1">
        <span>5%</span>
        <span>20%</span>
      </div>

      {complexityAdj > 0 && (
        <div className="mt-3 flex items-center justify-between text-xs rounded-lg bg-amber-900/30 border border-amber-700/40 px-3 py-2">
          <span className="text-amber-300">Complexity adjustment</span>
          <span className="text-amber-200 font-semibold">+{complexityAdj}%  →  {total}% total</span>
        </div>
      )}
    </div>
  );
}

// ─── Complexity Selector ───────────────────────────────────────────────────────
interface ComplexitySelectorProps {
  value: Complexity;
  onChange: (v: Complexity) => void;
}
export function ComplexitySelector({ value, onChange }: ComplexitySelectorProps) {
  return (
    <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-5">
      <h3 className="text-sm font-semibold text-slate-200 mb-3">Room Shape Complexity</h3>
      <div className="space-y-2" role="radiogroup" aria-label="Room shape complexity">
        {COMPLEXITY_OPTIONS.map(opt => (
          <button
            key={opt.value}
            role="radio"
            aria-checked={value === opt.value}
            onClick={() => onChange(opt.value)}
            className={`w-full flex items-center justify-between rounded-lg border px-4 py-2.5 text-left transition-all focus-visible:ring-2 focus-visible:ring-blue-500
              ${value === opt.value
                ? 'border-blue-500 bg-blue-500/20 text-blue-200'
                : 'border-slate-600 bg-slate-900/50 text-slate-300 hover:border-slate-500'
              }`}
          >
            <div>
              <div className="text-sm font-medium">{opt.label}</div>
              <div className="text-xs opacity-60">{opt.desc}</div>
            </div>
            {opt.adj > 0 && (
              <span className="text-xs font-bold text-amber-400 ml-2">+{opt.adj}%</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Ceiling Toggle ────────────────────────────────────────────────────────────
interface CeilingToggleProps {
  enabled: boolean;
  wasteFactor: number;
  onToggle: (v: boolean) => void;
  onWasteChange: (v: number) => void;
}
export function CeilingToggle({ enabled, wasteFactor, onToggle, onWasteChange }: CeilingToggleProps) {
  const id = useId();

  function handleWaste(e: React.ChangeEvent<HTMLInputElement>) {
    const n = parseInt(e.target.value, 10);
    if (!isNaN(n)) onWasteChange(Math.min(Math.max(n, 0), 15));
  }

  return (
    <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-200">Include Ceiling</h3>
          <p className="text-xs text-slate-500">Adds ceiling area with a separate waste factor</p>
        </div>
        <button
          id={`${id}-toggle`}
          role="switch"
          aria-checked={enabled}
          onClick={() => onToggle(!enabled)}
          className={`relative w-12 h-6 rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-800
            ${enabled ? 'bg-blue-600' : 'bg-slate-600'}`}
          aria-label="Toggle ceiling calculation"
        >
          <span
            className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${enabled ? 'translate-x-6' : 'translate-x-0'}`}
          />
        </button>
      </div>

      {enabled && (
        <div className="mt-4 pt-4 border-t border-slate-700/60 animate-fade-in">
          <div className="flex items-center justify-between">
            <label htmlFor={`${id}-cw`} className="text-sm text-slate-300">
              Ceiling waste factor
            </label>
            <div className="flex items-center gap-1">
              <input
                id={`${id}-cw`}
                type="number"
                min={0} max={15} step={1}
                value={wasteFactor}
                onChange={handleWaste}
                className="w-14 bg-slate-900 border border-slate-600 rounded-lg px-2 py-1 text-white text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label="Ceiling waste factor percentage"
              />
              <span className="text-slate-400 text-sm">%</span>
            </div>
          </div>
          <input
            type="range"
            min={0} max={15} step={1}
            value={wasteFactor}
            onChange={e => onWasteChange(parseInt(e.target.value, 10))}
            aria-label={`Ceiling waste factor ${wasteFactor}%`}
            className="mt-2"
          />
        </div>
      )}
    </div>
  );
}
