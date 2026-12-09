// src/app/api/revalidate/route.ts
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { supabase } from '@/lib/supabase';

export async function POST(req: Request) {
  // Solo usuarios con sesión válida de Supabase (el admin) pueden disparar el refresco
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });

  revalidatePath('/');
  revalidatePath('/catalogue');
  revalidatePath('/properties/[id]', 'page');
  return NextResponse.json({ ok: true });
}
