import type { CalcResults, CalcState } from '../types';
import { SHEET_OPTIONS } from '../calc';

interface ResultsCardProps {
  results: CalcResults;
  state: CalcState;
  onPrint: () => void;
}

function Metric({
  label, value, unit, sub, color,
}: {
  label: string; value: string; unit: string; sub?: string; color: string;
}) {
  return (
    <div className={`rounded-xl p-4 bg-gradient-to-br ${color} flex flex-col gap-1`}>
      <span className="text-xs font-semibold uppercase tracking-widest opacity-70">{label}</span>
      <div className="flex items-end gap-2">
        <span className="text-3xl font-extrabold leading-none">{value}</span>
        <span className="text-sm font-medium opacity-80 mb-0.5">{unit}</span>
      </div>
      {sub && <span className="text-xs opacity-60">{sub}</span>}
    </div>
  );
}

export function ResultsCard({ results, state, onPrint }: ResultsCardProps) {
  const sheetLabel = SHEET_OPTIONS.find(o => o.size === state.sheetSize)?.label ?? '';
  const calcTime = new Date().toLocaleString();

  return (
    <div className="sticky top-6">
      {/* Main results */}
      <div className="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-6 shadow-2xl print-card">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-bold text-white">Material Estimate</h2>
            <p className="text-xs text-slate-400 mt-0.5">All results rounded up for safe purchasing</p>
          </div>
          <button
            onClick={onPrint}
            aria-label="Print estimate"
            className="no-print flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            🖨 Print
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-5">
          <Metric
            label="Drywall Sheets"
            value={results.sheets.toString()}
            unit={`${sheetLabel} sheets`}
            sub={`${results.sheets} × ${state.sheetSize} sq ft`}
            color="from-blue-600/30 to-blue-800/30 text-blue-100 border border-blue-700/40"
          />
          <Metric
            label="Joint Compound"
            value={results.mud.toFixed(1)}
            unit="gallons"
            sub="All-purpose compound"
            color="from-amber-600/30 to-amber-800/30 text-amber-100 border border-amber-700/40"
          />
          <Metric
            label="Drywall Tape"
            value={results.tape.toString()}
            unit="feet"
            sub="Paper or mesh tape"
            color="from-emerald-600/30 to-emerald-800/30 text-emerald-100 border border-emerald-700/40"
          />
          <Metric
            label="Drywall Screws"
            value={results.screws.toString()}
            unit="pounds"
            sub={'1-5/8" coarse thread'}
            color="from-purple-600/30 to-purple-800/30 text-purple-100 border border-purple-700/40"
          />
        </div>

        {/* Area breakdown */}
        <div className="border-t border-slate-700/60 pt-4 space-y-1.5 text-sm">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Area Breakdown</h3>
          <Row label="Gross wall area" value={`${results.grossWallArea.toFixed(1)} sq ft`} />
          {results.totalOpenings > 0 && (
            <Row label="Opening deductions" value={`− ${results.totalOpenings.toFixed(1)} sq ft`} muted />
          )}
          <Row label="Net wall area" value={`${results.netWallArea.toFixed(1)} sq ft`} />
          <Row label={`Waste factor (+${results.totalWasteFactor}%)`} value={`${results.wallAreaWithWaste.toFixed(1)} sq ft`} />
          {state.includeCeiling && (
            <>
              <Row label={`Ceiling (+${state.ceilingWasteFactor}% waste)`} value={`${results.ceilingAreaWithWaste.toFixed(1)} sq ft`} />
            </>
          )}
          <div className="border-t border-slate-700/60 pt-2 mt-2">
            <Row label="Total area" value={`${results.totalArea.toFixed(1)} sq ft`} bold />
          </div>
        </div>

        {/* Print-only timestamp */}
        <div className="print-only mt-4 text-xs text-gray-500">
          Generated: {calcTime}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, muted, bold }: { label: string; value: string; muted?: boolean; bold?: boolean }) {
  return (
    <div className={`flex justify-between ${bold ? 'font-semibold text-white' : muted ? 'text-slate-500' : 'text-slate-300'}`}>
      <span>{label}</span>
      <span className="font-mono">{value}</span>
    </div>
  );
}
