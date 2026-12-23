import type { Metadata } from "next";
import { Suspense } from "react";
import {
  Anton,
  Montserrat,
  Albert_Sans,
  Instrument_Serif,
  Pinyon_Script,
} from "next/font/google";
import "./globals.css";
import { SterlingGateKineticNavigation } from "@/components/ui/sterling-gate-kinetic-navigation";
import { LiveFooter, LiveNavigation, LiveWhatsApp } from "@/components/LiveChrome";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { SmoothScroll } from "@/components/SmoothScroll";
import { FluidCursor } from "@/components/ui/fancy-fluid-cursor";

const anton = Anton({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "800", "900"],
  display: "swap",
});

const pinyonScript = Pinyon_Script({
  variable: "--font-script",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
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

export const metadata: Metadata = {
  title: {
    default: "Gruham Spaces & Design | Residential & Commercial Interiors in Vadodara",
    template: "%s | Gruham Spaces & Design",
  },
  description:
    "Design. Build. Transform. Gruham Spaces & Design is a Vadodara-based interior design studio creating thoughtful residential and commercial spaces.",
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
      </head>
      <body className="min-h-screen flex flex-col bg-[#F5F5F5] text-[#131313]">
        <FluidCursor
          contained={false}
          fluidColors={["#6366f1", "#c6a464", "#818cf8", "#4f46e5"]}
          colorIntensity={0.03}
          splatRadius={0.12}
          densityDissipation={9.5}
          velocityDissipation={3.2}
          className="opacity-35"
          transparent
        />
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
