export const BRAND = {
  name: "Gruham Spaces & Design",
  tagline: "Design. Build. Transform.",
  location: "Vadodara, Gujarat",
  domain: "rushitainteriors.in",
  phoneDisplay: "+91 63537 45922",
  phoneRaw: "+916353745922",
  whatsappUrl: "https://wa.me/916353745922",
  email: "rushitainteriors@gmail.com",
  instagramHandle: "@Rushita_interiors",
  instagramUrl: "https://instagram.com/Rushita_interiors",
  logoPath: "/assets/logo.png",
};

export type ProjectCategory =
  | "Living"
  | "Kitchen"
  | "Bedroom"
  | "Wardrobe"
  | "TV unit"
  | "Commercial";

export type ProjectStatus = "Design concept" | "Completed project";

export interface ProjectItem {
  slug: string;
  title: string;
  category: ProjectCategory;
  status: ProjectStatus;
  summary: string;
  description: string;
  highlights: string[];
  image: string;
  galleryImages?: string[];
  beforeImage?: string;
  afterImage?: string;
  beforeCaption?: string;
  afterCaption?: string;
  featured?: boolean;
}

export const PROJECT_CATEGORIES: Array<"All" | ProjectCategory> = [
  "All",
  "Living",
  "Kitchen",
  "Bedroom",
  "Wardrobe",
  "TV unit",
  "Commercial",
];

