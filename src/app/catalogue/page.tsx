// src/app/catalogue/page.tsx  (SERVIDOR)
import { supabase } from '@/lib/supabase';
import { SITE_URL, propertyPath } from '@/lib/property';
import { CATALOGUE_SELECT, mapCatalogueProperties } from '@/lib/propertyMappers';
import CatalogueClient from './CatalogueClient';

export const revalidate = 600; // se regenera como máximo cada 10 min

async function getCatalogue() {
  try {
    const { data, error } = await supabase
      .from('properties')
      .select(CATALOGUE_SELECT)
      .eq('status', 'disponible')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return mapCatalogueProperties(data || []);
  } catch (e) {
    console.error('Catálogo: error al consultar Supabase en el servidor', e);
    return null; // el cliente reintenta por su cuenta
  }
}

export default async function CataloguePage() {
  const initialProperties = await getCatalogue();

  // Lista de propiedades para Google (datos estructurados)
  const jsonLd = initialProperties && {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Catálogo de propiedades – Arosas Realty',
    itemListElement: initialProperties.slice(0, 50).map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: `${SITE_URL}${propertyPath(p)}`,
      name: p.title,
    })),
  };

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
      )}
      <CatalogueClient initialProperties={initialProperties} />
    </>
  );
}
