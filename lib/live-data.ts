import { createClient } from "@supabase/supabase-js";
import {
  BRAND,
  PROJECTS,
  PROJECT_CATEGORIES,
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
  whatsappDisplay: string;
  whatsappUrl: string;
  email: string;
  instagramHandle: string;
  instagramUrl: string;
  footerBio: string;
  copyrightText: string;
  contactHeading: string;
  contactSubtitle: string;
  aboutHeading: string;
  aboutStory1: string;
  aboutStory2: string;
  mission: string;
  vision: string;
  commitments: string[];
}

export interface CustomSectionItem {
  id: string;
  page: "home" | "studio" | "services" | "about" | "contact";
  eyebrow: string;
  title: string;
  body: string;
  image_url?: string | null;
  cta_label?: string | null;
  cta_href?: string | null;
  published: boolean;
  sort_order: number;
}

export async function getLiveProjectCategories(): Promise<string[]> {
  const fallback = PROJECT_CATEGORIES.filter((c) => c !== "All");
  const supabase = getPublicClient();
  if (!supabase) return fallback;

  const { data, error } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "project_categories")
    .maybeSingle();

  if (error || !data?.value || !Array.isArray(data.value)) return fallback;
  const cleaned = (data.value as unknown[])
    .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
    .map((v) => v.trim());
  return cleaned.length > 0 ? cleaned : fallback;
}

export async function getLiveCustomSections(
  page?: CustomSectionItem["page"]
): Promise<CustomSectionItem[]> {
  const supabase = getPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "custom_sections")
    .maybeSingle();

  if (error || !data?.value || !Array.isArray(data.value)) return [];
  return (data.value as CustomSectionItem[])
    .filter((s) => s && s.published && (!page || s.page === page))
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
}

export async function getLiveSiteSettings(): Promise<LiveSiteSettings> {
  const defaults: LiveSiteSettings = {
    name: BRAND.name,
    tagline: BRAND.tagline,
    location: BRAND.location,
    phoneDisplay: BRAND.phoneDisplay,
    phoneRaw: BRAND.phoneRaw,
    whatsappDisplay: BRAND.phoneDisplay,
    whatsappUrl: BRAND.whatsappUrl,
    email: BRAND.email,
    instagramHandle: BRAND.instagramHandle,
    instagramUrl: BRAND.instagramUrl,
    footerBio: `Residential and commercial interior architecture in ${BRAND.location}, shaped around real needs, context and budget.`,
    copyrightText: `© 2026 ${BRAND.name}. All rights reserved.`,
    contactHeading: "Let's create your space.",
    contactSubtitle: `Reach out for residential interiors, commercial spaces, or property broker partnerships in ${BRAND.location}.`,
    aboutHeading: "We believe beautiful spaces should also work beautifully.",
    aboutStory1: `${BRAND.name} is a ${BRAND.location}-based interior design brand creating thoughtful, functional and personalised environments tailored to each client. Creativity and practicality move together—from the first idea to every considered detail.`,
    aboutStory2:
      "Our focus is residential and commercial interiors shaped around real needs, context and budget, using design-led thinking that balances aesthetics, functionality and confident decision-making.",
    mission: "Deliver design solutions that inspire and enhance lifestyles.",
    vision:
      "To be a trusted partner in space transformation across Vadodara and beyond.",
    commitments: [
      "A personalised design approach",
      "Thoughtful space planning",
      "Clear 2D and 3D visualisation",
      "Budget-conscious material guidance",
      "Consistent, straightforward communication",
    ],
  };

  const supabase = getPublicClient();
  if (!supabase) return defaults;

  const { data, error } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "contact")
    .maybeSingle();

  if (error || !data?.value) return defaults;

  const v = data.value as Record<string, unknown>;
  const str = (k: string, fb: string) =>
    typeof v[k] === "string" && (v[k] as string).trim()
      ? (v[k] as string).trim()
      : fb;

  const phoneDisplay = str("phone", defaults.phoneDisplay);
  const phoneDigits = phoneDisplay.replace(/[^0-9]/g, "");
  const phoneRaw = phoneDigits ? `+${phoneDigits}` : defaults.phoneRaw;

  const whatsappDisplay = str("whatsapp", phoneDisplay);
  const waDigits = whatsappDisplay.replace(/[^0-9]/g, "");
  const whatsappUrl = waDigits ? `https://wa.me/${waDigits}` : defaults.whatsappUrl;

  const instagramHandle = str("instagram", defaults.instagramHandle);
  const igClean = instagramHandle.replace(/^@/, "");

  const commitments = Array.isArray(v.commitments)
    ? (v.commitments as unknown[])
        .filter((c): c is string => typeof c === "string" && c.trim().length > 0)
        .map((c) => c.trim())
    : defaults.commitments;

  const studioName = str("name", defaults.name);
  const location = str("location", defaults.location);

  return {
    name: studioName,
    tagline: str("tagline", defaults.tagline),
    location,
    phoneDisplay,
    phoneRaw,
    whatsappDisplay,
    whatsappUrl,
    email: str("email", defaults.email),
    instagramHandle,
    instagramUrl: igClean
      ? `https://instagram.com/${igClean}`
      : defaults.instagramUrl,
    footerBio: str(
      "footerBio",
      `Residential and commercial interior architecture in ${location}, shaped around real needs, context and budget.`
    ),
    copyrightText: str(
      "copyrightText",
      `© 2026 ${studioName}. All rights reserved.`
    ),
    contactHeading: str("contactHeading", defaults.contactHeading),
    contactSubtitle: str(
      "contactSubtitle",
      `Reach out for residential interiors, commercial spaces, or property broker partnerships in ${location}.`
    ),
    aboutHeading: str("aboutHeading", defaults.aboutHeading),
    aboutStory1: str("aboutStory1", defaults.aboutStory1),
    aboutStory2: str("aboutStory2", defaults.aboutStory2),
    mission: str("mission", defaults.mission),
    vision: str("vision", defaults.vision),
    commitments: commitments.length > 0 ? commitments : defaults.commitments,
  };
}
