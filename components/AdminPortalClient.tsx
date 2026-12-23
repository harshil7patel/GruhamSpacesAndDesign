"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Reorder, useDragControls } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { FloatingGlassBox } from "@/components/FloatingGlassBox";
import { SpringPillTabs } from "@/components/SpringPillTabs";
import {
  EnquiriesCrmTab,
  type EnquiryPatch,
  type EnquiryRow,
  type NewManualEnquiryInput,
} from "@/components/EnquiriesCrmTab";
import type { CustomSectionItem } from "@/lib/live-data";
import {
  BRAND,
  PROJECTS,
  PROJECT_CATEGORIES,
  SERVICES,
  ProjectCategory,
  ProjectStatus,
} from "@/lib/site-data";
import {
  ArrowUpToLine,
  ExternalLink,
  Eye,
  EyeOff,
  FolderKanban,
  GripVertical,
  Layers,
  LayoutTemplate,
  Lock,
  LogOut,
  Mail,
  Pencil,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
  Users,
} from "lucide-react";

type AdminTab =
  | "projects"
  | "services"
  | "sections"
  | "settings"
  | "enquiries"
  | "admins";

interface ProjectRow {
  id: string;
  slug: string;
  title: string;
  category: ProjectCategory;
  status: ProjectStatus;
  summary: string;
  description: string;
  highlights: string[];
  image_url: string;
  gallery_images?: string[];
  before_image_url: string | null;
  after_image_url: string | null;
  before_caption: string | null;
  after_caption: string | null;
  featured: boolean;
  published: boolean;
  sort_order: number;
}

interface ServiceRow {
  id: string;
  number: string;
  title: string;
  summary: string;
  details: string[];
  sort_order: number;
  published: boolean;
}

interface AdminUserRow {
  user_id: string;
  email: string;
  created_at: string;
}

const ENQUIRY_CRM_STORAGE_KEY = "gruham_enquiry_crm_fallback_v1";

function readLocalCrmMap(): Record<string, EnquiryPatch> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(ENQUIRY_CRM_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, EnquiryPatch>) : {};
  } catch {
    return {};
  }
}

