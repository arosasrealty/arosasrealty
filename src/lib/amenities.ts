// src/lib/amenities.ts
// Amenidades reutilizables: las que escribes en una propiedad quedan disponibles como
// sugerencia en todas las demás. No requiere tabla nueva: se leen de las propiedades ya guardadas.

/** Clave para comparar sin importar mayúsculas, acentos ni espacios: "Jardín " = "jardin" */
export const normalizeAmenityKey = (s: string): string =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

/** La columna puede venir como arreglo, texto JSON o texto separado por comas */
export function toAmenityArray(value: unknown): string[] {
  const onlyStrings = (arr: unknown[]) => arr.filter((v): v is string => typeof v === 'string');
  if (Array.isArray(value)) return onlyStrings(value);
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? onlyStrings(parsed) : [];
    } catch {
      return value.split(',').map((v) => v.trim()).filter(Boolean);
    }
  }
  return [];
}

/**
 * Junta las amenidades usadas en todas las propiedades que NO están en la lista base.
 * Las más usadas salen primero. Si alguien escribió "pista de hielo" y otro "Pista de Hielo",
 * cuenta como una sola y se muestra la variante más frecuente.
 */
export function collectCustomAmenities(rows: unknown[], baseList: readonly string[]): string[] {
  const baseKeys = new Set(baseList.map(normalizeAmenityKey));
  const stats = new Map<string, { count: number; variants: Map<string, number> }>();

  for (const row of rows) {
    for (const raw of toAmenityArray(row)) {
      const name = raw.replace(/\s+/g, ' ').trim();
      if (!name) continue;
      const key = normalizeAmenityKey(name);
      if (baseKeys.has(key)) continue;
      const entry = stats.get(key) ?? { count: 0, variants: new Map() };
      entry.count += 1;
      entry.variants.set(name, (entry.variants.get(name) ?? 0) + 1);
      stats.set(key, entry);
    }
  }

  return [...stats.values()]
    .map(({ count, variants }) => ({
      count,
      name: [...variants.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es'))[0][0],
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'es'))
    .map((x) => x.name);
}

/** Si lo que escribes ya existe (aunque con otras mayúsculas/acentos) usa esa escritura; si no, capitaliza */
export function canonicalizeAmenity(input: string, known: readonly string[]): string {
  const clean = input.replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const key = normalizeAmenityKey(clean);
  const match = known.find((k) => normalizeAmenityKey(k) === key);
  return match ?? clean.charAt(0).toUpperCase() + clean.slice(1);
}

export const hasAmenity = (list: readonly string[], name: string): boolean => {
  const key = normalizeAmenityKey(name);
  return list.some((a) => normalizeAmenityKey(a) === key);
};
