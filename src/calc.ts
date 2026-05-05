import type { CalcState, CalcResults, SheetOption, ComplexityOption, Opening } from './types';

// ─── Constants ───────────────────────────────────────────────────────────────

export const SHEET_OPTIONS: SheetOption[] = [
  { size: 32, label: "4′ × 8′",  weight: '51 lbs', best: '8 ft ceilings, DIY' },
  { size: 36, label: "4′ × 9′",  weight: '58 lbs', best: '9 ft ceilings' },
  { size: 40, label: "4′ × 10′", weight: '64 lbs', best: '10 ft ceilings' },
  { size: 48, label: "4′ × 12′", weight: '86 lbs', best: 'Commercial, fewer seams' },
];

export const COMPLEXITY_OPTIONS: ComplexityOption[] = [
  { value: 'simple', label: 'Simple Rectangle', adj: 0, desc: 'Standard 4-wall room — no waste adjustment' },
  { value: 'lshape', label: 'L-Shape / Alcove',  adj: 3, desc: 'Extra corners add cuts — +3% waste' },
  { value: 'complex', label: 'Multiple Angles / Dormers', adj: 6, desc: 'Complex cuts — +6% waste' },
];

export const DEFAULT_OPENINGS: Opening[] = [
  { id: 'door-default',    label: 'Door',     checked: true,  sqft: 21 },
  { id: 'window1-default', label: 'Window 1', checked: false, sqft: 15 },
  { id: 'window2-default', label: 'Window 2', checked: false, sqft: 15 },
];

export const DEFAULT_STATE: CalcState = {
  length: 12,
  width: 14,
  height: 8,
  openings: DEFAULT_OPENINGS,
  wasteFactor: 10,
  sheetSize: 32,
  includeCeiling: false,
  ceilingWasteFactor: 5,
  complexity: 'simple',
};

export const STORAGE_KEY = 'drywall-calc-v1';

// ─── Math Helpers ─────────────────────────────────────────────────────────────

/** Clamp to [min, max]; return fallback if not finite */
export function clamp(v: number, min: number, max: number, fallback: number): number {
  if (!isFinite(v) || isNaN(v)) return fallback;
  return Math.min(Math.max(v, min), max);
}

/** Round UP to nearest 0.5 */
export function ceilHalf(v: number): number {
  return Math.ceil(v * 2) / 2;
}

/** Round UP to nearest multiple of n */
export function ceilMultiple(v: number, n: number): number {
  return Math.ceil(v / n) * n;
}

// ─── Core Calculation ─────────────────────────────────────────────────────────

/**
 * All sanitisation happens here — no negatives or NaN reach the math.
 *
 * Verified test cases:
 *  TC1 – 10×10, h=8, no openings, waste=10%, 4×8
 *        grossWall=320, net=320, withWaste=352, sheets=11, tape=150, screws=2.5
 *  TC2 – same + door(21 sqft): net=299, withWaste=328.9→329, sheets⌈329/32⌉=11
 *  TC3 – 20×30, h=8, no openings, waste=10%, 4×8
 *        grossWall=800, withWaste=880, sheets=28
 */
export function calculate(state: CalcState): CalcResults {
  const length = clamp(state.length || 0, 1, 10000, 12);
  const width  = clamp(state.width  || 0, 1, 10000, 14);
  const height = clamp(state.height || 0, 1, 30,    8);

  const wasteFactor        = clamp(state.wasteFactor        || 0, 0, 100, 10);
  const ceilingWasteFactor = clamp(state.ceilingWasteFactor || 0, 0, 100, 5);

  // Walls
  const perimeter     = (length + width) * 2;
  const grossWallArea = perimeter * height;

  // Openings – only checked rows, sqft never negative
  const totalOpenings = state.openings.reduce((sum, o) => {
    if (!o.checked) return sum;
    return sum + clamp(o.sqft || 0, 0, Infinity, 0);
  }, 0);

  const netWallArea = Math.max(0, grossWallArea - totalOpenings);

  // Complexity
  const adj =
    state.complexity === 'lshape'  ? 3 :
    state.complexity === 'complex' ? 6 : 0;
  const totalWasteFactor = wasteFactor + adj;

  const wallAreaWithWaste = netWallArea * (1 + totalWasteFactor / 100);

  // Ceiling (separate waste factor)
  const ceilingArea        = state.includeCeiling ? length * width : 0;
  const ceilingAreaWithWaste = state.includeCeiling
    ? ceilingArea * (1 + ceilingWasteFactor / 100)
    : 0;

  const totalArea = wallAreaWithWaste + ceilingAreaWithWaste;

  // Sheets – always ceiling division
  const sheets = totalArea > 0 ? Math.ceil(totalArea / state.sheetSize) : 0;

  // Mud – round UP to nearest 0.5 gal
  const mud = totalArea > 0 ? ceilHalf(totalArea / 100) : 0;

  // Tape – round UP to nearest 10 ft
  const tape = totalArea > 0 ? ceilMultiple(totalArea * 0.4, 10) : 0;

  // Screws – round UP to nearest 0.5 lb
  const screws = sheets > 0 ? ceilHalf(sheets / 5) : 0;

  return {
    grossWallArea,
    netWallArea,
    totalOpenings,
    totalWasteFactor,
    wallAreaWithWaste,
    ceilingArea,
    ceilingAreaWithWaste,
    totalArea,
    sheets,
    mud,
    tape,
    screws,
  };
}