export const PROJECTS: ProjectItem[] = [
  {
    slug: "living-room-transformation",
    title: "Living Room Transformation",
    category: "Living",
    status: "Design concept",
    summary:
      "A composed seating plan, integrated TV storage and layered warmth from a neutral shell.",
    description:
      "Concept visualisation showing how an under-defined living room shell with limited storage and unresolved circulation can be transformed into an inviting, balanced living space.",
    highlights: [
      "Composed seating layout with clear circulation",
      "Integrated full-height TV wall and concealed storage",
      "Warm wood tones, soft drapery and layered lighting",
    ],
    image: "/images/studio/hero-lounge.jpg",
    beforeImage: "/images/studio/real-living-before.jpg",
    afterImage: "/images/studio/real-living-after.jpg",
    beforeCaption:
      "A neutral shell with limited storage, no focal point and unresolved circulation.",
    afterCaption:
      "A composed seating plan, integrated TV storage and layered warmth.",
    featured: true,
  },
  {
    slug: "modular-kitchen-transformation",
    title: "Modular Kitchen Transformation",
    category: "Kitchen",
    status: "Design concept",
    summary:
      "A continuous work triangle with deep drawers, tall storage and durable finishes.",
    description:
      "Concept visualisation transforming an underused kitchen footprint with fragmented work surfaces into an efficient, clutter-free modular kitchen.",
    highlights: [
      "Continuous work triangle for effortless daily prep",
      "Deep drawers, tall pantry units and under-cabinet lighting",
      "Durable, easy-to-maintain surface finishes",
    ],
    image: "/images/studio/hero-kitchen.jpg",
    beforeImage: "/images/studio/compare-kitchen-before.jpg",
    afterImage: "/images/studio/compare-kitchen-after.jpg",
    beforeCaption:
      "An underused footprint with fragmented work surfaces and limited organisation.",
    afterCaption:
      "A continuous work triangle with drawers, tall storage and durable finishes.",
    featured: true,
  },
  {
    slug: "warm-contemporary-living",
    title: "Warm Contemporary Living",
    category: "Living",
    status: "Design concept",
    summary: "Inviting seating, layered focal wall and concealed storage.",
    description:
      "A calm residential living room concept balancing sculptural curves, warm wood joinery and diffused natural light.",
    highlights: [
      "Inviting curved seating arrangement",
      "Layered focal wall with subtle texture",
      "Concealed storage for a neat everyday look",
    ],
    image: "/images/studio/living-warm-real.jpg",
    featured: true,
  },
  {
    slug: "modern-minimal-living",
    title: "Modern Minimal Living",
    category: "Living",
    status: "Design concept",
    summary: "Clear circulation, floating console and restrained lighting.",
    description:
      "A quiet, uncluttered living concept focused on open movement, clean lines and soft ambient illumination.",
    highlights: [
      "Clear circulation across living and dining zones",
      "Floating console for visual lightness",
      "Restrained architectural lighting",
    ],
    image: "/images/studio/living-minimal.jpg",
  },
  {
    slug: "wood-neutral-living",
    title: "Wood & Neutral Living",
    category: "Living",
    status: "Design concept",
    summary: "Tactile joinery, balanced proportions and soft ambient glow.",
    description:
      "Warm timber tones paired with neutral upholstery and thoughtful proportions for an enduring family space.",
    highlights: [
      "Tactile wood joinery",
      "Balanced furniture proportions",
      "Soft ambient cove and accent glow",
    ],
    image: "/images/studio/living-wood-neutral.jpg",
  },
  {
    slug: "l-shaped-modular-kitchen",
    title: "L-Shaped Modular Kitchen",
    category: "Kitchen",
    status: "Design concept",
    summary: "Flexible corners and a generous prep run for daily cooking.",
    description:
      "An L-shaped modular kitchen concept designed to keep corners functional while opening up floor space.",
    highlights: [
      "Flexible corner storage solutions",
      "Generous continuous prep counter",
      "Clean, durable laminate and stone surfaces",
    ],
    image: "/images/studio/kitchen-l-shaped.jpg",
  },
  {
    slug: "u-shaped-modular-kitchen",
    title: "U-Shaped Modular Kitchen",
    category: "Kitchen",
    status: "Design concept",
    summary: "Maximum counter area with integrated tall storage units.",
    description:
      "A U-shaped kitchen concept offering wrap-around work surfaces and organised tall storage.",
    highlights: [
      "Maximum continuous countertop area",
      "Integrated tall pantry and oven units",
      "Balanced task and ambient lighting",
    ],
    image: "/images/studio/kitchen-u-shaped.jpg",
  },
  {
    slug: "master-bedroom-suite",
    title: "Master Bedroom Suite",
    category: "Bedroom",
    status: "Design concept",
    summary: "Calm symmetry, tactile headboard and everyday storage.",
    description:
      "A restful master bedroom concept shaped around comfort-led layouts, soft textures and quiet storage.",
    highlights: [
      "Calm symmetry and balanced bedside lighting",
      "Tactile upholstered headboard",
      "Integrated everyday storage without visual clutter",
    ],
    image: "/images/studio/bedroom-sanctuary.jpg",
    featured: true,
  },
  {
    slug: "guest-bedroom-concept",
    title: "Guest Bedroom Concept",
    category: "Bedroom",
    status: "Design concept",
    summary: "Flexible comfort with a light visual footprint.",
    description:
      "A welcoming guest bedroom concept designed to feel airy, adaptable and calm.",
    highlights: [
      "Light visual footprint for compact rooms",
      "Warm neutral palette",
      "Practical wardrobe and study/vanity nook",
    ],
    image: "/images/studio/bedroom-guest.jpg",
  },
  {
    slug: "hinged-wardrobe-system",
    title: "Hinged Wardrobe System",
    category: "Wardrobe",
    status: "Design concept",
    summary: "Full visibility with tailored internal organisation.",
    description:
      "Custom hinged wardrobe concept offering full access to every compartment and clean vertical lines.",
    highlights: [
      "Full door opening for complete visibility",
      "Tailored internal drawers, hanging and shelving",
      "Refined handle profiles and durable laminates",
    ],
    image: "/images/studio/wardrobe-hinged.jpg",
  },
  {
    slug: "walk-in-wardrobe-concept",
    title: "Walk-In Wardrobe",
    category: "Wardrobe",
    status: "Design concept",
    summary: "Zoned dressing space with open and closed storage.",
    description:
      "A dedicated walk-in dressing concept combining glass-front displays, closed drawers and soft lighting.",
    highlights: [
      "Zoned dressing and accessory drawers",
      "Warm integrated shelf lighting",
      "Balanced open and closed storage",
    ],
    image: "/images/studio/wardrobe-atelier.jpg",
  },
  {
    slug: "stone-panel-tv-unit",
    title: "Stone-Look Panel TV Unit",
    category: "TV unit",
    status: "Design concept",
    summary: "Quiet stone texture with balanced architectural scale.",
    description:
      "A refined media wall concept pairing stone-look panelling with warm side shelving.",
    highlights: [
      "Quiet stone-look focal texture",
      "Balanced scale for larger living rooms",
      "Soft backlit display niches",
    ],
    image: "/images/studio/tv-architectural.jpg",
  },
  {
    slug: "office-reception-concept",
    title: "Office Reception & Workspace",
    category: "Commercial",
    status: "Design concept",
    summary: "Efficient welcome, clear circulation and discreet storage.",
    description:
      "A commercial office concept designed for focused flexibility, a confident first impression and practical daily workflow.",
    highlights: [
      "Efficient reception and visitor welcome",
      "Discreet filing and utility storage",
      "Clear circulation for teams and guests",
    ],
    image: "/images/studio/commercial-atelier.jpg",
    featured: true,
  },
];

