// src/app/sitemap.ts
import type { MetadataRoute } from 'next';
import { supabase } from '@/lib/supabase';
import { SITE_URL, propertyPath } from '@/lib/property';

// Siempre fresco: cuando publiques una propiedad aparece en el sitemap sin redeploy
export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/catalogue`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/privacidad`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ];

  let propertyEntries: MetadataRoute.Sitemap = [];
  try {
    const { data } = await supabase
      .from('properties')
      .select('id, short_code, created_at')
      .eq('status', 'disponible')
      .order('created_at', { ascending: false });

    propertyEntries = (data || []).map((p: any) => ({
      url: `${SITE_URL}${propertyPath(p)}`, // misma URL que el canonical
      lastModified: p.created_at ? new Date(p.created_at) : now,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));
  } catch (e) {
    console.error('sitemap: no se pudieron leer las propiedades', e);
  }

  return [...staticEntries, ...propertyEntries];
}
