import type { MetadataRoute } from 'next';

const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.arosasrealty.com').replace(/\/+$/, '');

// Ejemplo de función para obtener slugs o registros públicos desde tu backend/BD
async function getDynamicItems(): Promise<Array<{ slug: string; updatedAt?: string | Date }>> {
  // Reemplaza esto por tu consulta real (p. ej. Supabase, API o SQL)
  return [];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = ['', '/catalogue', '/propierties'];

  const staticEntries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: path === '' ? 'daily' : 'weekly',
    priority: path === '' ? 1 : 0.8,
  }));

  const items = await getDynamicItems();

  const dynamicEntries: MetadataRoute.Sitemap = items.map((item) => ({
    url: `${baseUrl}/items/${encodeURIComponent(item.slug)}`,
    lastModified: item.updatedAt ? new Date(item.updatedAt) : new Date(),
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  return [...staticEntries, ...dynamicEntries];
}