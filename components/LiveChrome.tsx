import { connection } from "next/server";
import { getLiveSiteSettings } from "@/lib/live-data";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { SterlingGateKineticNavigation } from "@/components/ui/sterling-gate-kinetic-navigation";

export async function LiveNavigation() {
  await connection();
  const settings = await getLiveSiteSettings();
  return (
    <SterlingGateKineticNavigation
      tagline={settings.tagline}
      phoneDisplay={settings.phoneDisplay}
      phoneRaw={settings.phoneRaw}
    />
  );
}

export async function LiveFooter() {
  await connection();
  const settings = await getLiveSiteSettings();
  return <Footer settings={settings} />;
}

export async function LiveWhatsApp() {
  await connection();
  const settings = await getLiveSiteSettings();
  return <FloatingWhatsApp whatsappUrl={settings.whatsappUrl} />;
}
