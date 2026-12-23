import type { Metadata } from "next";
import { Suspense } from "react";
import {
  Anton,
  Montserrat,
  Albert_Sans,
  Pinyon_Script,
} from "next/font/google";
import "./globals.css";
import { SterlingGateKineticNavigation } from "@/components/ui/sterling-gate-kinetic-navigation";
import { LiveFooter, LiveWhatsApp } from "@/components/LiveChrome";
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
      className={`${anton.variable} ${montserrat.variable} ${albertSans.variable} ${pinyonScript.variable}`}
    >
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
          <SterlingGateKineticNavigation />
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
