// src/lib/propertyLevels.ts
// Niveles de una propiedad. Se guardan como número en la columna "levels":
//   -3, -2, -1 = Sótano 3, 2, 1   ·   0 = PB (planta baja)   ·   1, 2, 3... = nivel/piso
export interface LevelOption {
  value: number;
  label: string;
}

export const LEVEL_OPTIONS: LevelOption[] = [
  { value: -3, label: 'Sótano 3' },
  { value: -2, label: 'Sótano 2' },
  { value: -1, label: 'Sótano 1' },
  { value: 0, label: 'PB (planta baja)' },
  ...Array.from({ length: 60 }, (_, i) => ({ value: i + 1, label: String(i + 1) })),
];

/** Opciones del selector; si la propiedad ya tiene un valor fuera de la lista, también se incluye */
export function levelOptionsFor(current: number): LevelOption[] {
  return LEVEL_OPTIONS.some((o) => o.value === current)
    ? LEVEL_OPTIONS
    : [{ value: current, label: String(current) }, ...LEVEL_OPTIONS];
}

const toLevel = (n: unknown): number => {
  const v = Number(n);
  return n === null || n === undefined || n === '' || Number.isNaN(v) ? 1 : v;
};

/** Texto para fichas y Excel: "PB", "Sótano 1", "6". ascii=true para el PDF (sin acentos) */
export function formatLevel(n: unknown, ascii = false): string {
  const v = toLevel(n);
  if (v === 0) return 'PB';
  if (v < 0) return `${ascii ? 'Sotano' : 'Sótano'} ${Math.abs(v)}`;
  return String(v);
}

/** Texto corto para tarjetas y listas: "PB", "Sót. 1", "6 niv" */
export function levelShortText(n: unknown): string {
  const v = toLevel(n);
  if (v === 0) return 'PB';
  if (v < 0) return `Sót. ${Math.abs(v)}`;
  return `${v} niv`;
}
