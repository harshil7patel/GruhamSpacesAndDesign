import { Suspense } from "react";
import type { Metadata } from "next";
import { StudioKineticClient } from "@/components/StudioKineticClient";
import { CustomSectionsBlock } from "@/components/CustomSectionsBlock";

export const metadata: Metadata = {
  title: "Studio",
  description:
    "Design philosophy, 7-step process, materials guidance, and how Gruham Spaces & Design works with clients in Vadodara.",
};

export default function StudioPage() {
  return (
    <>
      <StudioKineticClient />
      <Suspense fallback={null}>
        <CustomSectionsBlock page="studio" />
      </Suspense>
    </>
  );
}
