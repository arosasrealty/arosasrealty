'use client';

// src/app/admin/amenities/page.tsx
// Catálogo de amenidades: agregar, editar y borrar. Lo que está aquí aparece como sugerencia
// en el formulario de cada propiedad.

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { revalidatePublicPages } from '@/lib/revalidateClient';
import {
  canonicalizeAmenity,
  collectCustomAmenities,
  hasAmenity,
  normalizeAmenityKey,
  toAmenityArray,
} from '@/lib/amenities';

interface AmenityRow {
  id: string;
  name: string;
}
interface PropRow {
  id: string;
  amenities: unknown;
}

const sortEs = (a: string, b: string) => a.localeCompare(b, 'es');

const uniqueByKey = (list: string[]): string[] => {
  const seen = new Set<string>();
  return list.filter((a) => {
    const k = normalizeAmenityKey(a);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
};

const formatName = (raw: string) => {
  const clean = raw.replace(/\s+/g, ' ').trim();
  return clean.charAt(0).toUpperCase() + clean.slice(1);
};

export default function AmenitiesAdminPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [items, setItems] = useState<AmenityRow[]>([]);
  const [props, setProps] = useState<PropRow[]>([]);
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState('');
  const [notice, setNotice] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  const load = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      router.push('/admin/login');
      return;
    }
    const [cat, pr] = await Promise.all([
      supabase.from('amenities').select('id, name'),
      supabase.from('properties').select('id, amenities'),
    ]);
    if (cat.error) {
      setLoadError(cat.error.message);
      setLoading(false);
      return;
    }
    setLoadError(null);
    setItems(((cat.data || []) as AmenityRow[]).sort((a, b) => sortEs(a.name, b.name)));
    setProps((pr.data || []) as PropRow[]);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    load();
  }, [load]);

  // Cuántas propiedades usan cada amenidad
  const usage = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of props) {
      new Set(toAmenityArray(p.amenities).map(normalizeAmenityKey)).forEach((k) => m.set(k, (m.get(k) || 0) + 1));
    }
    return m;
  }, [props]);
  const countFor = (name: string) => usage.get(normalizeAmenityKey(name)) ?? 0;
  const usersOf = (name: string) => {
    const key = normalizeAmenityKey(name);
    return props.filter((p) => toAmenityArray(p.amenities).some((a) => normalizeAmenityKey(a) === key));
  };

  const handleAdd = async () => {
    const names = items.map((i) => i.name);
    const name = canonicalizeAmenity(newName, names);
    if (!name) return;
    if (hasAmenity(names, name)) {
      setNotice({ type: 'error', text: `«${name}» ya está en la lista.` });
      return;
    }
    setBusy(true);
    const { error } = await supabase.from('amenities').insert({ name });
    if (error) {
      setNotice({ type: 'error', text: error.code === '23505' ? `«${name}» ya está en la lista.` : error.message });
    } else {
      setNewName('');
      setNotice({ type: 'ok', text: `Se agregó «${name}».` });
      await load();
    }
    setBusy(false);
  };

  const handleSaveEdit = async (item: AmenityRow) => {
    const next = formatName(editingName);
    if (!next) return;
    if (next === item.name) {
      setEditingId(null);
      return;
    }
    const oldKey = normalizeAmenityKey(item.name);
    const newKey = normalizeAmenityKey(next);
    if (newKey !== oldKey && items.some((i) => i.id !== item.id && normalizeAmenityKey(i.name) === newKey)) {
      setNotice({ type: 'error', text: `Ya existe «${next}» en la lista.` });
      return;
    }
    const affected = usersOf(item.name);
    if (
      affected.length > 0 &&
      !confirm(`«${item.name}» se usa en ${affected.length} propiedad(es). Se cambiará a «${next}» en todas ellas. ¿Continuar?`)
    ) {
      return;
    }

    setBusy(true);
    const { error } = await supabase.from('amenities').update({ name: next }).eq('id', item.id);
    if (error) {
      setNotice({ type: 'error', text: error.message });
      setBusy(false);
      return;
    }
    let failed = 0;
    for (const p of affected) {
      const updated = uniqueByKey(toAmenityArray(p.amenities).map((a) => (normalizeAmenityKey(a) === oldKey ? next : a)));
      const { error: e2 } = await supabase.from('properties').update({ amenities: updated }).eq('id', p.id);
      if (e2) failed++;
    }
    if (affected.length > 0) await revalidatePublicPages();
    setEditingId(null);
    setNotice(
      failed
        ? { type: 'error', text: `Se renombró, pero ${failed} propiedad(es) no se pudieron actualizar. Revisa permisos e inténtalo de nuevo.` }
        : { type: 'ok', text: `Se renombró a «${next}»${affected.length ? ` en ${affected.length} propiedad(es)` : ''}.` }
    );
    await load();
    setBusy(false);
  };

  const handleDelete = async (item: AmenityRow) => {
    const affected = usersOf(item.name);
    const msg = `¿Eliminar «${item.name}» de la lista?` + (affected.length ? `\n\nSe usa en ${affected.length} propiedad(es).` : '');
    if (!confirm(msg)) return;
    const removeFromProps =
      affected.length > 0 &&
      confirm(
        `¿Quitarla también de esas ${affected.length} propiedad(es)?\n\nAceptar = quitarla de las propiedades.\nCancelar = solo borrarla de la lista (las propiedades la conservan).`
      );

    setBusy(true);
    const { error } = await supabase.from('amenities').delete().eq('id', item.id);
    if (error) {
      setNotice({ type: 'error', text: error.message });
      setBusy(false);
      return;
    }
    if (removeFromProps) {
      const key = normalizeAmenityKey(item.name);
      for (const p of affected) {
        const updated = toAmenityArray(p.amenities).filter((a) => normalizeAmenityKey(a) !== key);
        await supabase.from('properties').update({ amenities: updated }).eq('id', p.id);
      }
      await revalidatePublicPages();
    }
    setNotice({ type: 'ok', text: `Se eliminó «${item.name}»${removeFromProps ? ' también de las propiedades' : ''}.` });
    await load();
    setBusy(false);
  };

  // Trae al catálogo las amenidades que ya escribiste a mano en tus propiedades
  const handleImport = async () => {
    const missing = collectCustomAmenities(props.map((p) => p.amenities), items.map((i) => i.name));
    if (missing.length === 0) {
      setNotice({ type: 'ok', text: 'No hay amenidades nuevas por importar: todas las de tus propiedades ya están en la lista.' });
      return;
    }
    setBusy(true);
    const { error } = await supabase.from('amenities').insert(missing.map((name) => ({ name })));
    setNotice(
      error
        ? { type: 'error', text: error.message }
        : { type: 'ok', text: `Se importaron ${missing.length} amenidad(es): ${missing.join(', ')}.` }
    );
    await load();
    setBusy(false);
  };

  if (loading) {
    return (
      <div className="flex-1 bg-slate-50 flex items-center justify-center text-xs font-bold text-slate-400 py-24">
        Verificando credenciales...
      </div>
    );
  }

  if (loadError) {
    return (
      <main className="flex-1 bg-slate-50 px-6 py-10">
        <div className="max-w-2xl mx-auto bg-white border border-amber-200 rounded-2xl p-6 space-y-3">
          <h1 className="text-lg font-black text-slate-900">Falta crear el catálogo en Supabase</h1>
          <p className="text-sm text-slate-600">
            Abre Supabase → SQL Editor, pega y ejecuta el contenido del archivo <code className="font-bold">sql/catalogo_amenidades.sql</code> y
            luego recarga esta página.
          </p>
          <p className="text-[11px] text-slate-400">Detalle técnico: {loadError}</p>
          <Link href="/admin" className="inline-block text-xs font-bold text-blue-600 hover:underline">← Volver al panel</Link>
        </div>
      </main>
    );
  }

  const visible = items.filter((i) => normalizeAmenityKey(i.name).includes(normalizeAmenityKey(filter)));

  return (
    <main className="flex-1 bg-slate-50 px-6 py-10">
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <h1 className="text-xl font-black text-slate-900">Catálogo de amenidades</h1>
              <p className="text-xs text-slate-500">Estas opciones aparecen como sugerencia al registrar o editar una propiedad.</p>
            </div>
            <Link href="/admin" className="text-xs font-bold text-slate-600 hover:text-blue-600 transition">← Volver al panel</Link>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={newName}
              maxLength={60}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              placeholder="Nueva amenidad (ej. Cancha de pádel)"
              className="flex-1 text-xs font-medium p-2.5 bg-white rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600"
            />
            <button
              onClick={handleAdd}
              disabled={busy || !newName.trim()}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition"
            >
              Agregar
            </button>
          </div>

          {notice && (
            <p className={`text-xs font-semibold px-3 py-2 rounded-xl border ${notice.type === 'ok' ? 'text-emerald-800 bg-emerald-50 border-emerald-200' : 'text-rose-800 bg-rose-50 border-rose-200'}`}>
              {notice.text}
            </p>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-500">En la lista ({items.length})</h2>
            <div className="flex items-center gap-2">
              {items.length > 8 && (
                <input
                  type="text"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder="Buscar..."
                  className="text-xs p-2 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600"
                />
              )}
              <button
                onClick={handleImport}
                disabled={busy}
                title="Trae a la lista las amenidades que ya escribiste a mano en tus propiedades"
                className="text-[11px] font-bold px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 transition disabled:opacity-50"
              >
                ⬇ Importar las que ya uso
              </button>
            </div>
          </div>

          {visible.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-4">{items.length === 0 ? 'La lista está vacía.' : 'Sin resultados.'}</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {visible.map((item) => {
                const count = countFor(item.name);
                const editing = editingId === item.id;
                return (
                  <li key={item.id} className="py-2.5 flex items-center gap-3 flex-wrap">
                    {editing ? (
                      <input
                        autoFocus
                        type="text"
                        value={editingName}
                        maxLength={60}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveEdit(item);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        className="flex-1 min-w-[160px] text-sm font-semibold p-2 rounded-xl border border-blue-400 focus:outline-none"
                      />
                    ) : (
                      <span className="flex-1 min-w-[160px] text-sm font-semibold text-slate-800">{item.name}</span>
                    )}

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${count ? 'text-slate-600 bg-slate-50 border-slate-200' : 'text-slate-400 bg-white border-dashed border-slate-200'}`}>
                      {count ? `En ${count} propiedad${count === 1 ? '' : 'es'}` : 'Sin uso'}
                    </span>

                    {editing ? (
                      <div className="flex gap-2">
                        <button onClick={() => handleSaveEdit(item)} disabled={busy} className="text-xs font-bold px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50">
                          Guardar
                        </button>
                        <button onClick={() => setEditingId(null)} className="text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700">
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditingId(item.id);
                            setEditingName(item.name);
                            setNotice(null);
                          }}
                          disabled={busy}
                          className="text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-50"
                        >
                          ✏️ Editar
                        </button>
                        <button
                          onClick={() => handleDelete(item)}
                          disabled={busy}
                          className="text-xs font-bold px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 disabled:opacity-50"
                        >
                          🗑
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}
