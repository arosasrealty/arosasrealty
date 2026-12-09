// src/lib/revalidateClient.ts
// Avisa al servidor que refresque home, catálogo y fichas cuando el admin cambia algo,
// para que una propiedad vendida/oculta desaparezca del sitio de inmediato.
import { supabase } from '@/lib/supabase';

export async function revalidatePublicPages(): Promise<void> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    await fetch('/api/revalidate', {
      method: 'POST',
      headers: { Authorization: `Bearer ${session.access_token}` },
    });
  } catch (e) {
    // No es crítico: sin esto el sitio se actualiza solo en máx. 10 min
    console.warn('No se pudo refrescar el sitio público de inmediato', e);
  }
}
