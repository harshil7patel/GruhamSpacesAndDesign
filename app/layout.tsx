import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import {
  Anton,
  Montserrat,
  Albert_Sans,
  Instrument_Serif,
  Pinyon_Script,
} from "next/font/google";
import "./globals.css";
import { BRAND } from "@/lib/site-data";
import { SterlingGateKineticNavigation } from "@/components/ui/sterling-gate-kinetic-navigation";
import { LiveFooter, LiveNavigation, LiveWhatsApp } from "@/components/LiveChrome";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { SmoothScroll } from "@/components/SmoothScroll";
import { DeferredFluidCursor } from "@/components/DeferredFluidCursor";
import { SitePreloader } from "@/components/SitePreloader";

const anton = Anton({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "800"],
  display: "swap",
});

const pinyonScript = Pinyon_Script({
  variable: "--font-script",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
  preload: false,
});

const albertSans = Albert_Sans({
  variable: "--font-albert-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
});

const SITE_URL = `https://${BRAND.domain}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${BRAND.name} | Residential & Commercial Interiors in ${BRAND.location}`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    `${BRAND.tagline} ${BRAND.name} is an interior design studio in ${BRAND.location} creating bespoke residential and commercial spaces with 2D planning, 3D visualisations, and turnkey execution.`,
  keywords: [
    "interior designer Vadodara",
    "residential interior design Gujarat",
    "commercial interior design",
    "modular kitchen Vadodara",
    "turnkey interior studio",
    "Gruham Spaces and Design",
    "3D interior visualisation",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: BRAND.name,
    title: `${BRAND.name} | Residential & Commercial Interiors`,
    description:
      "Bespoke residential & commercial interior concepts, AutoCAD 2D drawings, 3D visualisations, and turnkey execution.",
    images: [
      {
        url: "/images/showcase/penthouse-living.jpg",
        width: 1200,
        height: 630,
        alt: `${BRAND.name} — Interior Design Studio`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} | Interior Design Studio`,
    description:
      "Thoughtful residential & commercial interiors, space planning, 3D visualisations and turnkey execution.",
    images: ["/images/showcase/penthouse-living.jpg"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#11100d",
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "InteriorDesigner",
  name: BRAND.name,
  description:
    "Residential and commercial interior design studio offering 2D space planning, 3D visualisations, custom furniture, material guidance, and turnkey coordination.",
  url: SITE_URL,
  telephone: BRAND.phoneDisplay,
  email: BRAND.email,
  areaServed: {
    "@type": "Place",
    name: BRAND.location,
  },
  sameAs: [BRAND.instagramUrl],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${anton.variable} ${montserrat.variable} ${albertSans.variable} ${instrumentSerif.variable} ${pinyonScript.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://cdn.21st.dev" crossOrigin="anonymous" />
        <link
          rel="preload"
          as="image"
          href="https://cdn.21st.dev/assets/mirror/95/95c4186c76ab5d51e83e0c8ba312f095ef5d0e01e452a775752bd717fe8a4108.webp"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-[#F5F5F5] text-[#131313]">
        <SitePreloader />
        <DeferredFluidCursor />
        <SmoothScroll>
          <Suspense fallback={<SterlingGateKineticNavigation />}>
            <LiveNavigation />
          </Suspense>
          <main className="flex-1">{children}</main>
          <Suspense fallback={<Footer />}>
            <LiveFooter />
          </Suspense>
          <Suspense fallback={<FloatingWhatsApp />}>
            <LiveWhatsApp />
          </Suspense>
        </SmoothScroll>
      </body>
    </html>
  );
}
