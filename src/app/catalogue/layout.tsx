// src/app/catalogue/layout.tsx
// page.tsx del catálogo es 'use client' y no puede exportar metadata; este layout sí.
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Catálogo de propiedades en venta y renta',
  description:
    'Casas, departamentos y terrenos disponibles en venta y renta en México. Fichas con ubicación, precio, fotos y contacto directo por WhatsApp.',
  alternates: { canonical: '/catalogue' },
  openGraph: {
    type: 'website',
    url: '/catalogue',
    title: 'Catálogo de propiedades | Arosas Realty',
    description: 'Inmuebles disponibles en venta y renta, con fichas completas y contacto directo.',
    locale: 'es_MX',
    siteName: 'Arosas Realty',
  },
};

export default function CatalogueLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