function writeLocalCrmPatch(id: string, patch: EnquiryPatch) {
  if (typeof window === "undefined") return;
  try {
    const map = readLocalCrmMap();
    map[id] = { ...(map[id] ?? {}), ...patch };
    window.localStorage.setItem(ENQUIRY_CRM_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

function HandleReorderItem<T>({
  value,
  onDragEnd,
  children,
}: {
  value: T;
  onDragEnd: () => void;
  children: (startDrag: (e: React.PointerEvent) => void) => ReactNode;
}) {
  const controls = useDragControls();
  return (
    <Reorder.Item
      value={value}
      dragListener={false}
      dragControls={controls}
      whileDrag={{
        scale: 1.015,
        boxShadow: "0 18px 38px rgba(0,0,0,0.45)",
        backgroundColor: "rgba(28, 21, 16, 0.96)",
      }}
      onDragEnd={onDragEnd}
      className="rounded-2xl bg-white/[0.04] border border-white/12 px-3.5 sm:px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 select-none hover:border-[#818CF8]/45 transition-colors"
    >
      {children((e) => controls.start(e))}
    </Reorder.Item>
  );
}

const DEFAULT_CATEGORIES = PROJECT_CATEGORIES.filter(
  (c): c is ProjectCategory => c !== "All"
);

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function AdminPortalClient() {
  const [supabase] = useState(() => createClient());
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>("projects");
  const [notice, setNotice] = useState<string | null>(null);

  // Data state
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const projectsOrderRef = useRef<ProjectRow[]>([]);
  projectsOrderRef.current = projects;
  const [services, setServices] = useState<ServiceRow[]>([]);
  const servicesOrderRef = useRef<ServiceRow[]>([]);
  servicesOrderRef.current = services;
  const [enquiries, setEnquiries] = useState<EnquiryRow[]>([]);
  const [crmSchemaNeedsUpgrade, setCrmSchemaNeedsUpgrade] = useState(false);
  const [admins, setAdmins] = useState<AdminUserRow[]>([]);
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [addingAdmin, setAddingAdmin] = useState(false);

  // Search & filters
  const [projectSearch, setProjectSearch] = useState("");
  const [projectFilterCat, setProjectFilterCat] = useState<string>("All");

  // Project form state
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [pTitle, setPTitle] = useState("");
  const [pSlug, setPSlug] = useState("");
  const [pCategory, setPCategory] = useState<ProjectCategory>("Living");
  const [pStatus, setPStatus] = useState<ProjectStatus>("Design concept");
  const [pSummary, setPSummary] = useState("");
  const [pDescription, setPDescription] = useState("");
  const [pHighlights, setPHighlights] = useState("");
  const [pImageUrl, setPImageUrl] = useState("");
  const [pGalleryImages, setPGalleryImages] = useState<string[]>([]);
  const [pBeforeUrl, setPBeforeUrl] = useState("");
  const [pAfterUrl, setPAfterUrl] = useState("");
  const [pFeatured, setPFeatured] = useState(false);
  const [pPublished, setPPublished] = useState(true);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [savingProject, setSavingProject] = useState(false);
  const [projectFormError, setProjectFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Service form state
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [sNumber, setSNumber] = useState("");
  const [sTitle, setSTitle] = useState("");
  const [sSummary, setSSummary] = useState("");
  const [sDetails, setSDetails] = useState("");
  const [savingService, setSavingService] = useState(false);

  // Site Settings state (Brand, Footer, Contact Us & About Us)
  const [siteName, setSiteName] = useState(BRAND.name);
  const [siteTagline, setSiteTagline] = useState(BRAND.tagline);
  const [siteLocation, setSiteLocation] = useState(BRAND.location);
  const [sitePhone, setSitePhone] = useState(BRAND.phoneDisplay);
  const [siteWhatsapp, setSiteWhatsapp] = useState(BRAND.phoneDisplay);
  const [siteEmail, setSiteEmail] = useState(BRAND.email);
  const [siteInstagram, setSiteInstagram] = useState(BRAND.instagramHandle);
  const [siteFooterBio, setSiteFooterBio] = useState(
    `Residential and commercial interior architecture in ${BRAND.location}, shaped around real needs, context and budget.`
  );
  const [siteCopyright, setSiteCopyright] = useState(
    `© 2026 ${BRAND.name}`
  );
  const [siteContactHeading, setSiteContactHeading] = useState(
    "Let's create your space."
  );
  const [siteContactSubtitle, setSiteContactSubtitle] = useState(
    `Reach out for residential interiors, commercial spaces, or property broker partnerships in ${BRAND.location}.`
  );
  const [siteAboutHeading, setSiteAboutHeading] = useState(
    "We believe beautiful spaces should also work beautifully."
  );
  const [siteAboutStory1, setSiteAboutStory1] = useState(
    `${BRAND.name} is a ${BRAND.location}-based interior design brand creating thoughtful, functional and personalised environments tailored to each client. Creativity and practicality move together—from the first idea to every considered detail.`
  );
  const [siteAboutStory2, setSiteAboutStory2] = useState(
    "Our focus is residential and commercial interiors shaped around real needs, context and budget, using design-led thinking that balances aesthetics, functionality and confident decision-making."
  );
  const [siteMission, setSiteMission] = useState(
    "Deliver design solutions that inspire and enhance lifestyles."
  );
  const [siteVision, setSiteVision] = useState(
    "To be a trusted partner in space transformation across Vadodara and beyond."
  );
  const [siteCommitments, setSiteCommitments] = useState(
    [
      "A personalised design approach",
      "Thoughtful space planning",
      "Clear 2D and 3D visualisation",
      "Budget-conscious material guidance",
      "Consistent, straightforward communication",
    ].join("\n")
  );
  const [savingSettings, setSavingSettings] = useState(false);

  // Dynamic Project Sections (Categories)
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [newSectionName, setNewSectionName] = useState("");
  const [editingCategoryOld, setEditingCategoryOld] = useState<string | null>(null);
  const [editingCategoryValue, setEditingCategoryValue] = useState("");
  const [showManageSections, setShowManageSections] = useState(false);
  const [savingSectionsMeta, setSavingSectionsMeta] = useState(false);

  // Website Page Sections CRUD (site_settings: custom_sections)
  const [customSections, setCustomSections] = useState<CustomSectionItem[]>([]);
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [secPage, setSecPage] = useState<CustomSectionItem["page"]>("home");
  const [secEyebrow, setSecEyebrow] = useState("");
  const [secTitle, setSecTitle] = useState("");
  const [secBody, setSecBody] = useState("");
  const [secImageUrl, setSecImageUrl] = useState("");
  const [secCtaLabel, setSecCtaLabel] = useState("");
  const [secCtaHref, setSecCtaHref] = useState("/contact");
  const [secPublished, setSecPublished] = useState(true);
  const [uploadingSectionPhoto, setUploadingSectionPhoto] = useState(false);
  const [savingCustomSection, setSavingCustomSection] = useState(false);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 4000);
  };

  const loadAllAdminData = async () => {
    if (!supabase) return;
    const [projRes, servRes, enqRes, setRes, admRes] = await Promise.all([
      supabase
        .from("projects")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false }),
      supabase
        .from("services")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase
        .from("enquiries")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase.from("site_settings").select("*"),
      supabase
        .from("admin_users")
        .select("*")
        .order("created_at", { ascending: true }),
    ]);

    if (projRes.data) setProjects(projRes.data as ProjectRow[]);
    if (servRes.data) setServices(servRes.data as ServiceRow[]);
    if (enqRes.data) {
      const localMap = readLocalCrmMap();
      const rows = (enqRes.data as EnquiryRow[]).map((row) =>
        row.stage === undefined && localMap[row.id]
          ? { ...row, ...localMap[row.id] }
          : row
      );
      setEnquiries(rows);
      if (rows.length > 0 && rows[0].stage === undefined) {
        setCrmSchemaNeedsUpgrade(true);
      } else if (rows.length > 0 && rows[0].stage !== undefined) {
        setCrmSchemaNeedsUpgrade(false);
      }
    }
    if (admRes.data) setAdmins(admRes.data as AdminUserRow[]);
    if (setRes.data) {
      for (const row of setRes.data as Array<{
        key: string;
        value: unknown;
      }>) {
        if (row.key === "contact" && row.value && typeof row.value === "object") {
          const val = row.value as Record<string, unknown>;
          const str = (k: string) =>
            typeof val[k] === "string" && (val[k] as string).trim()
              ? (val[k] as string)
              : null;
          if (str("name")) setSiteName(str("name")!);
          if (str("tagline")) setSiteTagline(str("tagline")!);
          if (str("location")) setSiteLocation(str("location")!);
          if (str("phone")) setSitePhone(str("phone")!);
          if (str("whatsapp")) setSiteWhatsapp(str("whatsapp")!);
          else if (str("phone")) setSiteWhatsapp(str("phone")!);
          if (str("email")) setSiteEmail(str("email")!);
          if (str("instagram")) setSiteInstagram(str("instagram")!);
          if (str("footerBio")) setSiteFooterBio(str("footerBio")!);
          if (str("copyrightText")) setSiteCopyright(str("copyrightText")!);
          if (str("contactHeading")) setSiteContactHeading(str("contactHeading")!);
          if (str("contactSubtitle")) setSiteContactSubtitle(str("contactSubtitle")!);
          if (str("aboutHeading")) setSiteAboutHeading(str("aboutHeading")!);
          if (str("aboutStory1")) setSiteAboutStory1(str("aboutStory1")!);
          if (str("aboutStory2")) setSiteAboutStory2(str("aboutStory2")!);
          if (str("mission")) setSiteMission(str("mission")!);
          if (str("vision")) setSiteVision(str("vision")!);
          if (Array.isArray(val.commitments)) {
            const list = val.commitments
              .filter((item): item is string => typeof item === "string" && item.trim().length > 0);
            if (list.length > 0) setSiteCommitments(list.join("\n"));
          }
        }
        if (row.key === "project_categories" && Array.isArray(row.value)) {
          const list = (row.value as unknown[])
            .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
            .map((v) => v.trim());
          if (list.length > 0) setCategories(list);
        }
        if (row.key === "custom_sections" && Array.isArray(row.value)) {
          setCustomSections(row.value as CustomSectionItem[]);
        }
      }
    }
  };

  const checkSessionAndAdmin = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setUserEmail(null);
      setIsAdmin(false);
      setLoading(false);
      return;
    }

    setUserEmail(user.email ?? null);

    const { data: adminRow } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!adminRow) {
      setIsAdmin(false);
      setLoading(false);
      return;
    }

    setIsAdmin(true);
    await loadAllAdminData();
    setLoading(false);
  };

  useEffect(() => {
    void checkSessionAndAdmin();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setAuthError("Supabase is not configured in .env.local yet.");
      return;
    }

    setSigningIn(true);
    setAuthError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setAuthError(error.message);
      setSigningIn(false);
      return;
    }

    setPassword("");
    await checkSessionAndAdmin();
    setSigningIn(false);
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUserEmail(null);
    setIsAdmin(false);
    setEnquiries([]);
  };

  // ===== Project CRUD =====
  const resetProjectForm = () => {
    setEditingProjectId(null);
    setPTitle("");
    setPSlug("");
    setPCategory("Living");
    setPStatus("Design concept");
    setPSummary("");
    setPDescription("");
    setPHighlights("");
    setPImageUrl("");
    setPGalleryImages([]);
    setPBeforeUrl("");
    setPAfterUrl("");
    setPFeatured(false);
    setPPublished(true);
    setProjectFormError(null);
  };

  const startEditProject = (p: ProjectRow) => {
    setEditingProjectId(p.id);
    setPTitle(p.title);
    setPSlug(p.slug);
    setPCategory(p.category);
    setPStatus(p.status);
    setPSummary(p.summary);
    setPDescription(p.description);
    setPHighlights((p.highlights ?? []).join("\n"));
    setPImageUrl(p.image_url);
    setPGalleryImages(Array.isArray(p.gallery_images) ? p.gallery_images : []);
    setPBeforeUrl(p.before_image_url ?? "");
    setPAfterUrl(p.after_image_url ?? "");
    setPFeatured(p.featured);
    setPPublished(p.published);
    setProjectFormError(null);
  };

  const validateImageFile = (
    file: File
  ): { ok: true; ext: string } | { ok: false; error: string } => {
    const allowedMimeToExt: Record<string, string> = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
      "image/avif": "avif",
    };
    const ext = allowedMimeToExt[file.type];
    if (!ext) {
      return {
        ok: false,
        error: "Only JPG, PNG, WebP, or AVIF images are allowed (SVG is blocked).",
      };
    }
    if (file.size > 10 * 1024 * 1024) {
      return {
        ok: false,
        error: "Image must be 10 MB or smaller.",
      };
    }
    return { ok: true, ext };
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !supabase) return;

    const check = validateImageFile(file);
    if (!check.ok) {
      showNotice(check.error);
      return;
    }

    setUploadingPhoto(true);
    const fileName = `${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/, ""))}.${check.ext}`;

    const { error } = await supabase.storage
      .from("project-photos")
      .upload(fileName, file, { upsert: false, contentType: file.type });

    if (error) {
      showNotice(`Upload failed: ${error.message}`);
      setUploadingPhoto(false);
      return;
    }

    const { data } = supabase.storage
      .from("project-photos")
      .getPublicUrl(fileName);

    setPImageUrl(data.publicUrl);
    setUploadingPhoto(false);
    showNotice("Cover photo uploaded.");
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0 || !supabase) return;

    setUploadingPhoto(true);
    const uploadedUrls: string[] = [];

    for (const file of files) {
      const check = validateImageFile(file);
      if (!check.ok) {
        showNotice(check.error);
        continue;
      }
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${slugify(file.name.replace(/\.[^.]+$/, ""))}.${check.ext}`;
      const { error } = await supabase.storage
        .from("project-photos")
        .upload(fileName, file, { upsert: false, contentType: file.type });

      if (!error) {
        const { data } = supabase.storage
          .from("project-photos")
          .getPublicUrl(fileName);
        uploadedUrls.push(data.publicUrl);
      }
    }

    if (uploadedUrls.length > 0) {
      setPGalleryImages((prev) => [...prev, ...uploadedUrls]);
      if (!pImageUrl) setPImageUrl(uploadedUrls[0]);
      showNotice(`Uploaded ${uploadedUrls.length} photo(s).`);
    } else {
      showNotice("Photo upload failed.");
    }
    setUploadingPhoto(false);
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSavingProject(true);
    setProjectFormError(null);

    const finalSlug = pSlug.trim() || slugify(pTitle);
    const highlightsArr = pHighlights
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const basePayload = {
      slug: finalSlug,
      title: pTitle.trim(),
      category: pCategory,
      status: pStatus,
      summary: pSummary.trim(),
      description: pDescription.trim(),
      highlights: highlightsArr,
      image_url: pImageUrl.trim() || "/images/studio/hero-lounge.jpg",
      before_image_url: pBeforeUrl.trim() || null,
      after_image_url: pAfterUrl.trim() || null,
      featured: pFeatured,
      published: pPublished,
      updated_at: new Date().toISOString(),
    };

    const fullPayload = {
      ...basePayload,
      gallery_images: pGalleryImages,
    };

    const runSave = async (
      dataToSave: typeof basePayload & {
        gallery_images?: string[];
        sort_order?: number;
      }
    ) => {
      if (editingProjectId) {
        return supabase
          .from("projects")
          .update(dataToSave)
          .eq("id", editingProjectId);
      }
      return supabase
        .from("projects")
        .insert({ ...dataToSave, sort_order: projects.length + 1 });
    };

    let { error } = await runSave(fullPayload);

    if (error && error.message.includes("gallery_images")) {
      const retry = await runSave(basePayload);
      error = retry.error;
      if (!error) {
        showNotice(
          "Project saved! Run the gallery_images SQL in Supabase to store extra photos."
        );
        resetProjectForm();
        await loadAllAdminData();
        setSavingProject(false);
        return;
      }
    }

    if (error) {
      const msg = error.message.includes("projects_category_check")
        ? "Database constraint only allows default categories right now. Run this once in Supabase SQL Editor: alter table public.projects drop constraint if exists projects_category_check;"
        : error.message;
      setProjectFormError(msg);
      showNotice(`Save failed: ${msg}`);
    } else {
      showNotice(editingProjectId ? "Project updated!" : "Project added!");
      resetProjectForm();
      await loadAllAdminData();
    }

    setSavingProject(false);
  };

  const toggleProjectPublished = async (p: ProjectRow) => {
    if (!supabase) return;
    await supabase
      .from("projects")
      .update({ published: !p.published })
      .eq("id", p.id);
    await loadAllAdminData();
    showNotice(p.published ? "Project hidden from public." : "Project published.");
  };

  const toggleProjectFeatured = async (p: ProjectRow) => {
    if (!supabase) return;
    await supabase
      .from("projects")
      .update({ featured: !p.featured })
      .eq("id", p.id);
    await loadAllAdminData();
    showNotice(p.featured ? "Removed from Featured." : "Marked as Featured.");
  };

  const deleteProject = async (p: ProjectRow) => {
    if (!supabase) return;
    const { error } = await supabase.from("projects").delete().eq("id", p.id);
    if (error) {
      showNotice(`Delete failed: ${error.message}`);
      return;
    }
    setConfirmDeleteId(null);
    await loadAllAdminData();
    showNotice(`Deleted "${p.title}".`);
  };

  const reorderProjects = async (nextOrder: ProjectRow[], msg: string) => {
    if (!supabase) return;
    const withOrder = nextOrder.map((item, idx) => ({
      ...item,
      sort_order: idx + 1,
    }));
    setProjects(withOrder);
    projectsOrderRef.current = withOrder;

    await Promise.all(
      withOrder.map((item) =>
        supabase
          .from("projects")
          .update({ sort_order: item.sort_order })
          .eq("id", item.id)
      )
    );
    showNotice(msg);
  };

  const moveProjectToFirst = async (projectId: string) => {
    const idx = projects.findIndex((item) => item.id === projectId);
    if (idx <= 0) return;
    const next = [...projects];
    const [picked] = next.splice(idx, 1);
    next.unshift(picked);
    await reorderProjects(next, `Moved "${picked.title}" to #1.`);
  };

  const seedDefaultProjects = async () => {
    if (!supabase) return;
    const rows = PROJECTS.map((p, idx) => ({
      slug: p.slug,
      title: p.title,
      category: p.category,
      status: p.status,
      summary: p.summary,
      description: p.description,
      highlights: p.highlights,
      image_url: p.image,
      before_image_url: p.beforeImage ?? null,
      after_image_url: p.afterImage ?? null,
      before_caption: p.beforeCaption ?? null,
      after_caption: p.afterCaption ?? null,
      featured: Boolean(p.featured),
      published: true,
      sort_order: idx + 1,
    }));
    const { error } = await supabase
      .from("projects")
      .upsert(rows, { onConflict: "slug" });
    if (error) showNotice(`Seed error: ${error.message}`);
    else {
      showNotice("Imported all concepts into database.");
      await loadAllAdminData();
    }
  };

  const createSampleProject = async () => {
    if (!supabase) return;
    const sampleSlug = `sample-living-concept-${Date.now()}`;
    const { error } = await supabase.from("projects").insert({
      slug: sampleSlug,
      title: "Sample Living Sanctuary",
      category: "Living",
      status: "Design concept",
      summary:
        "Warm smoked oak panelling, sculptural seating and soft evening light.",
      description:
        "Sample design concept created from the Gruham Studio Portal.",
      highlights: [
        "Composed seating layout with clear circulation",
        "Warm smoked oak feature wall",
        "Soft indirect ambient lighting",
      ],
      image_url: "/images/studio/hero-lounge.jpg",
      featured: true,
      published: true,
      sort_order: 0,
    });
    if (error) showNotice(`Sample error: ${error.message}`);
    else {
      showNotice("Sample project created!");
      await loadAllAdminData();
    }
  };

  // ===== Services CRUD =====
  const resetServiceForm = () => {
    setEditingServiceId(null);
    setSNumber("");
    setSTitle("");
    setSSummary("");
    setSDetails("");
  };

  const startEditService = (s: ServiceRow) => {
    setEditingServiceId(s.id);
    setSNumber(s.number);
    setSTitle(s.title);
    setSSummary(s.summary);
    setSDetails((s.details ?? []).join("\n"));
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSavingService(true);

    const payload = {
      number: sNumber.trim() || "09",
      title: sTitle.trim(),
      summary: sSummary.trim(),
      details: sDetails
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean),
      updated_at: new Date().toISOString(),
    };

    if (editingServiceId) {
      await supabase.from("services").update(payload).eq("id", editingServiceId);
      showNotice("Service updated.");
    } else {
      await supabase
        .from("services")
        .insert({ ...payload, sort_order: services.length + 1, published: true });
      showNotice("Service added.");
    }

    resetServiceForm();
    await loadAllAdminData();
    setSavingService(false);
  };

  const toggleServicePublished = async (s: ServiceRow) => {
    if (!supabase) return;
    await supabase
      .from("services")
      .update({ published: !s.published })
      .eq("id", s.id);
    await loadAllAdminData();
  };

  const deleteService = async (s: ServiceRow) => {
    if (!supabase) return;
    await supabase.from("services").delete().eq("id", s.id);
    await loadAllAdminData();
    showNotice("Service deleted.");
  };

  const reorderServices = async (nextOrder: ServiceRow[], msg: string) => {
    if (!supabase) return;
    const withOrder = nextOrder.map((item, idx) => ({
      ...item,
      sort_order: idx + 1,
    }));
    setServices(withOrder);

    await Promise.all(
      withOrder.map((item) =>
        supabase
          .from("services")
          .update({ sort_order: item.sort_order })
          .eq("id", item.id)
      )
    );
    showNotice(msg);
  };

  const moveService = async (
    idx: number,
    direction: "first" | "up" | "down"
  ) => {
    if (services.length < 2) return;
    const next = [...services];
    if (direction === "first" && idx > 0) {
      const [picked] = next.splice(idx, 1);
      next.unshift(picked);
      await reorderServices(next, `Moved "${picked.title}" to #1.`);
    } else if (direction === "up" && idx > 0) {
      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
      await reorderServices(next, "Updated service order.");
    } else if (direction === "down" && idx < next.length - 1) {
      [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
      await reorderServices(next, "Updated service order.");
    }
  };

  const renumberServicesSequentially = async () => {
    if (!supabase || services.length === 0) return;
    const updated = services.map((s, idx) => ({
      ...s,
      number: String(idx + 1).padStart(2, "0"),
      sort_order: idx + 1,
    }));
    setServices(updated);
    await Promise.all(
      updated.map((s) =>
        supabase
          .from("services")
          .update({ number: s.number, sort_order: s.sort_order })
          .eq("id", s.id)
      )
    );
    showNotice("Renumbered services sequentially (01..).");
  };

  const seedDefaultServices = async () => {
    if (!supabase) return;
    const rows = SERVICES.map((s, idx) => ({
      number: s.number,
      title: s.title,
      summary: s.summary,
      details: s.details,
      sort_order: idx + 1,
      published: true,
    }));
    const { error } = await supabase.from("services").insert(rows);
    if (error) showNotice(`Seed error: ${error.message}`);
    else {
      showNotice("Imported default 8 services.");
      await loadAllAdminData();
    }
  };

  // ===== Site Settings =====
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSavingSettings(true);

    const parsedCommitments = siteCommitments
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const { error } = await supabase.from("site_settings").upsert(
      {
        key: "contact",
        value: {
          name: siteName,
          tagline: siteTagline,
          location: siteLocation,
          phone: sitePhone,
          whatsapp: siteWhatsapp,
          email: siteEmail,
          instagram: siteInstagram,
          footerBio: siteFooterBio,
          copyrightText: siteCopyright,
          contactHeading: siteContactHeading,
          contactSubtitle: siteContactSubtitle,
          aboutHeading: siteAboutHeading,
          aboutStory1: siteAboutStory1,
          aboutStory2: siteAboutStory2,
          mission: siteMission,
          vision: siteVision,
          commitments: parsedCommitments,
        },
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    );

    if (error) showNotice(`Save error: ${error.message}`);
    else showNotice("All website contact, footer & about text updated live.");
    setSavingSettings(false);
  };

  // ===== Enquiries CRM =====
  const handleUpdateEnquiry = async (id: string, patch: EnquiryPatch) => {
    setEnquiries((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
    if (!supabase) return;

    const { error } = await supabase.from("enquiries").update(patch).eq("id", id);
    if (!error) return;

    const isMissingColumn =
      error.code === "42703" ||
      error.code === "PGRST204" ||
      /column|schema cache/i.test(error.message);

    if (isMissingColumn) {
      setCrmSchemaNeedsUpgrade(true);
      writeLocalCrmPatch(id, patch);
      if (typeof patch.is_read === "boolean") {
        await supabase
          .from("enquiries")
          .update({ is_read: patch.is_read })
          .eq("id", id);
      }
      return;
    }

    showNotice(`Update error: ${error.message}`);
  };

  const handleBulkMarkRead = async (ids: string[], isRead: boolean) => {
    if (!supabase || ids.length === 0) return;
    setEnquiries((prev) =>
      prev.map((row) => (ids.includes(row.id) ? { ...row, is_read: isRead } : row))
    );
    const { error } = await supabase
      .from("enquiries")
      .update({ is_read: isRead })
      .in("id", ids);
    if (error) showNotice(`Update error: ${error.message}`);
    else showNotice(`Marked ${ids.length} enquiry(s) as ${isRead ? "read" : "unread"}.`);
  };

  const handleDeleteEnquiryById = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from("enquiries").delete().eq("id", id);
    if (error) {
      showNotice(`Delete error: ${error.message}`);
      return;
    }
    setEnquiries((prev) => prev.filter((row) => row.id !== id));
    showNotice("Enquiry deleted.");
  };

  const handleBulkDeleteEnquiries = async (ids: string[]) => {
    if (!supabase || ids.length === 0) return;
    const { error } = await supabase.from("enquiries").delete().in("id", ids);
    if (error) {
      showNotice(`Delete error: ${error.message}`);
      return;
    }
    setEnquiries((prev) => prev.filter((row) => !ids.includes(row.id)));
    showNotice(`Deleted ${ids.length} enquiry(s).`);
  };

  const handleCreateManualEnquiry = async (
    input: NewManualEnquiryInput
  ): Promise<boolean> => {
    if (!supabase) return false;
    const fullPayload = {
      name: input.name,
      phone: input.phone,
      email: input.email || null,
      space_type: input.space_type,
      message: input.message,
      is_read: true,
      stage: "contacted" as const,
      priority: input.priority ?? ("normal" as const),
      budget_range: input.budget_range || null,
    };

    const res = await supabase
      .from("enquiries")
      .insert(fullPayload)
      .select()
      .single();

    if (!res.error && res.data) {
      setEnquiries((prev) => [res.data as EnquiryRow, ...prev]);
      showNotice("Walk-in / phone lead saved.");
      return true;
    }

    const isMissingColumn =
      res.error?.code === "42703" ||
      res.error?.code === "PGRST204" ||
      /column|schema cache/i.test(res.error?.message ?? "");

    if (isMissingColumn) {
      setCrmSchemaNeedsUpgrade(true);
      const basicRes = await supabase
        .from("enquiries")
        .insert({
          name: input.name,
          phone: input.phone,
          email: input.email || null,
          space_type: input.space_type,
          message: input.message,
          is_read: true,
        })
        .select()
        .single();

      if (!basicRes.error && basicRes.data) {
        const crmPatch: EnquiryPatch = {
          stage: "contacted",
          priority: input.priority ?? "normal",
          budget_range: input.budget_range || null,
        };
        writeLocalCrmPatch((basicRes.data as EnquiryRow).id, crmPatch);
        setEnquiries((prev) => [
          { ...(basicRes.data as EnquiryRow), ...crmPatch },
          ...prev,
        ]);
        showNotice("Lead saved to Enquiries.");
        return true;
      }
    }

    showNotice(`Could not save lead: ${res.error?.message ?? "Unknown error"}`);
    return false;
  };

  // ===== Project Sections (Categories) CRUD =====
  const persistCategories = async (next: string[], msg: string) => {
    if (!supabase) return;
    setSavingSectionsMeta(true);
    const { error } = await supabase.from("site_settings").upsert({
      key: "project_categories",
      value: next,
      updated_at: new Date().toISOString(),
    });
    if (error) {
      showNotice(error.message);
    } else {
      setCategories(next);
      showNotice(msg);
    }
    setSavingSectionsMeta(false);
  };

  const handleAddProjectSection = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newSectionName.trim();
    if (!clean) return;
    if (categories.some((c) => c.toLowerCase() === clean.toLowerCase())) {
      showNotice("That section already exists.");
      return;
    }
    await persistCategories([...categories, clean], `Added section "${clean}".`);
    setNewSectionName("");
  };

  const handleRenameProjectSection = async (oldName: string) => {
    const clean = editingCategoryValue.trim();
    if (!clean || clean === oldName) {
      setEditingCategoryOld(null);
      return;
    }
    if (categories.some((c) => c.toLowerCase() === clean.toLowerCase())) {
      showNotice("Another section already has that name.");
      return;
    }
    if (!supabase) return;
    setSavingSectionsMeta(true);

    // Update projects using the old section name if allowed by DB
    const { error: projErr } = await supabase
      .from("projects")
      .update({ category: clean })
      .eq("category", oldName);

    if (projErr && projErr.message.includes("projects_category_check")) {
      showNotice(
        "To rename/add custom categories in projects, run once in Supabase SQL Editor: alter table public.projects drop constraint if exists projects_category_check;"
      );
      setSavingSectionsMeta(false);
      return;
    }

    const next = categories.map((c) => (c === oldName ? clean : c));
    await persistCategories(next, `Renamed "${oldName}" to "${clean}".`);
    if (pCategory === oldName) setPCategory(clean);
    if (projectFilterCat === oldName) setProjectFilterCat(clean);
    setEditingCategoryOld(null);
    await loadAllAdminData();
    setSavingSectionsMeta(false);
  };

  const handleDeleteProjectSection = async (name: string) => {
    if (categories.length <= 1) {
      showNotice("Keep at least one project section.");
      return;
    }
    const next = categories.filter((c) => c !== name);
    await persistCategories(next, `Removed section "${name}".`);
    if (projectFilterCat === name) setProjectFilterCat("All");
  };

  // ===== Website Page Sections CRUD =====
  const resetSectionForm = () => {
    setEditingSectionId(null);
    setSecPage("home");
    setSecEyebrow("");
    setSecTitle("");
    setSecBody("");
    setSecImageUrl("");
    setSecCtaLabel("");
    setSecCtaHref("/contact");
    setSecPublished(true);
  };

  const persistCustomSections = async (next: CustomSectionItem[], msg: string) => {
    if (!supabase) return false;
    setSavingCustomSection(true);
    const { error } = await supabase.from("site_settings").upsert({
      key: "custom_sections",
      value: next,
      updated_at: new Date().toISOString(),
    });
    setSavingCustomSection(false);
    if (error) {
      showNotice(error.message);
      return false;
    }
    setCustomSections(next);
    showNotice(msg);
    return true;
  };

  const handleSectionPhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !supabase) return;
    const check = validateImageFile(file);
    if (!check.ok) {
      showNotice(check.error);
      return;
    }
    setUploadingSectionPhoto(true);
    const fileName = `sections/${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 7)}.${check.ext}`;
    const { error } = await supabase.storage
      .from("project-photos")
      .upload(fileName, file, { upsert: true, contentType: file.type });
    if (error) {
      showNotice(`Upload failed: ${error.message}`);
    } else {
      const { data } = supabase.storage
        .from("project-photos")
        .getPublicUrl(fileName);
      setSecImageUrl(data.publicUrl);
      showNotice("Section image uploaded.");
    }
    setUploadingSectionPhoto(false);
  };

  const handleSaveCustomSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!secTitle.trim()) return;
    const item: CustomSectionItem = {
      id: editingSectionId ?? `sec-${Date.now()}`,
      page: secPage,
      eyebrow: secEyebrow.trim(),
      title: secTitle.trim(),
      body: secBody.trim(),
      image_url: secImageUrl.trim() || null,
      cta_label: secCtaLabel.trim() || null,
      cta_href: secCtaHref.trim() || null,
      published: secPublished,
      sort_order: editingSectionId
        ? customSections.find((s) => s.id === editingSectionId)?.sort_order ??
          customSections.length
        : customSections.length,
    };
    const next = editingSectionId
      ? customSections.map((s) => (s.id === editingSectionId ? item : s))
      : [...customSections, item];
    const ok = await persistCustomSections(
      next,
      editingSectionId ? "Section updated!" : "New page section added!"
    );
    if (ok) resetSectionForm();
  };

  const startEditCustomSection = (sec: CustomSectionItem) => {
    setEditingSectionId(sec.id);
    setSecPage(sec.page);
    setSecEyebrow(sec.eyebrow);
    setSecTitle(sec.title);
    setSecBody(sec.body);
    setSecImageUrl(sec.image_url ?? "");
    setSecCtaLabel(sec.cta_label ?? "");
    setSecCtaHref(sec.cta_href ?? "/contact");
    setSecPublished(sec.published);
  };

  const toggleCustomSectionPublished = async (sec: CustomSectionItem) => {
    const next = customSections.map((s) =>
      s.id === sec.id ? { ...s, published: !s.published } : s
    );
    await persistCustomSections(
      next,
      sec.published ? "Section hidden from website." : "Section published."
    );
  };

  const deleteCustomSection = async (sec: CustomSectionItem) => {
    const next = customSections.filter((s) => s.id !== sec.id);
    await persistCustomSections(next, "Section deleted.");
  };

  // ===== Admins =====
  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !newAdminEmail.trim()) return;
    setAddingAdmin(true);

    const { error } = await supabase.rpc("add_admin_by_email", {
      target_email: newAdminEmail.trim(),
    });

    if (error) {
      showNotice(error.message);
    } else {
      showNotice(`Added admin: ${newAdminEmail.trim()}`);
      setNewAdminEmail("");
      await loadAllAdminData();
    }
    setAddingAdmin(false);
  };

  const handleRemoveAdmin = async (adm: AdminUserRow) => {
    if (!supabase) return;
    const { error } = await supabase
      .from("admin_users")
      .delete()
      .eq("user_id", adm.user_id);
    if (error) showNotice(error.message);
    else {
      showNotice(`Removed admin: ${adm.email}`);
      await loadAllAdminData();
    }
  };

  // ===== Render Guards =====
  if (!supabase) {
    return (
      <div className="max-w-lg mx-auto">
        <FloatingGlassBox
          tone="dark"
          hoverLift={false}
          innerClassName="p-8 sm:p-10 space-y-4 text-center"
        >
          <Lock className="w-8 h-8 text-[#818CF8] mx-auto" />
          <h1 className="font-heading text-4xl text-[#F5F4F0]">
            Connect Supabase First
          </h1>
          <p className="text-sm text-white/65">
            Add <strong>NEXT_PUBLIC_SUPABASE_ANON_KEY</strong> to{" "}
            <code className="px-1.5 py-0.5 rounded bg-white/10 text-[#E8D49E]">
              .env.local
            </code>
            .
          </p>
        </FloatingGlassBox>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-md mx-auto">
        <FloatingGlassBox
          tone="dark"
          hoverLift={false}
          innerClassName="p-10 text-center text-sm text-white/65"
        >
          Verifying studio session...
        </FloatingGlassBox>
      </div>
    );
  }

  if (!userEmail) {
    return (
      <div className="max-w-md mx-auto">
        <FloatingGlassBox
          tone="dark"
          hoverLift={false}
          innerClassName="p-8 sm:p-10"
        >
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-1.5 text-center pb-3 border-b border-white/10">
              <Lock className="w-7 h-7 text-[#818CF8] mx-auto mb-2" />
              <h1 className="font-heading text-4xl text-[#F5F4F0]">
                Studio Portal
              </h1>
              <p className="text-[11px] tracking-[0.2em] uppercase text-white/55">
                Authorized Studio Admins Only
              </p>
            </div>

            {authError && (
              <div className="rounded-xl bg-red-500/15 border border-red-400/35 px-4 py-3 text-xs text-red-200">
                {authError}
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="admin-email"
                className="block text-[11px] tracking-[0.16em] uppercase text-white/65"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@gruhamspaces.in"
                className="w-full rounded-xl border px-4 py-3 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="block text-[11px] tracking-[0.16em] uppercase text-white/65"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border px-4 py-3 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={signingIn}
              className="w-full rounded-t-xl rounded-b-md bg-[#6366F1] border border-white/20 text-white py-3.5 text-xs tracking-[0.16em] uppercase font-medium hover:bg-[#4F46E5] transition-colors disabled:opacity-50"
            >
              {signingIn ? "Signing In..." : "Sign In to Portal"}
            </button>
          </form>
        </FloatingGlassBox>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto">
        <FloatingGlassBox
          tone="dark"
          hoverLift={false}
          innerClassName="p-8 sm:p-10 space-y-5 text-center"
        >
          <h1 className="font-heading text-3xl text-[#F5F4F0]">
            Access Restricted
          </h1>
          <p className="text-sm text-white/65">
            Signed in as <strong className="text-white">{userEmail}</strong>,
            which is not listed in{" "}
            <code className="px-1.5 py-0.5 rounded bg-white/10 text-[#E8D49E]">
              admin_users
            </code>
            .
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="rounded-t-xl rounded-b-md bg-white/12 border border-white/20 text-white px-6 py-2.5 text-xs tracking-[0.16em] uppercase hover:bg-[#6366F1] transition-colors"
          >
            Sign Out
          </button>
        </FloatingGlassBox>
      </div>
    );
  }

  const publishedCount = projects.filter((p) => p.published).length;
  const hiddenCount = projects.length - publishedCount;
  const unreadCount = enquiries.filter((e) => !e.is_read).length;

  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      !projectSearch.trim() ||
      p.title.toLowerCase().includes(projectSearch.toLowerCase()) ||
      p.summary.toLowerCase().includes(projectSearch.toLowerCase());
    const matchesCat =
      projectFilterCat === "All"
        ? true
        : projectFilterCat === "Hidden"
          ? !p.published
          : p.category === projectFilterCat;
    return matchesSearch && matchesCat;
  });

  const renderProjectRowBody = (
    p: ProjectRow,
    positionIdx: number,
    showHandle: boolean,
    onStartDrag?: (e: React.PointerEvent) => void
  ) => (
    <>
      <div className="flex items-center gap-3 min-w-0">
        {showHandle && (
          <button
            type="button"
            onPointerDown={onStartDrag}
            aria-label={`Drag to reorder ${p.title}`}
            className="touch-none p-1 -ml-1 text-white/45 hover:text-white cursor-grab active:cursor-grabbing shrink-0"
          >
            <GripVertical className="w-4 h-4" />
          </button>
        )}
        <span className="font-mono text-xs font-semibold text-[#818CF8] w-5 shrink-0">
          {String(positionIdx + 1).padStart(2, "0")}
        </span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={p.image_url}
          alt={p.title}
          draggable={false}
          className="w-16 h-12 rounded-lg object-cover shrink-0 border border-white/15"
        />
        <div className="space-y-0.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-[#F5F4F0] truncate">
              {p.title}
            </span>
            {positionIdx === 0 && (
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-t-xl rounded-b-md bg-[#6366F1]/25 text-[#A5B4FC] font-semibold">
                Lead
              </span>
            )}
            <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-t-xl rounded-b-md bg-white/10 text-white/80">
              {p.category}
            </span>
            {!p.published && (
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-t-xl rounded-b-md bg-amber-500/20 text-amber-200">
                Hidden
              </span>
            )}
          </div>
          <p className="text-xs text-white/55 truncate">
            {p.status} · {p.summary}
          </p>
        </div>
      </div>

      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="flex flex-wrap items-center gap-1.5 shrink-0"
      >
        <button
          type="button"
          disabled={positionIdx === 0}
          onClick={() => moveProjectToFirst(p.id)}
          title="Move to First (#1)"
          className="p-2 rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 text-[#F5F4F0] hover:border-[#818CF8] disabled:opacity-30"
        >
          <ArrowUpToLine className="w-3.5 h-3.5" />
        </button>
        <a
          href={`/projects/${p.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          title="Open live page"
          className="p-2 rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 text-[#F5F4F0] hover:border-[#818CF8]"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
        <button
          type="button"
          onClick={() => toggleProjectFeatured(p)}
          title={p.featured ? "Remove from Home" : "Feature on Home"}
          className={`p-2 rounded-t-xl rounded-b-md border transition-colors ${
            p.featured
              ? "bg-[#6366F1] border-[#6366F1] text-white"
              : "bg-white/[0.08] border-white/15 text-[#F5F4F0] hover:border-[#818CF8]"
          }`}
        >
          <Star className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => startEditProject(p)}
          title="Edit Project"
          className="p-2 rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 text-[#F5F4F0] hover:border-[#818CF8]"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => toggleProjectPublished(p)}
          title={p.published ? "Hide Project" : "Publish Project"}
          className="p-2 rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 text-[#F5F4F0] hover:border-[#818CF8]"
        >
          {p.published ? (
            <Eye className="w-3.5 h-3.5" />
          ) : (
            <EyeOff className="w-3.5 h-3.5" />
          )}
        </button>
        {confirmDeleteId === p.id ? (
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => deleteProject(p)}
              className="rounded-t-xl rounded-b-md bg-red-600 text-white px-3 py-1 text-[10px] tracking-wider uppercase"
            >
              Confirm
            </button>
            <button
              type="button"
              onClick={() => setConfirmDeleteId(null)}
              className="rounded-t-xl rounded-b-md bg-white/10 border border-white/15 text-white px-2.5 py-1 text-[10px] tracking-wider uppercase"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDeleteId(p.id)}
            title="Delete Project"
            className="p-2 rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 hover:border-red-400 text-red-400"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </>
  );

  return (
    <div className="w-full max-w-[1600px] mx-auto px-0 sm:px-6 space-y-7 sm:space-y-9">
      {/* Header Bar */}
      <FloatingGlassBox
        tone="dark"
        hoverLift={false}
        innerClassName="p-5 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6"
      >
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] uppercase text-[#C6A464] font-semibold">
            <ShieldCheck className="w-4 h-4 text-[#818CF8]" />
            <span>Studio Management · Active Session</span>
          </div>
          <h1 className="font-heading text-4xl sm:text-5xl text-[#F5F4F0]">
            Gruham Studio Portal
          </h1>
          <p className="text-xs text-white/55">Connected as {userEmail}</p>
        </div>

        {/* Live Overview Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {[
            { label: "Live Projects", val: publishedCount },
            { label: "Drafts / Hidden", val: hiddenCount },
            { label: "Unread Leads", val: unreadCount },
            { label: "Services", val: services.length },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl bg-white/[0.05] border border-white/12 px-4 py-3 text-center"
            >
              <p className="font-heading text-2xl sm:text-3xl text-[#F5F4F0]">
                {stat.val}
              </p>
              <p className="text-[10px] tracking-[0.16em] uppercase text-white/55">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center gap-2 rounded-t-xl rounded-b-md bg-white/10 border border-white/20 text-[#F5F4F0] px-5 py-2.5 text-xs tracking-[0.16em] uppercase hover:bg-[#6366F1] hover:border-[#818CF8] transition-colors self-start lg:self-auto"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </FloatingGlassBox>

      {notice && (
        <div className="rounded-2xl bg-[#19130E]/90 backdrop-blur-xl text-[#E8D49E] px-5 py-3.5 text-xs tracking-[0.14em] uppercase border border-[#C6A464]/35 shadow-lg">
          {notice}
        </div>
      )}

      {/* Navigation Tabs */}
      <SpringPillTabs
        groupId="admin-main-tabs"
        ariaLabel="Admin sections"
        variant="dark"
        value={activeTab}
        onChange={setActiveTab}
        className="border-b border-white/12 pb-5"
        options={[
          {
            id: "projects",
            label: (
              <>
                <FolderKanban className="w-3.5 h-3.5" />
                [01] Projects ({projects.length})
              </>
            ),
          },
          {
            id: "services",
            label: (
              <>
                <Layers className="w-3.5 h-3.5" />
                [02] Services ({services.length})
              </>
            ),
          },
          {
            id: "sections",
            label: (
              <>
                <LayoutTemplate className="w-3.5 h-3.5" />
                [03] Page Sections ({customSections.length})
              </>
            ),
          },
          {
            id: "settings",
            label: (
              <>
                <Settings className="w-3.5 h-3.5" />
                [04] Site &amp; Contact
              </>
            ),
          },
          {
            id: "enquiries",
            label: (
              <>
                <Mail className="w-3.5 h-3.5" />
                [05] Enquiries ({enquiries.length}
                {unreadCount ? ` · ${unreadCount} new` : ""})
              </>
            ),
          },
          {
            id: "admins",
            label: (
              <>
                <Users className="w-3.5 h-3.5" />
                [06] Admins ({admins.length})
              </>
            ),
          },
        ]}
      />

      {/* TAB 1: PROJECTS CRUD */}
      {activeTab === "projects" && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          {/* Create / Update Project Form */}
          <div className="xl:col-span-5">
            <FloatingGlassBox
              tone="dark"
              hoverLift={false}
              innerClassName="p-7 sm:p-9"
            >
              <form onSubmit={handleSaveProject} className="space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-white/10">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#C6A464]">
                      Portfolio Editor
                    </p>
                    <h2 className="font-heading text-3xl text-[#F5F4F0] mt-0.5">
                      {editingProjectId ? "Update Project" : "Create Project"}
                    </h2>
                  </div>
                  {editingProjectId && (
                    <button
                      type="button"
                      onClick={resetProjectForm}
                      className="text-xs uppercase tracking-wider text-[#818CF8] hover:text-white transition-colors"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

            <div className="space-y-1">
              <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                Title *
              </label>
              <input
                type="text"
                required
                value={pTitle}
                onChange={(e) => {
                  setPTitle(e.target.value);
                  if (!editingProjectId) setPSlug(slugify(e.target.value));
                }}
                placeholder="Warm Contemporary Living"
                className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                  Category
                </label>
                <select
                  value={pCategory}
                  onChange={(e) => setPCategory(e.target.value as ProjectCategory)}
                  className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3 py-2.5 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                  Status Label
                </label>
                <select
                  value={pStatus}
                  onChange={(e) => setPStatus(e.target.value as ProjectStatus)}
                  className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3 py-2.5 text-sm"
                >
                  <option value="Design concept">Design concept</option>
                  <option value="Completed project">Completed project</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                Cover Photo (Upload or URL) *
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  value={pImageUrl}
                  onChange={(e) => setPImageUrl(e.target.value)}
                  placeholder="/images/studio/hero-lounge.jpg"
                  className="flex-1 rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
                />
                <label className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.12] text-white px-3.5 py-2.5 text-xs uppercase tracking-wider cursor-pointer hover:bg-[#6366F1] transition-colors shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingPhoto ? "..." : "Upload"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                  Project Photos (Cover First + Side Row)
                </label>
                <label className="inline-flex items-center gap-1.5 rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 px-3 py-1 text-[10px] uppercase tracking-wider cursor-pointer hover:border-[#818CF8]">
                  <Upload className="w-3 h-3" />
                  <span>{uploadingPhoto ? "Uploading..." : "+ Add Photos"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleGalleryUpload}
                    className="hidden"
                  />
                </label>
              </div>
              {(pImageUrl || pGalleryImages.length > 0) && (
                <div className="flex items-center gap-2.5 overflow-x-auto pb-1 pt-1">
                  {pImageUrl && (
                    <div className="relative w-24 h-20 shrink-0 rounded-xl overflow-hidden border-2 border-[#6366F1] bg-black/5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={pImageUrl}
                        alt="Cover photo"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-1 left-1 rounded-t-xl rounded-b-md bg-[#6366F1] text-white px-2 py-0.5 text-[9px] uppercase tracking-wider">
                        Front
                      </span>
                    </div>
                  )}
                  {pGalleryImages.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="relative w-24 h-20 shrink-0 rounded-xl overflow-hidden border border-white/15 bg-black/5 group"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt={`Gallery ${idx + 2}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const prevCover = pImageUrl;
                          setPImageUrl(url);
                          setPGalleryImages((prev) => [
                            ...(prevCover ? [prevCover] : []),
                            ...prev.filter((_, i) => i !== idx),
                          ]);
                        }}
                        className="absolute bottom-1 left-1 rounded-t-xl rounded-b-md bg-black/75 text-white px-2 py-0.5 text-[9px] uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        Front
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPGalleryImages((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        className="absolute top-1 right-1 w-5 h-5 rounded-t-xl rounded-b-md bg-black/75 text-white text-[10px] flex items-center justify-center"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                Short Summary *
              </label>
              <input
                type="text"
                required
                value={pSummary}
                onChange={(e) => setPSummary(e.target.value)}
                placeholder="One-line overview..."
                className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                Description
              </label>
              <textarea
                rows={3}
                value={pDescription}
                onChange={(e) => setPDescription(e.target.value)}
                placeholder="Full project details..."
                className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                Highlights (one per line)
              </label>
              <textarea
                rows={3}
                value={pHighlights}
                onChange={(e) => setPHighlights(e.target.value)}
                placeholder={"Composed seating layout\nConcealed storage"}
                className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                  Before Photo URL (optional)
                </label>
                <input
                  type="text"
                  value={pBeforeUrl}
                  onChange={(e) => setPBeforeUrl(e.target.value)}
                  placeholder="/images/studio/real-living-before.jpg"
                  className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3 py-2 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                  After Photo URL (optional)
                </label>
                <input
                  type="text"
                  value={pAfterUrl}
                  onChange={(e) => setPAfterUrl(e.target.value)}
                  placeholder="/images/studio/real-living-after.jpg"
                  className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="flex items-center gap-6 pt-1 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pPublished}
                  onChange={(e) => setPPublished(e.target.checked)}
                />
                <span>Published (visible)</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pFeatured}
                  onChange={(e) => setPFeatured(e.target.checked)}
                />
                <span>Featured</span>
              </label>
            </div>

            {projectFormError && (
              <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2.5 text-xs text-red-200">
                {projectFormError}
              </div>
            )}

            <button
              type="submit"
              disabled={savingProject}
              className="w-full inline-flex items-center justify-center gap-2 rounded-t-xl rounded-b-md bg-[#6366F1] border border-white/20 text-white py-3.5 text-xs tracking-[0.16em] uppercase hover:bg-[#4F46E5] transition-colors disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              {savingProject
                ? "Saving..."
                : editingProjectId
                  ? "Update Project"
                  : "Publish Project"}
            </button>
              </form>
            </FloatingGlassBox>
          </div>

          {/* Existing Projects List */}
          <div className="xl:col-span-7">
            <FloatingGlassBox
              tone="dark"
              hoverLift={false}
              innerClassName="p-7 sm:p-9 space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#C6A464]">
                    Portfolio Order &amp; Visibility
                  </p>
                  <h2 className="font-heading text-3xl text-[#F5F4F0] mt-0.5">
                    Projects ({filteredProjects.length})
                  </h2>
                  {projects.length > 1 && (
                    <p className="text-[11px] text-white/55 mt-1">
                      {projectFilterCat === "All" && !projectSearch.trim()
                        ? "Drag any row to reorder live on the website"
                        : "Switch to All and clear search to drag-reorder, or click Move to First"}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowManageSections((prev) => !prev)}
                    className="rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 text-[#F5F4F0] px-4 py-2 text-[11px] tracking-[0.14em] uppercase hover:border-[#818CF8] transition-colors"
                  >
                    {showManageSections ? "Close Categories" : "Categories"}
                  </button>
                  <button
                    type="button"
                    onClick={createSampleProject}
                    className="rounded-t-xl rounded-b-md bg-white/[0.12] border border-white/20 text-white px-4 py-2 text-[11px] tracking-[0.14em] uppercase hover:bg-[#6366F1] transition-colors"
                  >
                    + Sample
                  </button>
                  <button
                    type="button"
                    onClick={seedDefaultProjects}
                    className="rounded-t-xl rounded-b-md bg-[#6366F1] text-white px-4 py-2 text-[11px] tracking-[0.14em] uppercase hover:bg-[#4F46E5] transition-colors"
                  >
                    Import Concepts
                  </button>
                </div>
              </div>

            {/* Inline Project Sections Manager (Add / Rename / Delete Sections) */}
            {showManageSections && (
              <div className="rounded-2xl bg-white/[0.04] border border-white/12 p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs tracking-[0.16em] uppercase font-semibold text-[#F5F4F0]">
                    Project Categories
                  </p>
                  <span className="text-[11px] text-white/55">
                    Add or rename space categories
                  </span>
                </div>

                <form
                  onSubmit={handleAddProjectSection}
                  className="flex flex-col sm:flex-row gap-2.5"
                >
                  <input
                    type="text"
                    value={newSectionName}
                    onChange={(e) => setNewSectionName(e.target.value)}
                    placeholder="e.g. Dining, Balcony, Pooja Room"
                    className="flex-1 rounded-xl bg-white border border-white/15 px-3.5 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={savingSectionsMeta}
                    className="inline-flex items-center justify-center gap-1.5 rounded-t-xl rounded-b-md bg-[#131313]/90 text-white px-4 py-2 text-[11px] tracking-[0.14em] uppercase hover:bg-[#6366F1]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Section
                  </button>
                </form>

                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <div
                      key={cat}
                      className="inline-flex items-center gap-1.5 rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 px-3 py-1.5 text-xs"
                    >
                      {editingCategoryOld === cat ? (
                        <>
                          <input
                            type="text"
                            value={editingCategoryValue}
                            onChange={(e) => setEditingCategoryValue(e.target.value)}
                            className="w-28 bg-white/10 rounded px-2 py-0.5 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => handleRenameProjectSection(cat)}
                            disabled={savingSectionsMeta}
                            className="rounded-t-xl rounded-b-md bg-[#6366F1] text-white px-2 py-0.5 text-[10px] uppercase"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingCategoryOld(null)}
                            className="text-[10px] text-white/60 px-1"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="font-medium text-[#F5F4F0]">{cat}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCategoryOld(cat);
                              setEditingCategoryValue(cat);
                            }}
                            title={`Rename ${cat}`}
                            className="p-1 text-white/60 hover:text-[#818CF8]"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProjectSection(cat)}
                            title={`Remove ${cat}`}
                            className="p-1 text-white/60 hover:text-red-600"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Search & Smooth Filter Pills */}
            <div className="space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-white/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={projectSearch}
                  onChange={(e) => setProjectSearch(e.target.value)}
                  placeholder="Search projects..."
                  className="w-full rounded-xl bg-white/[0.06] border border-white/15 pl-10 pr-4 py-2 text-sm"
                />
              </div>
              <SpringPillTabs
                groupId="admin-project-cat"
                ariaLabel="Filter admin projects"
                variant="dark"
                value={projectFilterCat}
                onChange={setProjectFilterCat}
                options={[
                  { id: "All", label: "All" },
                  ...categories.map((c) => ({ id: c, label: c })),
                  { id: "Hidden", label: "Hidden" },
                ]}
              />
            </div>

            {filteredProjects.length === 0 ? (
              <p className="text-sm text-white/55 py-8 text-center">
                No matching projects found.
              </p>
            ) : projectFilterCat === "All" && !projectSearch.trim() ? (
              <Reorder.Group
                axis="y"
                values={projects}
                onReorder={(next) => {
                  setProjects(next);
                  projectsOrderRef.current = next;
                }}
                className="space-y-3"
              >
                {projects.map((p, idx) => (
                  <HandleReorderItem
                    key={p.id}
                    value={p}
                    onDragEnd={() => {
                      void reorderProjects(
                        projectsOrderRef.current,
                        "Saved new project order."
                      );
                    }}
                  >
                    {(startDrag) => renderProjectRowBody(p, idx, true, startDrag)}
                  </HandleReorderItem>
                ))}
              </Reorder.Group>
            ) : (
              <div className="space-y-3">
                {filteredProjects.map((p) => {
                  const globalIdx = projects.findIndex((item) => item.id === p.id);
                  return (
                    <div
                      key={p.id}
                      className="rounded-2xl bg-white/[0.04] border border-white/12 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      {renderProjectRowBody(p, globalIdx, false)}
                    </div>
                  );
                })}
              </div>
            )}
            </FloatingGlassBox>
          </div>
        </div>
      )}

      {/* TAB 2: SERVICES CRUD */}
      {activeTab === "services" && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          <div className="xl:col-span-5">
            <FloatingGlassBox
              tone="dark"
              hoverLift={false}
              innerClassName="p-7 sm:p-9"
            >
              <form onSubmit={handleSaveService} className="space-y-4">
                <div className="flex items-center justify-between pb-4 border-b border-white/10">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#C6A464]">
                      Capabilities Editor
                    </p>
                    <h2 className="font-heading text-3xl text-[#F5F4F0] mt-0.5">
                      {editingServiceId ? "Update Service" : "Create Service"}
                    </h2>
                  </div>
                  {editingServiceId && (
                    <button
                      type="button"
                      onClick={resetServiceForm}
                      className="text-xs uppercase tracking-wider text-[#818CF8] hover:text-white transition-colors"
                    >
                      Cancel
                    </button>
                  )}
                </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={sNumber}
                onChange={(e) => setSNumber(e.target.value)}
                placeholder="01"
                className="rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                required
                value={sTitle}
                onChange={(e) => setSTitle(e.target.value)}
                placeholder="Service title"
                className="col-span-2 rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
              />
            </div>

            <textarea
              rows={2}
              required
              value={sSummary}
              onChange={(e) => setSSummary(e.target.value)}
              placeholder="Service summary..."
              className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
            />

            <textarea
              rows={3}
              value={sDetails}
              onChange={(e) => setSDetails(e.target.value)}
              placeholder="Bullet points (one per line)"
              className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
            />

            <button
              type="submit"
              disabled={savingService}
              className="w-full rounded-t-xl rounded-b-md bg-[#6366F1] border border-white/20 text-white py-3 text-xs tracking-[0.16em] uppercase hover:bg-[#4F46E5] transition-colors"
            >
              {savingService
                ? "Saving..."
                : editingServiceId
                  ? "Update Service"
                  : "Publish Service"}
            </button>
              </form>
            </FloatingGlassBox>
          </div>

          <div className="xl:col-span-7">
            <FloatingGlassBox
              tone="dark"
              hoverLift={false}
              innerClassName="p-7 sm:p-9 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#C6A464]">
                    Service Sequence
                  </p>
                  <h2 className="font-heading text-3xl text-[#F5F4F0] mt-0.5">
                    Services ({services.length})
                  </h2>
                  {services.length > 1 && (
                    <p className="text-[11px] text-white/55 mt-1">
                      Drag any service row to reorder live on the website
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {services.length > 1 && (
                    <button
                      type="button"
                      onClick={renumberServicesSequentially}
                      className="rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 text-[#F5F4F0] px-3.5 py-2 text-[11px] tracking-[0.14em] uppercase hover:border-[#818CF8]"
                    >
                      Renumber 01–{String(services.length).padStart(2, "0")}
                    </button>
                  )}
                  {services.length === 0 && (
                    <button
                      type="button"
                      onClick={seedDefaultServices}
                      className="rounded-t-xl rounded-b-md bg-[#6366F1] text-white px-4 py-2 text-[11px] tracking-[0.14em] uppercase"
                    >
                      Import Default 8 Services
                    </button>
                  )}
                </div>
              </div>

            <Reorder.Group
              axis="y"
              values={services}
              onReorder={(next) => {
                setServices(next);
                servicesOrderRef.current = next;
              }}
              className="space-y-3"
            >
              {services.map((s, idx) => (
                <HandleReorderItem
                  key={s.id}
                  value={s}
                  onDragEnd={() => {
                    void reorderServices(
                      servicesOrderRef.current,
                      "Saved new service order."
                    );
                  }}
                >
                  {(startDrag) => (
                    <>
                      <div className="flex items-start gap-3 min-w-0">
                        <button
                          type="button"
                          onPointerDown={startDrag}
                          aria-label={`Drag to reorder ${s.title}`}
                          className="touch-none p-1 -ml-1 mt-0.5 text-white/45 hover:text-white cursor-grab active:cursor-grabbing shrink-0"
                        >
                          <GripVertical className="w-4 h-4" />
                        </button>
                        <div className="min-w-0">
                          <p className="font-medium text-[#F5F4F0]">
                            <span className="text-[#818CF8] mr-2">{s.number}</span>
                            {s.title}
                            {idx === 0 && (
                              <span className="ml-2 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-t-xl rounded-b-md bg-[#6366F1]/25 text-[#A5B4FC] font-semibold">
                                First
                              </span>
                            )}
                            {!s.published && (
                              <span className="ml-2 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-t-xl rounded-b-md bg-amber-500/20 text-amber-200">
                                Hidden
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-white/55">{s.summary}</p>
                        </div>
                      </div>
                      <div
                        onPointerDown={(e) => e.stopPropagation()}
                        className="flex flex-wrap items-center gap-1.5 shrink-0"
                      >
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveService(idx, "first")}
                          title="Show First (#1)"
                          className="p-2 rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 text-[#F5F4F0] hover:border-[#818CF8] disabled:opacity-30"
                        >
                          <ArrowUpToLine className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => startEditService(s)}
                          title="Edit Service"
                          className="p-2 rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 text-[#F5F4F0] hover:border-[#818CF8]"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleServicePublished(s)}
                          title={s.published ? "Hide" : "Show"}
                          className="p-2 rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 text-[#F5F4F0] hover:border-[#818CF8]"
                        >
                          {s.published ? (
                            <Eye className="w-3.5 h-3.5" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteService(s)}
                          title="Delete Service"
                          className="p-2 rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 text-red-400 hover:border-red-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </HandleReorderItem>
              ))}
            </Reorder.Group>
            </FloatingGlassBox>
          </div>
        </div>
      )}

      {/* TAB 3: WEBSITE PAGE SECTIONS BUILDER */}
      {activeTab === "sections" && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          <div className="xl:col-span-5">
            <FloatingGlassBox
              tone="dark"
              hoverLift={false}
              innerClassName="p-7 sm:p-9"
            >
              <form onSubmit={handleSaveCustomSection} className="space-y-4">
                <div className="flex items-center justify-between pb-4 border-b border-white/10">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#C6A464]">
                      Page Builder
                    </p>
                    <h2 className="font-heading text-3xl text-[#F5F4F0] mt-0.5">
                      {editingSectionId ? "Update Section" : "Create Section"}
                    </h2>
                  </div>
                  {editingSectionId && (
                    <button
                      type="button"
                      onClick={resetSectionForm}
                      className="text-xs uppercase tracking-wider text-[#818CF8] hover:text-white transition-colors"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                  Page
                </label>
                <select
                  value={secPage}
                  onChange={(e) =>
                    setSecPage(e.target.value as CustomSectionItem["page"])
                  }
                  className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3 py-2.5 text-sm"
                >
                  <option value="home">Home</option>
                  <option value="studio">Studio</option>
                  <option value="services">Services</option>
                  <option value="about">About Us</option>
                  <option value="contact">Contact</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                  Eyebrow Label
                </label>
                <input
                  type="text"
                  value={secEyebrow}
                  onChange={(e) => setSecEyebrow(e.target.value)}
                  placeholder="05 / Material Studio"
                  className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                Section Heading *
              </label>
              <input
                type="text"
                required
                value={secTitle}
                onChange={(e) => setSecTitle(e.target.value)}
                placeholder="Bespoke Finishes & Detailing"
                className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                Body Text
              </label>
              <textarea
                rows={4}
                value={secBody}
                onChange={(e) => setSecBody(e.target.value)}
                placeholder="Write the section content..."
                className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                Optional Image (Upload or URL)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={secImageUrl}
                  onChange={(e) => setSecImageUrl(e.target.value)}
                  placeholder="/images/studio/living-warm-real.jpg"
                  className="flex-1 rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
                />
                <label className="inline-flex items-center gap-1.5 rounded-t-xl rounded-b-md bg-white/[0.12] text-white px-3.5 py-2.5 text-xs uppercase tracking-wider cursor-pointer hover:bg-[#6366F1] transition-colors shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingSectionPhoto ? "..." : "Upload"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleSectionPhotoUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={secCtaLabel}
                onChange={(e) => setSecCtaLabel(e.target.value)}
                placeholder="Button label (optional)"
                className="rounded-xl bg-white/[0.06] border border-white/15 px-3 py-2.5 text-sm"
              />
              <input
                type="text"
                value={secCtaHref}
                onChange={(e) => setSecCtaHref(e.target.value)}
                placeholder="/contact"
                className="rounded-xl bg-white/[0.06] border border-white/15 px-3 py-2.5 text-sm"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-[#F5F4F0]">
              <input
                type="checkbox"
                checked={secPublished}
                onChange={(e) => setSecPublished(e.target.checked)}
              />
              Published on website
            </label>

            <button
              type="submit"
              disabled={savingCustomSection}
              className="w-full inline-flex items-center justify-center gap-2 rounded-t-xl rounded-b-md bg-white/[0.12] text-white py-3.5 text-xs tracking-[0.16em] uppercase hover:bg-[#6366F1] transition-colors disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              {savingCustomSection
                ? "Saving..."
                : editingSectionId
                  ? "Update Section"
                  : "Publish Section"}
            </button>
              </form>
            </FloatingGlassBox>
          </div>

          <div className="xl:col-span-7">
            <FloatingGlassBox
              tone="dark"
              hoverLift={false}
              innerClassName="p-7 sm:p-9 space-y-5"
            >
              <div className="pb-4 border-b border-white/10">
                <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#C6A464]">
                  Active Page Sections
                </p>
                <h2 className="font-heading text-3xl text-[#F5F4F0] mt-0.5">
                  Website Sections ({customSections.length})
                </h2>
              </div>

            {customSections.length === 0 ? (
              <p className="text-sm text-white/55 py-8 text-center">
                No custom sections added yet. Use the editor to add a new section to Home, Studio, Services, About Us, or Contact.
              </p>
            ) : (
              <div className="divide-y divide-white/10">
                {customSections.map((sec) => (
                  <div
                    key={sec.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-t-xl rounded-b-md bg-[#6366F1]/25 text-[#A5B4FC] font-semibold">
                          {sec.page}
                        </span>
                        <span className="font-medium text-[#F5F4F0]">
                          {sec.title}
                        </span>
                        {!sec.published && (
                          <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-t-xl rounded-b-md bg-amber-500/20 text-amber-200">
                            Hidden
                          </span>
                        )}
                      </div>
                      {sec.body && (
                        <p className="text-xs text-white/55 line-clamp-2">
                          {sec.body}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditCustomSection(sec)}
                        title="Edit Section"
                        className="p-2 rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 text-[#F5F4F0] hover:border-[#818CF8]"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleCustomSectionPublished(sec)}
                        title={sec.published ? "Hide" : "Show"}
                        className="p-2 rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 text-[#F5F4F0] hover:border-[#818CF8]"
                      >
                        {sec.published ? (
                          <Eye className="w-3.5 h-3.5" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCustomSection(sec)}
                        title="Delete Section"
                        className="p-2 rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 hover:border-red-400 text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            </FloatingGlassBox>
          </div>
        </div>
      )}

      {/* TAB 4: PAGE TEXT & CONTACT DETAILS */}
      {activeTab === "settings" && (
        <div className="max-w-5xl">
          <FloatingGlassBox
            tone="dark"
            hoverLift={false}
            innerClassName="p-7 sm:p-9"
          >
            <form onSubmit={handleSaveSettings} className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#C6A464]">
                    Global Studio Copy
                  </p>
                  <h2 className="font-heading text-3xl text-[#F5F4F0] mt-0.5">
                    Site Copy, Contact Us, About Us &amp; Footer
                  </h2>
                  <p className="text-xs text-white/55 mt-1">
                    Changes saved here update the Footer, WhatsApp button, Contact Us page, and About Us page live across the site.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="rounded-t-xl rounded-b-md bg-[#6366F1] border border-white/20 text-white px-7 py-3 text-xs tracking-[0.16em] uppercase hover:bg-[#4F46E5] transition-colors shrink-0"
                >
                  {savingSettings ? "Saving..." : "Save All Changes"}
                </button>
              </div>

          {/* 1. Brand & Bottom Navbar (Footer) */}
          <div className="space-y-4">
            <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#818CF8] font-semibold">
              [ 01 · Brand &amp; Bottom Navbar (Footer) ]
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                  Studio / Brand Name (Footer &amp; Headings)
                </label>
                <input
                  type="text"
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                  Tagline (Top of Footer)
                </label>
                <input
                  type="text"
                  value={siteTagline}
                  onChange={(e) => setSiteTagline(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                  Footer Studio Bio
                </label>
                <textarea
                  rows={2}
                  value={siteFooterBio}
                  onChange={(e) => setSiteFooterBio(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                  Footer Bottom Copyright Text
                </label>
                <input
                  type="text"
                  value={siteCopyright}
                  onChange={(e) => setSiteCopyright(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
          </div>

          {/* 2. Contact Us Page & Connect Links */}
          <div className="space-y-4 pt-4 border-t border-white/10">
            <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#818CF8] font-semibold">
              [ 02 · Contact Us Page, Footer Connect &amp; WhatsApp ]
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                  Studio Location (Footer, Contact &amp; About)
                </label>
                <input
                  type="text"
                  value={siteLocation}
                  onChange={(e) => setSiteLocation(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                  Call Phone Number (Footer &amp; Contact)
                </label>
                <input
                  type="text"
                  value={sitePhone}
                  onChange={(e) => setSitePhone(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                  WhatsApp Number (Floating Button &amp; Contact)
                </label>
                <input
                  type="text"
                  value={siteWhatsapp}
                  onChange={(e) => setSiteWhatsapp(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                  Email Address (Footer &amp; Contact)
                </label>
                <input
                  type="email"
                  value={siteEmail}
                  onChange={(e) => setSiteEmail(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                  Instagram Handle (e.g. @Rushita_interiors)
                </label>
                <input
                  type="text"
                  value={siteInstagram}
                  onChange={(e) => setSiteInstagram(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                  Contact Us Hero Heading
                </label>
                <input
                  type="text"
                  value={siteContactHeading}
                  onChange={(e) => setSiteContactHeading(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                  Contact Us Subtitle
                </label>
                <textarea
                  rows={2}
                  value={siteContactSubtitle}
                  onChange={(e) => setSiteContactSubtitle(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
          </div>

          {/* 3. About Us Page */}
          <div className="space-y-4 pt-4 border-t border-white/10">
            <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#818CF8] font-semibold">
              [ 03 · About Us Story, Mission, Vision &amp; Commitments ]
            </p>
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-1">
                <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                  About Us Hero Heading
                </label>
                <input
                  type="text"
                  value={siteAboutHeading}
                  onChange={(e) => setSiteAboutHeading(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                  About Us Story — Paragraph 1
                </label>
                <textarea
                  rows={3}
                  value={siteAboutStory1}
                  onChange={(e) => setSiteAboutStory1(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                  About Us Story — Paragraph 2
                </label>
                <textarea
                  rows={3}
                  value={siteAboutStory2}
                  onChange={(e) => setSiteAboutStory2(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                    Mission Statement
                  </label>
                  <textarea
                    rows={3}
                    value={siteMission}
                    onChange={(e) => setSiteMission(e.target.value)}
                    className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                    Vision Statement
                  </label>
                  <textarea
                    rows={3}
                    value={siteVision}
                    onChange={(e) => setSiteVision(e.target.value)}
                    className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                  Why Choose Us — Commitments (one per line)
                </label>
                <textarea
                  rows={4}
                  value={siteCommitments}
                  onChange={(e) => setSiteCommitments(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={savingSettings}
            className="rounded-t-xl rounded-b-md bg-[#6366F1] border border-white/20 text-white px-7 py-3 text-xs tracking-[0.16em] uppercase hover:bg-[#4F46E5] transition-colors"
          >
            {savingSettings ? "Saving..." : "Save All Changes"}
          </button>
            </form>
          </FloatingGlassBox>
        </div>
      )}

      {/* TAB 5: ENQUIRIES CRM WORKSPACE */}
      {activeTab === "enquiries" && (
        <EnquiriesCrmTab
          enquiries={enquiries}
          studioName={siteName}
          crmSchemaNeedsUpgrade={crmSchemaNeedsUpgrade}
          onUpdateEnquiry={handleUpdateEnquiry}
          onBulkMarkRead={handleBulkMarkRead}
          onDeleteEnquiry={handleDeleteEnquiryById}
          onBulkDeleteEnquiries={handleBulkDeleteEnquiries}
          onCreateManualEnquiry={handleCreateManualEnquiry}
          onNotify={showNotice}
        />
      )}

      {/* TAB 6: ADMINS */}
      {activeTab === "admins" && (
        <div className="max-w-4xl">
          <FloatingGlassBox
            tone="dark"
            hoverLift={false}
            innerClassName="p-7 sm:p-9 space-y-6"
          >
            <div className="space-y-1 pb-4 border-b border-white/10">
              <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#C6A464]">
                Permissions
              </p>
              <h2 className="font-heading text-3xl text-[#F5F4F0]">
                Admin Access ({admins.length})
              </h2>
              <p className="text-xs text-white/55">
                Create the account in Supabase Authentication → Users first, then enter their email below to grant Studio Portal access.
              </p>
            </div>

            <form onSubmit={handleAddAdmin} className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                required
                value={newAdminEmail}
                onChange={(e) => setNewAdminEmail(e.target.value)}
                placeholder="newadmin@gruhamspaces.in"
                className="flex-1 rounded-xl border px-4 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={addingAdmin}
                className="rounded-t-xl rounded-b-md bg-[#6366F1] border border-white/20 text-white px-6 py-2.5 text-xs tracking-[0.16em] uppercase hover:bg-[#4F46E5] transition-colors disabled:opacity-50"
              >
                {addingAdmin ? "Adding..." : "+ Grant Access"}
              </button>
            </form>

            <div className="divide-y divide-white/10">
              {admins.map((adm) => (
                <div
                  key={adm.user_id}
                  className="py-3.5 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-medium text-[#F5F4F0]">
                      {adm.email}
                    </p>
                    <p className="text-[11px] text-white/55">
                      {adm.email.toLowerCase() === userEmail?.toLowerCase()
                        ? "Current active session"
                        : "Approved studio admin"}
                    </p>
                  </div>
                  {adm.email.toLowerCase() !== userEmail?.toLowerCase() && (
                    <button
                      type="button"
                      onClick={() => handleRemoveAdmin(adm)}
                      className="rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 px-3.5 py-1.5 text-[10px] uppercase tracking-wider text-red-400 hover:border-red-400"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>
          </FloatingGlassBox>
        </div>
      )}
    </div>
  );
}
