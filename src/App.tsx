import { Routes, Route, Link } from 'react-router-dom';
import About from './pages/About';
import Privacy from './pages/Privacy';
import Contact from './pages/Contact';
import { useState, useMemo, useCallback } from 'react';
import type { CalcState, Opening } from './types';
import { calculate, DEFAULT_STATE, STORAGE_KEY, clamp, SHEET_OPTIONS, COMPLEXITY_OPTIONS } from './calc';
import { DimInput, sanitizeNum } from './components/DimInput';
import { OpeningsSection } from './components/OpeningsSection';
import { SheetSizeSelector, WasteFactorControl, ComplexitySelector, CeilingToggle } from './components/Controls';
import { ResultsCard } from './components/ResultsCard';
import { FAQSection } from './components/FAQSection';
import { Toast } from './components/Toast';
import type { SheetSize, Complexity } from './types';

// ─── Deep-clone defaults (prevent mutation) ───────────────────────────────────
function freshDefaults(): CalcState {
  return {
    ...DEFAULT_STATE,
    openings: DEFAULT_STATE.openings.map(o => ({ ...o })),
  };
}

// ─── localStorage helpers ─────────────────────────────────────────────────────
function saveToStorage(state: CalcState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch { /* quota exceeded – silently ignore */ }
}

function loadFromStorage(): CalcState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CalcState>;
    // Validate required fields exist
    if (typeof parsed.length !== 'number') return null;
    return {
      length:             clamp(parsed.length ?? 12, 1, 10000, 12),
      width:              clamp(parsed.width  ?? 14, 1, 10000, 14),
      height:             clamp(parsed.height ?? 8,  1, 30, 8),
      openings:           Array.isArray(parsed.openings) ? parsed.openings : freshDefaults().openings,
      wasteFactor:        clamp(parsed.wasteFactor ?? 10, 0, 100, 10),
      sheetSize:          ([32,36,40,48] as SheetSize[]).includes(parsed.sheetSize as SheetSize)
                            ? parsed.sheetSize as SheetSize
                            : 32,
      includeCeiling:     Boolean(parsed.includeCeiling),
      ceilingWasteFactor: clamp(parsed.ceilingWasteFactor ?? 5, 0, 100, 5),
      complexity:         (['simple','lshape','complex'] as Complexity[]).includes(parsed.complexity as Complexity)
                            ? parsed.complexity as Complexity
                            : 'simple',
    };
  } catch {
    return null; // corrupted JSON – fallback to defaults
  }
}

