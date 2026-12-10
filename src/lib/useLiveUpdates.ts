// src/lib/useLiveUpdates.ts
// Avisos en tiempo real (Supabase Realtime · Broadcast).
// El admin envía "properties-changed" cuando guarda/cambia/elimina una propiedad;
// quien esté viendo el sitio recibe el aviso y refresca su lista sin recargar la página.
'use client';

import { useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';

export const LIVE_CHANNEL = 'public-properties';
export const LIVE_EVENT = 'properties-changed';

export function useLiveUpdates(onChange: () => void) {
  const callback = useRef(onChange);
  useEffect(() => {
    callback.current = onChange;
  });

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    // Pequeño retraso aleatorio: si hay muchos visitantes, no consultan todos en el mismo instante
    const fire = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => callback.current(), 150 + Math.random() * 1200);
    };

    const channel = supabase
      .channel(LIVE_CHANNEL)
      .on('broadcast', { event: LIVE_EVENT }, fire)
      .subscribe();

    // Red de seguridad: al volver a la pestaña, también se actualiza
    const onVisible = () => {
      if (document.visibilityState === 'visible') fire();
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      if (timer) clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
      supabase.removeChannel(channel);
    };
  }, []);
}
