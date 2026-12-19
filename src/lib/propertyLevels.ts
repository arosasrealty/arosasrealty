// src/lib/propertyLevels.ts
// Dos datos distintos:
//   • "Niveles" (columna levels): pisos de la casa, o niveles internos de un departamento (dúplex).
//   • "Piso donde se ubica" (columna floor_level): solo para departamentos, penthouses y oficinas.
//        -3, -2, -1 = Sótano 3, 2, 1  ·  0 = PB (planta baja)  ·  1, 2, 3... = piso
export interface LevelOption {
  value: number;
  label: string;
}

// Categorías donde tiene sentido indicar en qué piso está la propiedad
export const FLOOR_CATEGORIES = ['Departamento', 'Penthouse', 'Oficina'];
export const usesFloorLevel = (category?: string | null) => FLOOR_CATEGORIES.includes(category || '');

// ----- Niveles (cantidad) -----
export const LEVEL_OPTIONS: LevelOption[] = Array.from({ length: 20 }, (_, i) => ({
  value: i + 1,
  label: String(i + 1),
}));

/** Si la propiedad ya tiene un valor fuera de la lista, también se incluye para no perderlo */
export function levelOptionsFor(current: number): LevelOption[] {
  return LEVEL_OPTIONS.some((o) => o.value === current)
    ? LEVEL_OPTIONS
    : [{ value: current, label: String(current) }, ...LEVEL_OPTIONS];
}

// ----- Piso donde se ubica -----
export const FLOOR_OPTIONS: LevelOption[] = [
  { value: -3, label: 'Sótano 3' },
  { value: -2, label: 'Sótano 2' },
  { value: -1, label: 'Sótano 1' },
  { value: 0, label: 'PB (planta baja)' },
  ...Array.from({ length: 60 }, (_, i) => ({ value: i + 1, label: `Piso ${i + 1}` })),
];

export function floorOptionsFor(current: number | null): LevelOption[] {
  return current === null || FLOOR_OPTIONS.some((o) => o.value === current)
    ? FLOOR_OPTIONS
    : [{ value: current, label: `Piso ${current}` }, ...FLOOR_OPTIONS];
}

// ----- Textos -----
const toNumber = (n: unknown, fallback: number): number => {
  const v = Number(n);
  return n === null || n === undefined || n === '' || Number.isNaN(v) ? fallback : v;
};

/** Niveles (cantidad): "1", "2"... */
export function formatLevel(n: unknown): string {
  return String(Math.max(1, toNumber(n, 1)));
}

/** Piso donde se ubica: "PB", "Sótano 1", "6". ascii=true para el PDF (sin acentos) */
export function formatFloor(n: unknown, ascii = false): string {
  const v = toNumber(n, 0);
  if (v === 0) return 'PB';
  if (v < 0) return `${ascii ? 'Sotano' : 'Sótano'} ${Math.abs(v)}`;
  return String(v);
}

interface LevelInfo {
  levels?: number | null;
  floor_level?: number | null;
}

/** Texto corto para tarjetas y listas: "2 niv", "PB", "Piso 6", "Piso 6 · 2 niv", "Sót. 1" */
export function levelShortText(p: LevelInfo): string {
  const levels = Math.max(1, toNumber(p.levels, 1));
  const hasFloor = p.floor_level !== null && p.floor_level !== undefined;
  const parts: string[] = [];
  if (hasFloor) {
    const f = Number(p.floor_level);
    parts.push(f === 0 ? 'PB' : f < 0 ? `Sót. ${Math.abs(f)}` : `Piso ${f}`);
  }
  if (!hasFloor || levels > 1) parts.push(`${levels} niv`);
  return parts.join(' · ');
}
