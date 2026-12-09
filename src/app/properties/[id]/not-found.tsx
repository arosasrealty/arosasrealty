// src/app/properties/[id]/not-found.tsx
// Se muestra cuando la propiedad no existe o ya no está disponible al público.
import Link from 'next/link';

export default function PropertyNotFound() {
  return (
    <main className="flex-1 flex items-center justify-center bg-slate-50 px-6 py-24">
      <div className="max-w-md text-center space-y-4">
        <p className="text-5xl">🏠</p>
        <h1 className="text-2xl font-black text-slate-900">Esta propiedad ya no está disponible</h1>
        <p className="text-sm text-slate-500">
          Puede haberse vendido, rentado o retirado del catálogo. Revisa las propiedades que sí están disponibles.
        </p>
        <Link
          href="/catalogue"
          className="inline-block bg-[#0F2238] hover:bg-[#16314f] text-white text-xs font-bold px-5 py-3 rounded-xl transition"
        >
          Ver catálogo disponible
        </Link>
      </div>
    </main>
  );
}
