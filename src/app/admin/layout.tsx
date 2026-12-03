// src/app/admin/layout.tsx
// El panel administrativo nunca debe aparecer en buscadores.
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Panel administrativo',
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
