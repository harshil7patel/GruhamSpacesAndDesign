import type { Metadata } from "next";
import {
  Anton,
  Montserrat,
  Albert_Sans,
} from "next/font/google";
import "./globals.css";
import { SterlingGateKineticNavigation } from "@/components/ui/sterling-gate-kinetic-navigation";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { SmoothScroll } from "@/components/SmoothScroll";

const anton = Anton({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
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
      className={`${anton.variable} ${montserrat.variable} ${albertSans.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-[#F5F4F0] text-[#141210]">
        <SmoothScroll>
          <SterlingGateKineticNavigation />
          <main className="flex-1">{children}</main>
          <Footer />
          <FloatingWhatsApp />
        </SmoothScroll>
      </body>
    </html>
  );
}
