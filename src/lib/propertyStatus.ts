// src/lib/propertyStatus.ts
// FUENTE ÚNICA de los estatus de una propiedad.
// Regla del negocio: SOLO "disponible" se publica en el sitio (home, catálogo, ficha y sitemap).
// Todos los demás estatus se ven únicamente en el panel /admin.

export const PUBLIC_STATUS = 'disponible';

export const PROPERTY_STATUSES = [
  { value: 'disponible',       label: 'Disponible',          badge: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  { value: 'en_proceso_venta', label: 'En proceso de venta', badge: 'text-amber-800 bg-amber-50 border-amber-200' },
  { value: 'en_proceso_renta', label: 'En proceso de renta', badge: 'text-sky-800 bg-sky-50 border-sky-200' },
  { value: 'en_remodelacion',  label: 'En remodelación',     badge: 'text-orange-800 bg-orange-50 border-orange-200' },
  { value: 'vendida',          label: 'Vendida',             badge: 'text-rose-700 bg-rose-50 border-rose-200' },
  { value: 'rentada',          label: 'Rentada',             badge: 'text-violet-700 bg-violet-50 border-violet-200' },
  { value: 'no_disponible',    label: 'No disponible',       badge: 'text-slate-600 bg-slate-100 border-slate-300' },
] as const;

export type PropertyStatus = (typeof PROPERTY_STATUSES)[number]['value'];

/**
 * Convierte cualquier valor guardado en la BD a uno de los estatus vigentes.
 * Entiende los valores anteriores (vendido, rentado, reservado) para que nada se rompa
 * aunque todavía no se haya corrido la migración SQL.
 */
export function normalizeStatus(value?: string | null, type?: string | null): PropertyStatus {
  const v = (value || '').trim().toLowerCase();
  if (!v) return 'disponible';
  if (PROPERTY_STATUSES.some((s) => s.value === v)) return v as PropertyStatus;
  if (v === 'vendido') return 'vendida';
  if (v === 'rentado') return 'rentada';
  if (v === 'reservado') return (type || '').toLowerCase() === 'renta' ? 'en_proceso_renta' : 'en_proceso_venta';
  return 'no_disponible';
}

export function statusInfo(value?: string | null, type?: string | null) {
  const v = normalizeStatus(value, type);
  return PROPERTY_STATUSES.find((s) => s.value === v)!;
}

export const isPublicStatus = (value?: string | null) => value === PUBLIC_STATUS;
