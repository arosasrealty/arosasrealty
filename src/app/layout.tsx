import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { SITE_URL } from '@/lib/property';
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // Base para resolver URLs relativas (canonical, Open Graph, imágenes)
  metadataBase: new URL(SITE_URL),
  title: {
    default: "AROSAS REALTY | Perfilamiento Inmobiliario",
    template: "%s | Arosas Realty",
  },
  description: "Broker de Bienes Raíces, conectamos propietarios serios con compradores validados mediante un análisis técnico y financiero previo.",
  applicationName: "Arosas Realty",
  keywords: ["bienes raíces", "broker inmobiliario", "venta de casas", "renta de departamentos", "Ciudad de México", "Arosas Realty"],
  openGraph: {
    type: "website",
    locale: "es_MX",
    siteName: "Arosas Realty",
    title: "AROSAS REALTY | Perfilamiento Inmobiliario",
    description: "Conectamos propietarios serios con compradores validados mediante un análisis técnico y financiero previo.",
    url: "/",
    images: [{ url: "/arl_real-state_logo.png", alt: "Arosas Realty" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "AROSAS REALTY | Perfilamiento Inmobiliario",
    description: "Conectamos propietarios serios con compradores validados.",
    images: ["/arl_real-state_logo.png"],
  },
  robots: { index: true, follow: true },
  icons: {
    icon: '/icon.svg',
  },
};

// Datos de la empresa para Google (resultado enriquecido / panel de conocimiento)
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  name: "Arosas Realty",
  url: SITE_URL,
  logo: `${SITE_URL}/arl_real-state_logo.png`,
  image: `${SITE_URL}/arl_real-state_logo.png`,
  email: "contacto@arosasrealty.com",
  telephone: "+525544857098",
  areaServed: "México",
  address: { "@type": "PostalAddress", addressCountry: "MX" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        {/* Header Global */}
        <Header />
        {children}
        {/* Footer Global */}
        <Footer />
      </body>
    </html>
  );
}