// ─── Validation helpers ───────────────────────────────────────────────────────
function getDimError(label: string, v: number, min: number, max: number): string | undefined {
  if (!isFinite(v) || v < min) return `${label} must be at least ${min} ft`;
  if (v > max) return `${label} maximum is ${max} ft`;
  return undefined;
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [state, setState] = useState<CalcState>(freshDefaults);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Memoised calculation – only reruns when state changes
  const results = useMemo(() => calculate(state), [state]);

  // Partial updater
  const update = useCallback(<K extends keyof CalcState>(key: K, value: CalcState[K]) => {
    setState(prev => ({ ...prev, [key]: value }));
  }, []);

  // Validation errors
  const errors = {
    length: getDimError('Length', state.length, 1, 10000),
    width:  getDimError('Width',  state.width,  1, 10000),
    height: getDimError('Height', state.height, 1, 30),
  };

  // Complexity adjustment for display
  const complexityAdj = state.complexity === 'lshape' ? 3 : state.complexity === 'complex' ? 6 : 0;

  function handleSave() {
    saveToStorage(state);
    setToast({ msg: 'Estimate saved!', type: 'success' });
  }

  function handleLoad() {
    const saved = loadFromStorage();
    if (!saved) {
      setToast({ msg: 'No saved estimate found', type: 'info' });
      return;
    }
    setState(saved);
    setToast({ msg: 'Estimate loaded!', type: 'success' });
  }

  function handleReset() {
    setState(freshDefaults());
    setToast({ msg: 'Reset to defaults', type: 'info' });
  }

  function handlePrint() {
    const sheetLabel = SHEET_OPTIONS.find(o => o.size === state.sheetSize)?.label ?? '';
    const complexityLabel = COMPLEXITY_OPTIONS.find(o => o.value === state.complexity)?.label ?? '';
    const calcTime = new Date().toLocaleString();

    const checkedOpenings = state.openings
      .filter(o => o.checked)
      .map(o => `<div class="irow"><span>${o.label}</span><span>${o.sqft} sq ft</span></div>`)
      .join('');

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Drywall Estimate – ${calcTime}</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:Arial,sans-serif;background:#fff;color:#111;padding:32px;max-width:620px;margin:0 auto}
    h1{font-size:22px;font-weight:800;color:#1e3a8a;border-bottom:2px solid #1e3a8a;padding-bottom:8px;margin-bottom:4px}
    .sub{font-size:12px;color:#64748b;margin-bottom:24px}
    .sec{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:#94a3b8;margin:20px 0 8px}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:4px}
    .card{border:1.5px solid #e2e8f0;border-radius:10px;padding:14px}
    .card.sh{border-color:#93c5fd;background:#eff6ff}
    .card.mu{border-color:#fcd34d;background:#fffbeb}
    .card.ta{border-color:#6ee7b7;background:#ecfdf5}
    .card.sc{border-color:#c4b5fd;background:#f5f3ff}
    .clabel{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#94a3b8;margin-bottom:4px}
    .cval{font-size:28px;font-weight:800;color:#1e293b;line-height:1}
    .cunit{font-size:13px;color:#475569;font-weight:500;margin-top:2px}
    .csub{font-size:11px;color:#94a3b8;margin-top:2px}
    .box{border:1px solid #e2e8f0;border-radius:10px;padding:16px}
    .row{display:flex;justify-content:space-between;font-size:13px;color:#374151;padding:4px 0;border-bottom:1px solid #f1f5f9}
    .row:last-child{border-bottom:none;font-weight:700;color:#111;padding-top:8px}
    .row.dim{color:#94a3b8}
    .irow{display:flex;justify-content:space-between;font-size:12px;color:#374151;padding:3px 0}
    .disc{margin-top:24px;font-size:11px;color:#94a3b8;border-top:1px solid #e2e8f0;padding-top:12px}
    @media print{body{padding:16px}}
  </style>
</head>
<body>
  <h1>&#x1F527; Drywall Material Estimate</h1>
  <p class="sub">Generated: ${calcTime}</p>

  <div class="sec">Material Quantities</div>
  <div class="grid">
    <div class="card sh">
      <div class="clabel">Drywall Sheets</div>
      <div class="cval">${results.sheets}</div>
      <div class="cunit">${sheetLabel} sheets</div>
      <div class="csub">${results.sheets} &times; ${state.sheetSize} sq ft</div>
    </div>
    <div class="card mu">
      <div class="clabel">Joint Compound</div>
      <div class="cval">${results.mud.toFixed(1)}</div>
      <div class="cunit">gallons</div>
      <div class="csub">All-purpose compound</div>
    </div>
    <div class="card ta">
      <div class="clabel">Drywall Tape</div>
      <div class="cval">${results.tape}</div>
      <div class="cunit">feet</div>
      <div class="csub">Paper or mesh tape</div>
    </div>
    <div class="card sc">
      <div class="clabel">Drywall Screws</div>
      <div class="cval">${results.screws}</div>
      <div class="cunit">pounds</div>
      <div class="csub">1-5/8&quot; coarse thread</div>
    </div>
  </div>

  <div class="sec">Area Breakdown</div>
  <div class="box">
    <div class="row"><span>Gross wall area</span><span>${results.grossWallArea.toFixed(1)} sq ft</span></div>
    ${results.totalOpenings > 0 ? `<div class="row dim"><span>Opening deductions</span><span>&minus; ${results.totalOpenings.toFixed(1)} sq ft</span></div>` : ''}
    <div class="row"><span>Net wall area</span><span>${results.netWallArea.toFixed(1)} sq ft</span></div>
    <div class="row"><span>Waste factor (+${results.totalWasteFactor}%)</span><span>${results.wallAreaWithWaste.toFixed(1)} sq ft</span></div>
    ${state.includeCeiling ? `<div class="row"><span>Ceiling (+${state.ceilingWasteFactor}% waste)</span><span>${results.ceilingAreaWithWaste.toFixed(1)} sq ft</span></div>` : ''}
    <div class="row"><span>Total area</span><span>${results.totalArea.toFixed(1)} sq ft</span></div>
  </div>

  <div class="sec">Input Summary</div>
  <div class="box">
    <div class="irow"><span>Room dimensions</span><span>${state.length} ft &times; ${state.width} ft &times; ${state.height} ft</span></div>
    <div class="irow"><span>Sheet size</span><span>${sheetLabel} (${state.sheetSize} sq ft)</span></div>
    <div class="irow"><span>Waste factor</span><span>${state.wasteFactor}%${results.totalWasteFactor !== state.wasteFactor ? ` + ${results.totalWasteFactor - state.wasteFactor}% complexity = ${results.totalWasteFactor}%` : ''}</span></div>
    <div class="irow"><span>Room complexity</span><span>${complexityLabel}</span></div>
    <div class="irow"><span>Ceiling</span><span>${state.includeCeiling ? `Included (${state.ceilingWasteFactor}% waste)` : 'Walls only'}</span></div>
    ${checkedOpenings}
  </div>

  <p class="disc">Results are estimates. Always verify with your contractor or supplier before purchasing.</p>
  <script>window.onload=function(){window.print();}</script>
</body>
</html>`;

    const pw = window.open('', '_blank', 'width=700,height=850');
    if (pw) { pw.document.write(html); pw.document.close(); }
  }

  // ── Calculator page JSX (rendered on "/") ─────────────────────────────────
  const calculatorPage = (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 pt-10 pb-4 text-center no-print">
        <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-2">
          Drywall Material Calculator
        </h2>
        <p className="text-slate-400 text-sm md:text-base max-w-xl mx-auto">
          Enter your room dimensions to instantly estimate sheets, joint compound, tape, and screws.
          Handles custom openings, ceiling calculations, and waste factors.
        </p>
      </div>

      {/* ── Main grid ───────────────────────────────────────────────── */}
      <main className="max-w-6xl mx-auto px-4 py-6" id="calculator" aria-label="Drywall calculator">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6 items-start">

          {/* ── Left: Inputs ──────────────────────────────────────── */}
          <div className="space-y-4">

            {/* Room Dimensions */}
            <section className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-5" aria-labelledby="dim-heading">
              <h3 id="dim-heading" className="text-sm font-semibold text-slate-200 mb-4">Room Dimensions</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <DimInput
                  id="length" label="Room Length" value={state.length}
                  min={1} max={10000} step={0.5} unit="ft"
                  error={errors.length}
                  onChange={v => update('length', sanitizeNum(v, 1, 10000, 12))}
                />
                <DimInput
                  id="width" label="Room Width" value={state.width}
                  min={1} max={10000} step={0.5} unit="ft"
                  error={errors.width}
                  onChange={v => update('width', sanitizeNum(v, 1, 10000, 14))}
                />
                <DimInput
                  id="height" label="Ceiling Height" value={state.height}
                  min={1} max={30} step={0.5} unit="ft"
                  error={errors.height}
                  onChange={v => update('height', sanitizeNum(v, 1, 30, 8))}
                />
              </div>
            </section>

            {/* Openings */}
            <OpeningsSection
              openings={state.openings}
              onChange={(openings: Opening[]) => update('openings', openings)}
            />

            {/* Sheet Size */}
            <SheetSizeSelector
              value={state.sheetSize}
              onChange={v => update('sheetSize', v as SheetSize)}
            />

            {/* Waste Factor */}
            <WasteFactorControl
              value={state.wasteFactor}
              complexityAdj={complexityAdj}
              onChange={v => update('wasteFactor', v)}
            />

            {/* Complexity */}
            <ComplexitySelector
              value={state.complexity}
              onChange={v => update('complexity', v)}
            />

            {/* Ceiling */}
            <CeilingToggle
              enabled={state.includeCeiling}
              wasteFactor={state.ceilingWasteFactor}
              onToggle={v => update('includeCeiling', v)}
              onWasteChange={v => update('ceilingWasteFactor', v)}
            />

            {/* Action buttons */}
            <div className="flex flex-wrap gap-3 no-print" role="group" aria-label="Estimate actions">
              <button
                onClick={handleSave}
                className="flex-1 min-w-[120px] py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-colors focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                💾 Save Estimate
              </button>
              <button
                onClick={handleLoad}
                className="flex-1 min-w-[120px] py-3 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold text-sm transition-colors focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                📂 Load Estimate
              </button>
              <button
                onClick={handleReset}
                className="flex-1 min-w-[120px] py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-300 font-semibold text-sm transition-colors focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                ↺ Clear All
              </button>
            </div>
          </div>

          {/* ── Right: Results ─────────────────────────────────────── */}
          <aside aria-label="Calculation results" aria-live="polite" aria-atomic="true">
            <ResultsCard results={results} state={state} onPrint={handlePrint} />
          </aside>
        </div>
      </main>

      {/* ── FAQ ──────────────────────────────────────────────────────── */}
      <FAQSection />
    </>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950">
      {/* ── Header with Navigation ───────────────────────────────────── */}
      <header className="bg-slate-900/80 border-b border-slate-800 backdrop-blur-sm sticky top-0 z-40 no-print">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-lg" aria-hidden="true">
                🔧
              </div>
              <div>
                <h1 className="text-base font-bold text-white leading-none">Drywall Calculator</h1>
                <p className="text-xs text-slate-400">Free professional material estimator</p>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" aria-hidden="true"></span>
              Real-time calculation
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-wrap gap-4 text-sm border-t border-slate-800 pt-3 mt-1">
            <Link to="/" className="text-slate-300 hover:text-blue-400 transition-colors">Calculator</Link>
            <Link to="/about" className="text-slate-300 hover:text-blue-400 transition-colors">About</Link>
            <Link to="/privacy" className="text-slate-300 hover:text-blue-400 transition-colors">Privacy</Link>
            <Link to="/contact" className="text-slate-300 hover:text-blue-400 transition-colors">Contact</Link>
          </nav>
        </div>
      </header>

      {/* ── Routed content ───────────────────────────────────────────── */}
      <Routes>
        <Route path="/" element={calculatorPage} />
        <Route path="/about" element={<About />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>

      {/* ── Footer ───────────────────────────────────────────────────── */}
      <footer className="text-center py-8 text-slate-500 text-sm border-t border-slate-800 mt-12">
        © 2026 Drywall Calculator Pro | Estimates are approximate. Verify with local suppliers.
      </footer>

      {/* ── Toast ────────────────────────────────────────────────────── */}
      {toast && (
        <Toast
          message={toast.msg}
          type={toast.type}
          onDone={() => setToast(null)}
        />
      )}
    </div>
  );
}
