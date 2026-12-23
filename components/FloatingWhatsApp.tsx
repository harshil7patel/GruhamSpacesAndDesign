import { MessageCircle } from "lucide-react";
import { BRAND } from "@/lib/site-data";

export function FloatingWhatsApp({ whatsappUrl }: { whatsappUrl?: string }) {
  const message = encodeURIComponent(
    "Hello Gruham Spaces & Design, I would like to discuss an interior design project."
  );

  const base = whatsappUrl || BRAND.whatsappUrl;

  return (
    <a
      href={`${base}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#131313]/55 backdrop-blur-xl text-[#F5F5F5] pl-4 pr-5 py-3 shadow-2xl border border-white/20 hover:bg-[#6366F1]/80 hover:border-[#6366F1] transition-colors"
    >
      <MessageCircle className="w-4 h-4 text-[#C6A464]" />
      <span className="text-[11px] tracking-[0.16em] uppercase font-medium">
        WhatsApp
      </span>
    </a>
  );
}
