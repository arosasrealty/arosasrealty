// src/lib/revalidateClient.ts
// Se llama desde el admin cada vez que cambia algo visible en el sitio:
//  1) refresca en el servidor home, catálogo y fichas (para quien entre de nuevo)
//  2) avisa en tiempo real a quien ya tiene el sitio abierto (para que no tenga que recargar)
import { supabase } from '@/lib/supabase';
import { LIVE_CHANNEL, LIVE_EVENT } from '@/lib/useLiveUpdates';

async function notifyLiveVisitors(): Promise<void> {
  const channel = supabase.channel(LIVE_CHANNEL);
  try {
    await new Promise<void>((resolve) => {
      const giveUp = setTimeout(resolve, 3000);
      channel.subscribe((status) => {
        if (status === 'SUBSCRIBED' || status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          clearTimeout(giveUp);
          resolve();
        }
      });
    });
    await channel.send({ type: 'broadcast', event: LIVE_EVENT, payload: { at: Date.now() } });
  } finally {
    supabase.removeChannel(channel);
  }
}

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

  // Aviso en vivo (después de refrescar el servidor, para que las fichas ya salgan actualizadas)
  try {
    await notifyLiveVisitors();
  } catch (e) {
    console.warn('No se pudo enviar el aviso en tiempo real', e);
  }
}
