// src/app/properties/[id]/page.tsx
// Componente de SERVIDOR: entrega title, description, canonical, Open Graph y JSON-LD
// en el HTML inicial. La ficha visual sigue en PropertyDetailClient.tsx.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { supabase } from '@/lib/supabase';
import {
  SITE_URL,
  buildFullAddress,
  getCoords,
  isShortCode,
  pickMainImage,
  propertyPath,
  resolveLocation,
} from '@/lib/property';
import PropertyDetailClient from './PropertyDetailClient';

export const revalidate = 3600; // refresca metadatos cada hora

type Props = { params: Promise<{ id: string }> };

// cache() evita consultar dos veces (generateMetadata + página)
const getProperty = cache(async (id: string) => {
  const byShortCode = isShortCode(id);
  const { data } = await supabase
    .from('properties')
    .select('*, property_images!property_images_property_id_fkey(id, image_url, is_main)')
    .eq(byShortCode ? 'short_code' : 'id', byShortCode ? id.toUpperCase() : id)
    .maybeSingle();
  return data;
});

const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const p = await getProperty(id);

  if (!p) return { title: 'Propiedad no encontrada', robots: { index: false, follow: false } };

  const operation = (p.type || '').toLowerCase() === 'renta' ? 'en renta' : 'en venta';
  const category = p.category || 'Propiedad';
  const address = buildFullAddress(p);
  const title = cut(`${p.title} – ${category} ${operation}${p.short_code ? ` (${p.short_code})` : ''}`, 70);
  const base = (p.short_description || p.description || '').replace(/\s+/g, ' ').trim();
  const description = cut(base || `${category} ${operation} en ${address}.`, 158);
  const image = pickMainImage(p.property_images);
  const path = propertyPath(p); // siempre la URL corta (ARL-001) como canónica

  return {
    title,
    description,
    alternates: { canonical: path },
    // Una propiedad que ya no está disponible deja de indexarse
    robots: p.status === 'disponible' ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      type: 'website',
      url: path,
      title,
      description,
      siteName: 'Arosas Realty',
      locale: 'es_MX',
      images: image ? [{ url: image, alt: p.title }] : undefined,
    },
    twitter: { card: 'summary_large_image', title, description, images: image ? [image] : undefined },
  };
}

export default async function PropertyPage({ params }: Props) {
  const { id } = await params;
  const p = await getProperty(id);
  if (!p) notFound();

  const coords = getCoords(p);
  const loc = resolveLocation(p.city, p.state);
  const images: string[] = (p.property_images || []).map((i: any) => i?.image_url).filter(Boolean);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: p.title,
    description: (p.short_description || p.description || '').slice(0, 500),
    url: `${SITE_URL}${propertyPath(p)}`,
    datePosted: p.created_at || undefined,
    image: images.length ? images : undefined,
    offers: {
      '@type': 'Offer',
      price: p.price,
      priceCurrency: p.currency || 'MXN',
      availability: p.status === 'disponible' ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut',
    },
    contentLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        streetAddress: [p.street, p.street_number].filter(Boolean).join(' ') || undefined,
        addressLocality: loc.city || undefined,
        addressRegion: loc.state || undefined,
        postalCode: p.postal_code || undefined,
        addressCountry: 'MX',
      },
      geo: coords ? { '@type': 'GeoCoordinates', latitude: coords.lat, longitude: coords.lng } : undefined,
    },
    provider: { '@type': 'RealEstateAgent', name: 'Arosas Realty', url: SITE_URL },
  };

  return (
    <>
      <script
        type="application/ld+json"
        // "<" escapado para que ningún texto de la BD pueda cerrar el <script>
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <PropertyDetailClient id={id} />
    </>
  );
}
