import { connection } from "next/server";
import { getLiveSiteSettings } from "@/lib/live-data";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";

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
