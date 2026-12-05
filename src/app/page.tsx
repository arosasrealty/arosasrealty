// src/app/page.tsx  (SERVIDOR)
// Consulta Supabase en el servidor: las tarjetas ya vienen dentro del HTML que lee Google.
// La interactividad (carrusel, mapa) sigue en HomeClient.tsx.
import type { Metadata } from 'next';
import { supabase } from '@/lib/supabase';
import { HOME_SELECT, mapLandingProperties } from '@/lib/propertyMappers';
import HomeClient from './HomeClient';

export const revalidate = 600; // se regenera como máximo cada 10 min

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

async function getLandingProperties() {
  try {
    const { data, error } = await supabase
      .from('properties')
      .select(HOME_SELECT)
      .eq('status', 'disponible');
    if (error) throw error;
    return mapLandingProperties(data || []);
  } catch (e) {
    console.error('Home: error al consultar Supabase en el servidor', e);
    return null; // el cliente reintenta por su cuenta
  }
}

export default async function HomePage() {
  const initialProperties = await getLandingProperties();
  return <HomeClient initialProperties={initialProperties} />;
}
