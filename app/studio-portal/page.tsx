import type { Metadata } from "next";
import { AdminPortalClient } from "@/components/AdminPortalClient";

export const metadata: Metadata = {
  title: "Studio Portal",
  robots: {
    index: false,
    follow: false,
  },
};

export default function StudioPortalPage() {
  return (
    <div className="studio-portal-wood min-h-screen pt-28 sm:pt-36 pb-24 px-4 sm:px-6 text-[#F5F4F0]">
      <AdminPortalClient />
    </div>
  );
}
