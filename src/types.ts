export interface Opening {
  id: string;
  label: string;
  checked: boolean;
  sqft: number;
  isCustom?: boolean;
}

export type SheetSize = 32 | 36 | 40 | 48;
export type Complexity = 'simple' | 'lshape' | 'complex';

export interface CalcState {
  length: number;
  width: number;
  height: number;
  openings: Opening[];
  wasteFactor: number;
  sheetSize: SheetSize;
  includeCeiling: boolean;
  ceilingWasteFactor: number;
  complexity: Complexity;
}

export interface CalcResults {
  grossWallArea: number;
  netWallArea: number;
  totalOpenings: number;
  totalWasteFactor: number;
  wallAreaWithWaste: number;
  ceilingArea: number;
  ceilingAreaWithWaste: number;
  totalArea: number;
  sheets: number;
  mud: number;
  tape: number;
  screws: number;
}

export interface SheetOption {
  size: SheetSize;
  label: string;
  weight: string;
  best: string;
}

export interface ComplexityOption {
  value: Complexity;
  label: string;
  adj: number;
  desc: string;
}