export interface ServiceItem {
  number: string;
  title: string;
  summary: string;
  details: string[];
}

export const SERVICES: ServiceItem[] = [
  {
    number: "01",
    title: "Residential Interiors",
    summary:
      "Complete home interiors shaped around your daily routines, comfort and budget.",
    details: [
      "Living, dining & media spaces",
      "Bedrooms, wardrobes & storage",
      "Modular kitchens, ceilings & lighting",
    ],
  },
  {
    number: "02",
    title: "Commercial Interiors",
    summary:
      "Adaptable design responses shaped around brand, customer journey and operational needs.",
    details: [
      "Offices & showrooms",
      "Salons & clinics",
      "Cafés & restaurants",
    ],
  },
  {
    number: "03",
    title: "2D & 3D Visualisation",
    summary:
      "Clear drawings and realistic 3D renders so you can see every space before work begins.",
    details: [
      "AutoCAD 2D drawings",
      "3D visualisation & rendering",
      "Working drawings where applicable",
    ],
  },
  {
    number: "04",
    title: "Space Planning",
    summary:
      "Thoughtful flow, furniture placement and practical zoning for every square foot.",
    details: [
      "Personalised furniture layouts",
      "Efficient circulation & zoning",
      "Practical storage integration",
    ],
  },
  {
    number: "05",
    title: "Custom Furniture",
    summary:
      "Made-to-measure pieces tailored to room dimensions, ergonomics and storage habits.",
    details: [
      "TV units & feature walls",
      "Hinged, sliding & walk-in wardrobes",
      "Bespoke storage & joinery elements",
    ],
  },
  {
    number: "06",
    title: "Material Guidance",
    summary:
      "Budget-conscious guidance on coordinated surfaces, hardware, lighting and fabrics.",
    details: [
      "Substrates: Plywood, MDF & HDHMR",
      "Finishes: Laminates, veneer & acrylic",
      "Hardware, stone, tile, glass, fabrics & lighting",
    ],
  },
  {
    number: "07",
    title: "Estimation & Quotation Support",
    summary:
      "Open budget discussions with defined deliverables and item-wise estimates.",
    details: [
      "Defined scope & item-wise estimates",
      "Clear material specifications & exclusions",
      "Transparent milestone overview",
    ],
  },
  {
    number: "08",
    title: "Project Coordination",
    summary:
      "Drawings, specifications and site-aligned design guidance from concept to handover.",
    details: [
      "As per agreed scope",
      "Documented stage approvals",
      "Consistent, straightforward communication",
    ],
  },
];

export const PROCESS_STEPS = [
  { step: "01", title: "Consult & listen", desc: "Understand your space, needs, style and budget." },
  { step: "02", title: "Measure & plan", desc: "Site measurements, zoning and practical layouts." },
  { step: "03", title: "Develop 2D + 3D", desc: "AutoCAD drawings and 3D concept visualisations." },
  { step: "04", title: "Select & estimate", desc: "Material guidance and transparent item-wise estimates." },
  { step: "05", title: "Review & approve", desc: "Feedback, refinements and documented sign-off." },
  { step: "06", title: "Coordinate execution", desc: "Working drawings and site-aligned guidance." },
  { step: "07", title: "Handover", desc: "Final walkthrough and after-sales support as agreed." },
];

export const VALUES = [
  { number: "01", title: "Creativity", desc: "Thoughtful, original design solutions tailored to each space." },
  { number: "02", title: "Functionality", desc: "Practical layouts where beauty works effortlessly in daily life." },
  { number: "03", title: "Transparency", desc: "Open budget discussions, clear scopes and documented approvals." },
  { number: "04", title: "Quality Consciousness", desc: "Careful attention to substrates, finishes, hardware and detailing." },
  { number: "05", title: "Customer Focus", desc: "Active listening and consistent communication at every stage." },
];
