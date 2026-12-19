// src/lib/propertyMappers.ts
// Convierte filas de Supabase en los objetos que usan la home y el catálogo.
// Solo se copian los campos que la pantalla necesita: así no viaja ninguna otra
// columna de la tabla "properties" dentro del HTML público.
import { buildFullAddress, getCoords, pickMainImage } from '@/lib/property';

// ---------- HOME ----------
export const HOME_SELECT = '*, property_images!property_images_property_id_fkey(*)';

export interface LandingProperty {
  id: string;
  short_code?: string | null;
  title: string;
  type: string;
  price: number;
  zone?: string;
  property_type?: string;
  tag?: string;
  primaryImage: string | null;
  lat: number | null;
  lng: number | null;
  address: string;
}

const isLanding = (v: unknown) => v === true || v === 'true' || v === 1;

export function mapLandingProperties(rows: any[]): LandingProperty[] {
  return (rows || [])
    .filter((item) => isLanding(item.show_on_landing) && item.status === 'disponible')
    .map((item) => {
      const coords = getCoords(item);
      return {
        id: item.id,
        short_code: item.short_code ?? null,
        title: item.title ?? '',
        type: item.type ?? '',
        price: Number(item.price || 0),
        zone: item.zone ?? undefined,
        property_type: item.property_type ?? undefined,
        tag: item.tag ?? undefined,
        primaryImage: pickMainImage(item.property_images),
        lat: coords?.lat ?? null,
        lng: coords?.lng ?? null,
        address: buildFullAddress(item),
      };
    });
}

// ---------- CATÁLOGO ----------
export const CATALOGUE_SELECT =
  '*, property_images!property_images_property_id_fkey(id, image_url, is_main)';

export interface CatalogueProperty {
  id: string;
  short_code?: string | null;
  title: string;
  type: string; // 'venta' | 'renta'
  category?: string;
  price: number;
  currency?: string;
  street?: string;
  street_number?: string;
  interior_number?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  address: string; // domicilio completo armado con buildFullAddress()
  lat: number | null;
  lng: number | null;
  bedrooms?: number;
  bathrooms?: number;
  parking_spaces?: number;
  levels?: number;
  floor_level?: number | null;
  area_sqm?: number;
  land_area_sqm?: number;
  mainImage: string | null;
  status?: string;
  created_at?: string;
}

const CATALOGUE_KEYS = [
  'id', 'short_code', 'title', 'type', 'category', 'price', 'currency',
  'street', 'street_number', 'interior_number', 'neighborhood', 'city', 'state', 'postal_code',
  'bedrooms', 'bathrooms', 'parking_spaces', 'levels', 'floor_level', 'area_sqm', 'land_area_sqm',
  'status', 'created_at',
] as const;

export function mapCatalogueProperties(rows: any[]): CatalogueProperty[] {
  return (rows || []).map((item) => {
    const coords = getCoords(item);
    const out: Record<string, unknown> = {};
    for (const k of CATALOGUE_KEYS) out[k] = item[k] ?? undefined;
    return {
      ...out,
      address: buildFullAddress(item),
      lat: coords?.lat ?? null,
      lng: coords?.lng ?? null,
      mainImage: pickMainImage(item.property_images),
    } as CatalogueProperty;
  });
}
