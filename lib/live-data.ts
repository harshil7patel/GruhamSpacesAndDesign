import { createClient } from "@supabase/supabase-js";
import {
  BRAND,
  PROJECTS,
  SERVICES,
  ProjectCategory,
  ProjectItem,
  ProjectStatus,
  ServiceItem,
} from "@/lib/site-data";

function getPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

const UNIQUE_BY_SLUG: Record<string, string> = {
  "living-room-transformation": "/images/studio/hero-lounge.jpg",
  "modular-kitchen-transformation": "/images/studio/hero-kitchen.jpg",
  "warm-contemporary-living": "/images/studio/living-warm-real.jpg",
  "modern-minimal-living": "/images/studio/living-minimal.jpg",
  "wood-neutral-living": "/images/studio/living-wood-neutral.jpg",
  "l-shaped-modular-kitchen": "/images/studio/kitchen-l-shaped.jpg",
  "u-shaped-modular-kitchen": "/images/studio/kitchen-u-shaped.jpg",
  "master-bedroom-suite": "/images/studio/bedroom-sanctuary.jpg",
  "guest-bedroom-concept": "/images/studio/bedroom-guest.jpg",
  "hinged-wardrobe-system": "/images/studio/wardrobe-hinged.jpg",
  "walk-in-wardrobe-concept": "/images/studio/wardrobe-atelier.jpg",
  "stone-panel-tv-unit": "/images/studio/tv-architectural.jpg",
  "office-reception-concept": "/images/studio/commercial-atelier.jpg",
};

const STUDIO_BY_CATEGORY: Record<ProjectCategory, string> = {
  Living: "/images/studio/living-warm-real.jpg",
  Kitchen: "/images/studio/hero-kitchen.jpg",
  Bedroom: "/images/studio/bedroom-sanctuary.jpg",
  Wardrobe: "/images/studio/wardrobe-atelier.jpg",
  "TV unit": "/images/studio/tv-architectural.jpg",
  Commercial: "/images/studio/commercial-atelier.jpg",
};

function mapProjectRow(row: Record<string, unknown>): ProjectItem {
  const category = row.category as ProjectCategory;
  const slug = String(row.slug ?? "");
  const rawImg = String(row.image_url ?? "");
  const isLegacyPdfImage = !rawImg || rawImg.startsWith("/images/concepts/");
  const resolvedImage = isLegacyPdfImage
    ? UNIQUE_BY_SLUG[slug] ??
      STUDIO_BY_CATEGORY[category] ??
      "/images/studio/hero-lounge.jpg"
    : rawImg;

  return {
    slug,
    title: String(row.title ?? ""),
    category,
    status: row.status as ProjectStatus,
    summary: String(row.summary ?? ""),
    description: String(row.description ?? ""),
    highlights: Array.isArray(row.highlights) ? (row.highlights as string[]) : [],
    image: resolvedImage,
    galleryImages: Array.isArray(row.gallery_images)
      ? (row.gallery_images as string[])
      : [],
    beforeImage:
      slug === "living-room-transformation"
        ? "/images/studio/real-living-before.jpg"
        : slug === "modular-kitchen-transformation"
          ? "/images/studio/compare-kitchen-before.jpg"
          : (row.before_image_url as string | null) ?? undefined,
    afterImage:
      slug === "living-room-transformation"
        ? "/images/studio/real-living-after.jpg"
        : slug === "modular-kitchen-transformation"
          ? "/images/studio/compare-kitchen-after.jpg"
          : (row.after_image_url as string | null) ?? undefined,
    beforeCaption: (row.before_caption as string | null) ?? undefined,
    afterCaption: (row.after_caption as string | null) ?? undefined,
    featured: Boolean(row.featured),
  };
}

export async function getLiveDbProjectsOnly(): Promise<ProjectItem[]> {
  const supabase = getPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data.map((row) => mapProjectRow(row as Record<string, unknown>));
}

export async function getLiveProjectBySlug(
  slug: string
): Promise<ProjectItem | null> {
  const supabase = getPublicClient();
  if (supabase) {
    const { data } = await supabase
      .from("projects")
      .select("*")
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle();

    if (data) return mapProjectRow(data as Record<string, unknown>);
  }

  return PROJECTS.find((p) => p.slug === slug) ?? null;
}

export async function getLiveProjects(): Promise<ProjectItem[]> {
  const dbProjects = await getLiveDbProjectsOnly();
  if (dbProjects.length === 0) return PROJECTS;
  return dbProjects;
}

export async function getLiveServices(): Promise<ServiceItem[]> {
  const supabase = getPublicClient();
  if (!supabase) return SERVICES;

  const { data, error } = await supabase
    .from("services")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true });

  if (error || !data || data.length === 0) {
    return SERVICES;
  }

  return data.map((row) => ({
    number: row.number,
    title: row.title,
    summary: row.summary,
    details: Array.isArray(row.details) ? row.details : [],
  }));
}

export interface LiveSiteSettings {
  name: string;
  tagline: string;
  location: string;
  phoneDisplay: string;
  phoneRaw: string;
  whatsappUrl: string;
  email: string;
  instagramHandle: string;
  instagramUrl: string;
  mission: string;
  vision: string;
}

export async function getLiveSiteSettings(): Promise<LiveSiteSettings> {
  const defaults: LiveSiteSettings = {
    name: BRAND.name,
    tagline: BRAND.tagline,
    location: BRAND.location,
    phoneDisplay: BRAND.phoneDisplay,
    phoneRaw: BRAND.phoneRaw,
    whatsappUrl: BRAND.whatsappUrl,
    email: BRAND.email,
    instagramHandle: BRAND.instagramHandle,
    instagramUrl: BRAND.instagramUrl,
    mission: "Deliver design solutions that inspire and enhance lifestyles.",
    vision:
      "To be a trusted partner in space transformation across Vadodara and beyond.",
  };

  const supabase = getPublicClient();
  if (!supabase) return defaults;

  const { data, error } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "contact")
    .maybeSingle();

  if (error || !data?.value) return defaults;

  const v = data.value as Record<string, string>;
  const phoneDisplay = v.phone || defaults.phoneDisplay;
  const digits = phoneDisplay.replace(/[^0-9]/g, "");
  const phoneRaw = digits ? `+${digits}` : defaults.phoneRaw;
  const whatsappUrl = digits ? `https://wa.me/${digits}` : defaults.whatsappUrl;
  const instagramHandle = v.instagram || defaults.instagramHandle;
  const igClean = instagramHandle.replace(/^@/, "");

  return {
    name: BRAND.name,
    tagline: v.tagline || defaults.tagline,
    location: v.location || defaults.location,
    phoneDisplay,
    phoneRaw,
    whatsappUrl,
    email: v.email || defaults.email,
    instagramHandle,
    instagramUrl: igClean
      ? `https://instagram.com/${igClean}`
      : defaults.instagramUrl,
    mission: v.mission || defaults.mission,
    vision: v.vision || defaults.vision,
  };
}
