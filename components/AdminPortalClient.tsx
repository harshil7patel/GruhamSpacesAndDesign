"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  BRAND,
  PROJECTS,
  PROJECT_CATEGORIES,
  SERVICES,
  ProjectCategory,
  ProjectStatus,
} from "@/lib/site-data";
import {
  Check,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FolderKanban,
  Layers,
  Lock,
  LogOut,
  Mail,
  Pencil,
  Phone,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
  Users,
} from "lucide-react";

type AdminTab = "projects" | "services" | "settings" | "enquiries" | "admins";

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

interface EnquiryRow {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  space_type: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

const CATEGORIES = PROJECT_CATEGORIES.filter(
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
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRow[]>([]);
  const [admins, setAdmins] = useState<AdminUserRow[]>([]);
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [addingAdmin, setAddingAdmin] = useState(false);

  // Search & filters
  const [projectSearch, setProjectSearch] = useState("");
  const [projectFilterCat, setProjectFilterCat] = useState<string>("All");
  const [enquiryFilter, setEnquiryFilter] = useState<"all" | "unread" | "read">("all");
  const [enquirySearch, setEnquirySearch] = useState("");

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

  // Site Settings state
  const [siteTagline, setSiteTagline] = useState(BRAND.tagline);
  const [sitePhone, setSitePhone] = useState(BRAND.phoneDisplay);
  const [siteEmail, setSiteEmail] = useState(BRAND.email);
  const [siteInstagram, setSiteInstagram] = useState(BRAND.instagramHandle);
  const [siteLocation, setSiteLocation] = useState(BRAND.location);
  const [siteMission, setSiteMission] = useState(
    "Deliver design solutions that inspire and enhance lifestyles."
  );
  const [siteVision, setSiteVision] = useState(
    "To be a trusted partner in space transformation across Vadodara and beyond."
  );
  const [savingSettings, setSavingSettings] = useState(false);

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
    if (enqRes.data) setEnquiries(enqRes.data as EnquiryRow[]);
    if (admRes.data) setAdmins(admRes.data as AdminUserRow[]);
    if (setRes.data) {
      for (const row of setRes.data as Array<{
        key: string;
        value: Record<string, string>;
      }>) {
        if (row.key === "contact" && row.value) {
          if (row.value.tagline) setSiteTagline(row.value.tagline);
          if (row.value.phone) setSitePhone(row.value.phone);
          if (row.value.email) setSiteEmail(row.value.email);
          if (row.value.instagram) setSiteInstagram(row.value.instagram);
          if (row.value.location) setSiteLocation(row.value.location);
          if (row.value.mission) setSiteMission(row.value.mission);
          if (row.value.vision) setSiteVision(row.value.vision);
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

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !supabase) return;

    setUploadingPhoto(true);
    const ext = file.name.split(".").pop() || "jpg";
    const fileName = `${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/, ""))}.${ext}`;

    const { error } = await supabase.storage
      .from("project-photos")
      .upload(fileName, file, { upsert: false });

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
      const ext = file.name.split(".").pop() || "jpg";
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${slugify(file.name.replace(/\.[^.]+$/, ""))}.${ext}`;
      const { error } = await supabase.storage
        .from("project-photos")
        .upload(fileName, file, { upsert: false });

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
      dataToSave: typeof basePayload & { gallery_images?: string[] }
    ) => {
      if (editingProjectId) {
        return supabase
          .from("projects")
          .update(dataToSave)
          .eq("id", editingProjectId);
      }
      return supabase.from("projects").insert(dataToSave);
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
      setProjectFormError(error.message);
      showNotice(`Save failed: ${error.message}`);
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

    const { error } = await supabase.from("site_settings").upsert(
      {
        key: "contact",
        value: {
          tagline: siteTagline,
          phone: sitePhone,
          email: siteEmail,
          instagram: siteInstagram,
          location: siteLocation,
          mission: siteMission,
          vision: siteVision,
        },
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    );

    if (error) showNotice(`Save error: ${error.message}`);
    else showNotice("Page text & contact details saved.");
    setSavingSettings(false);
  };

  // ===== Enquiries =====
  const toggleEnquiryRead = async (enq: EnquiryRow) => {
    if (!supabase) return;
    await supabase
      .from("enquiries")
      .update({ is_read: !enq.is_read })
      .eq("id", enq.id);
    await loadAllAdminData();
  };

  const deleteEnquiry = async (enq: EnquiryRow) => {
    if (!supabase) return;
    await supabase.from("enquiries").delete().eq("id", enq.id);
    await loadAllAdminData();
    showNotice("Enquiry deleted.");
  };

  const exportEnquiriesCsv = () => {
    const header = ["Date", "Name", "Phone", "Email", "Space Type", "Status", "Message"];
    const rows = enquiries.map((e) => [
      new Date(e.created_at).toISOString(),
      e.name,
      e.phone,
      e.email ?? "",
      e.space_type,
      e.is_read ? "Read" : "New",
      e.message.replace(/"/g, '""'),
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((cell) => `"${cell}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gruham-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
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
      <div className="max-w-lg mx-auto bg-white/60 backdrop-blur-xl rounded-3xl p-8 sm:p-10 border border-white/60 shadow-xl space-y-4 text-center">
        <Lock className="w-8 h-8 text-[#6366F1] mx-auto" />
        <h1 className="font-heading text-4xl text-[#131313]">
          Connect Supabase First
        </h1>
        <p className="text-sm text-[#525252]">
          Add <strong>NEXT_PUBLIC_SUPABASE_ANON_KEY</strong> to{" "}
          <code className="px-1.5 py-0.5 rounded bg-black/5">.env.local</code>.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-md mx-auto bg-white/60 backdrop-blur-xl rounded-3xl p-10 border border-white/60 text-center text-sm text-[#525252]">
        Checking studio session...
      </div>
    );
  }

  if (!userEmail) {
    return (
      <form
        onSubmit={handleLogin}
        className="max-w-md mx-auto bg-white/60 backdrop-blur-xl rounded-3xl p-8 sm:p-10 border border-white/60 shadow-xl space-y-5"
      >
        <div className="space-y-1 text-center">
          <Lock className="w-7 h-7 text-[#6366F1] mx-auto mb-2" />
          <h1 className="font-heading text-4xl text-[#131313]">Studio Portal</h1>
          <p className="text-xs tracking-[0.16em] uppercase text-[#525252]">
            Authorized Admins Only
          </p>
        </div>

        {authError && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-xs text-red-900">
            {authError}
          </div>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="admin-email"
            className="block text-xs tracking-[0.14em] uppercase text-[#131313]/80"
          >
            Email
          </label>
          <input
            id="admin-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@rushitainteriors.in"
            className="w-full rounded-xl bg-white/75 border border-[#131313]/15 px-4 py-3 text-sm text-[#131313] focus:outline-none focus:border-[#6366F1]"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="admin-password"
            className="block text-xs tracking-[0.14em] uppercase text-[#131313]/80"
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
            className="w-full rounded-xl bg-white/75 border border-[#131313]/15 px-4 py-3 text-sm text-[#131313] focus:outline-none focus:border-[#6366F1]"
          />
        </div>

        <button
          type="submit"
          disabled={signingIn}
          className="w-full rounded-full bg-[#131313]/85 backdrop-blur-xl border border-white/20 text-[#F5F5F5] py-3.5 text-xs tracking-[0.16em] uppercase font-medium hover:bg-[#6366F1] transition-colors disabled:opacity-50"
        >
          {signingIn ? "Signing In..." : "Sign In"}
        </button>
      </form>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto bg-white/60 backdrop-blur-xl rounded-3xl p-8 sm:p-10 border border-white/60 shadow-xl space-y-5 text-center">
        <h1 className="font-heading text-3xl text-[#131313]">Access Denied</h1>
        <p className="text-sm text-[#525252]">
          Signed in as <strong>{userEmail}</strong>, which is not in{" "}
          <code className="px-1 rounded bg-black/5">admin_users</code>.
        </p>
        <button
          type="button"
          onClick={handleSignOut}
          className="rounded-full bg-[#131313] text-white px-6 py-2.5 text-xs tracking-[0.16em] uppercase"
        >
          Sign Out
        </button>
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

  const filteredEnquiries = enquiries.filter((item) => {
    const matchesRead =
      enquiryFilter === "all"
        ? true
        : enquiryFilter === "unread"
          ? !item.is_read
          : item.is_read;
    const q = enquirySearch.toLowerCase().trim();
    const matchesQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.phone.toLowerCase().includes(q) ||
      item.message.toLowerCase().includes(q);
    return matchesRead && matchesQuery;
  });

  return (
    <div className="w-full max-w-[1600px] mx-auto px-2 sm:px-6 space-y-8">
      {/* Header Bar */}
      <div className="bg-white/60 backdrop-blur-xl rounded-3xl p-6 sm:p-8 border border-white/60 shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[11px] tracking-[0.18em] uppercase text-[#6366F1] font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>Admin Session Active</span>
          </div>
          <h1 className="font-heading text-4xl sm:text-5xl text-[#131313]">
            Gruham Studio Portal
          </h1>
          <p className="text-xs text-[#525252]">Signed in as {userEmail}</p>
        </div>

        {/* Live Overview Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {[
            { label: "Published", val: publishedCount },
            { label: "Hidden", val: hiddenCount },
            { label: "Unread Enquiries", val: unreadCount },
            { label: "Services", val: services.length },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl bg-white/70 border border-white/80 px-4 py-3 text-center"
            >
              <p className="font-heading text-2xl sm:text-3xl text-[#131313]">
                {stat.val}
              </p>
              <p className="text-[10px] tracking-[0.16em] uppercase text-[#525252]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center gap-2 rounded-full bg-[#131313]/85 text-white px-5 py-2.5 text-xs tracking-[0.16em] uppercase hover:bg-[#6366F1] transition-colors self-start lg:self-auto"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>

      {notice && (
        <div className="rounded-2xl bg-[#131313]/85 backdrop-blur-xl text-white px-5 py-3.5 text-xs tracking-[0.14em] uppercase border border-white/20 shadow-lg">
          {notice}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2.5">
        {[
          {
            id: "projects" as AdminTab,
            label: `Projects (${projects.length})`,
            Icon: FolderKanban,
          },
          {
            id: "services" as AdminTab,
            label: `Services (${services.length})`,
            Icon: Layers,
          },
          {
            id: "settings" as AdminTab,
            label: "Page Text & Contact",
            Icon: Settings,
          },
          {
            id: "enquiries" as AdminTab,
            label: `Enquiries (${enquiries.length}${unreadCount ? ` · ${unreadCount} new` : ""})`,
            Icon: Mail,
          },
          {
            id: "admins" as AdminTab,
            label: `Admins (${admins.length})`,
            Icon: Users,
          },
        ].map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs tracking-[0.14em] uppercase backdrop-blur-xl transition-colors ${
                active
                  ? "bg-[#131313]/85 text-white border border-white/20"
                  : "bg-white/55 text-[#131313]/80 border border-white/60 hover:bg-white/80"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: PROJECTS CRUD */}
      {activeTab === "projects" && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          {/* Add / Edit Form */}
          <form
            onSubmit={handleSaveProject}
            className="xl:col-span-5 bg-white/60 backdrop-blur-xl rounded-3xl p-7 sm:p-9 border border-white/60 shadow-lg space-y-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-3xl text-[#131313]">
                {editingProjectId ? "Edit Project" : "Add New Project"}
              </h2>
              {editingProjectId && (
                <button
                  type="button"
                  onClick={resetProjectForm}
                  className="text-xs uppercase tracking-wider text-[#6366F1]"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[11px] tracking-[0.14em] uppercase text-[#525252]">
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
                className="w-full rounded-xl bg-white/75 border border-[#131313]/15 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] tracking-[0.14em] uppercase text-[#525252]">
                  Category
                </label>
                <select
                  value={pCategory}
                  onChange={(e) => setPCategory(e.target.value as ProjectCategory)}
                  className="w-full rounded-xl bg-white/75 border border-[#131313]/15 px-3 py-2.5 text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] tracking-[0.14em] uppercase text-[#525252]">
                  Status Label
                </label>
                <select
                  value={pStatus}
                  onChange={(e) => setPStatus(e.target.value as ProjectStatus)}
                  className="w-full rounded-xl bg-white/75 border border-[#131313]/15 px-3 py-2.5 text-sm"
                >
                  <option value="Design concept">Design concept</option>
                  <option value="Completed project">Completed project</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] tracking-[0.14em] uppercase text-[#525252]">
                Cover Photo (Upload or URL) *
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  value={pImageUrl}
                  onChange={(e) => setPImageUrl(e.target.value)}
                  placeholder="/images/studio/hero-lounge.jpg"
                  className="flex-1 rounded-xl bg-white/75 border border-[#131313]/15 px-3.5 py-2.5 text-sm"
                />
                <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#131313]/85 text-white px-3.5 py-2.5 text-xs uppercase tracking-wider cursor-pointer hover:bg-[#6366F1] transition-colors shrink-0">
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
                <label className="text-[11px] tracking-[0.14em] uppercase text-[#525252]">
                  Project Photos (Cover First + Side Row)
                </label>
                <label className="inline-flex items-center gap-1.5 rounded-full bg-white/80 border border-[#131313]/15 px-3 py-1 text-[10px] uppercase tracking-wider cursor-pointer hover:border-[#6366F1]">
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
                      <span className="absolute bottom-1 left-1 rounded-full bg-[#6366F1] text-white px-2 py-0.5 text-[9px] uppercase tracking-wider">
                        Front
                      </span>
                    </div>
                  )}
                  {pGalleryImages.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="relative w-24 h-20 shrink-0 rounded-xl overflow-hidden border border-[#131313]/15 bg-black/5 group"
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
                        className="absolute bottom-1 left-1 rounded-full bg-black/75 text-white px-2 py-0.5 text-[9px] uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity"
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
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/75 text-white text-[10px] flex items-center justify-center"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[11px] tracking-[0.14em] uppercase text-[#525252]">
                Short Summary *
              </label>
              <input
                type="text"
                required
                value={pSummary}
                onChange={(e) => setPSummary(e.target.value)}
                placeholder="One-line overview..."
                className="w-full rounded-xl bg-white/75 border border-[#131313]/15 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] tracking-[0.14em] uppercase text-[#525252]">
                Description
              </label>
              <textarea
                rows={3}
                value={pDescription}
                onChange={(e) => setPDescription(e.target.value)}
                placeholder="Full project details..."
                className="w-full rounded-xl bg-white/75 border border-[#131313]/15 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] tracking-[0.14em] uppercase text-[#525252]">
                Highlights (one per line)
              </label>
              <textarea
                rows={3}
                value={pHighlights}
                onChange={(e) => setPHighlights(e.target.value)}
                placeholder={"Composed seating layout\nConcealed storage"}
                className="w-full rounded-xl bg-white/75 border border-[#131313]/15 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] tracking-[0.14em] uppercase text-[#525252]">
                  Before Photo URL (optional)
                </label>
                <input
                  type="text"
                  value={pBeforeUrl}
                  onChange={(e) => setPBeforeUrl(e.target.value)}
                  placeholder="/images/studio/real-living-before.jpg"
                  className="w-full rounded-xl bg-white/75 border border-[#131313]/15 px-3 py-2 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] tracking-[0.14em] uppercase text-[#525252]">
                  After Photo URL (optional)
                </label>
                <input
                  type="text"
                  value={pAfterUrl}
                  onChange={(e) => setPAfterUrl(e.target.value)}
                  placeholder="/images/studio/real-living-after.jpg"
                  className="w-full rounded-xl bg-white/75 border border-[#131313]/15 px-3 py-2 text-xs"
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
              <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2.5 text-xs text-red-900">
                {projectFormError}
              </div>
            )}

            <button
              type="submit"
              disabled={savingProject}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#131313]/85 text-white py-3.5 text-xs tracking-[0.16em] uppercase hover:bg-[#6366F1] transition-colors disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              {savingProject
                ? "Saving..."
                : editingProjectId
                  ? "Update Project"
                  : "Add Project"}
            </button>
          </form>

          {/* Existing Projects List */}
          <div className="xl:col-span-7 bg-white/60 backdrop-blur-xl rounded-3xl p-7 sm:p-9 border border-white/60 shadow-lg space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-heading text-3xl text-[#131313]">
                All Projects ({filteredProjects.length})
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={createSampleProject}
                  className="rounded-full bg-[#131313]/85 text-white px-4 py-2 text-[11px] tracking-[0.14em] uppercase hover:bg-[#6366F1] transition-colors"
                >
                  + Sample Project
                </button>
                <button
                  type="button"
                  onClick={seedDefaultProjects}
                  className="rounded-full bg-[#6366F1] text-white px-4 py-2 text-[11px] tracking-[0.14em] uppercase"
                >
                  Import All Concepts
                </button>
              </div>
            </div>

            {/* Search & Filter Bar */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#525252] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={projectSearch}
                  onChange={(e) => setProjectSearch(e.target.value)}
                  placeholder="Search projects..."
                  className="w-full rounded-xl bg-white/75 border border-[#131313]/15 pl-10 pr-4 py-2 text-sm"
                />
              </div>
              <select
                value={projectFilterCat}
                onChange={(e) => setProjectFilterCat(e.target.value)}
                className="rounded-xl bg-white/75 border border-[#131313]/15 px-3.5 py-2 text-sm"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
                <option value="Hidden">Hidden Only</option>
              </select>
            </div>

            {filteredProjects.length === 0 ? (
              <p className="text-sm text-[#525252] py-8 text-center">
                No matching projects found.
              </p>
            ) : (
              <div className="divide-y divide-[#131313]/10">
                {filteredProjects.map((p) => (
                  <div
                    key={p.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.image_url}
                        alt={p.title}
                        className="w-16 h-12 rounded-lg object-cover shrink-0 border border-black/10"
                      />
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-[#131313] truncate">
                            {p.title}
                          </span>
                          <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#131313]/10 text-[#131313]">
                            {p.category}
                          </span>
                          {!p.published && (
                            <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-900">
                              Hidden
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#525252] truncate">
                          {p.status} · {p.summary}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <a
                        href={`/projects/${p.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Open live page"
                        className="p-2 rounded-full bg-white/70 border border-[#131313]/15 hover:border-[#6366F1]"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => toggleProjectFeatured(p)}
                        title={p.featured ? "Unfeature" : "Feature on Home"}
                        className={`p-2 rounded-full border transition-colors ${
                          p.featured
                            ? "bg-[#6366F1] border-[#6366F1] text-white"
                            : "bg-white/70 border-[#131313]/15 hover:border-[#6366F1]"
                        }`}
                      >
                        <Star className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditProject(p)}
                        title="Edit"
                        className="p-2 rounded-full bg-white/70 border border-[#131313]/15 hover:border-[#6366F1]"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleProjectPublished(p)}
                        title={p.published ? "Hide" : "Show"}
                        className="p-2 rounded-full bg-white/70 border border-[#131313]/15 hover:border-[#6366F1]"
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
                            className="rounded-full bg-red-600 text-white px-3 py-1 text-[10px] tracking-wider uppercase"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-full bg-white/80 border border-[#131313]/15 px-2.5 py-1 text-[10px] tracking-wider uppercase"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(p.id)}
                          title="Delete"
                          className="p-2 rounded-full bg-white/70 border border-[#131313]/15 hover:border-red-500 text-red-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: SERVICES CRUD */}
      {activeTab === "services" && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSaveService}
            className="xl:col-span-5 bg-white/60 backdrop-blur-xl rounded-3xl p-7 sm:p-9 border border-white/60 shadow-lg space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-3xl text-[#131313]">
                {editingServiceId ? "Edit Service" : "Add Service"}
              </h2>
              {editingServiceId && (
                <button
                  type="button"
                  onClick={resetServiceForm}
                  className="text-xs uppercase tracking-wider text-[#6366F1]"
                >
                  Cancel
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3">
              <input
                type="text"
                value={sNumber}
                onChange={(e) => setSNumber(e.target.value)}
                placeholder="01"
                className="rounded-xl bg-white/75 border border-[#131313]/15 px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                required
                value={sTitle}
                onChange={(e) => setSTitle(e.target.value)}
                placeholder="Service title"
                className="col-span-2 rounded-xl bg-white/75 border border-[#131313]/15 px-3.5 py-2.5 text-sm"
              />
            </div>

            <textarea
              rows={2}
              required
              value={sSummary}
              onChange={(e) => setSSummary(e.target.value)}
              placeholder="Service summary..."
              className="w-full rounded-xl bg-white/75 border border-[#131313]/15 px-3.5 py-2.5 text-sm"
            />

            <textarea
              rows={3}
              value={sDetails}
              onChange={(e) => setSDetails(e.target.value)}
              placeholder="Bullet points (one per line)"
              className="w-full rounded-xl bg-white/75 border border-[#131313]/15 px-3.5 py-2.5 text-sm"
            />

            <button
              type="submit"
              disabled={savingService}
              className="w-full rounded-full bg-[#131313]/85 text-white py-3 text-xs tracking-[0.16em] uppercase hover:bg-[#6366F1] transition-colors"
            >
              {savingService
                ? "Saving..."
                : editingServiceId
                  ? "Update Service"
                  : "Add Service"}
            </button>
          </form>

          <div className="xl:col-span-7 bg-white/60 backdrop-blur-xl rounded-3xl p-7 sm:p-9 border border-white/60 shadow-lg space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-3xl text-[#131313]">
                Services ({services.length})
              </h2>
              {services.length === 0 && (
                <button
                  type="button"
                  onClick={seedDefaultServices}
                  className="rounded-full bg-[#6366F1] text-white px-4 py-2 text-[11px] tracking-[0.14em] uppercase"
                >
                  Import Default 8 Services
                </button>
              )}
            </div>

            <div className="divide-y divide-[#131313]/10">
              {services.map((s) => (
                <div
                  key={s.id}
                  className="py-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-medium text-[#131313]">
                      <span className="text-[#6366F1] mr-2">{s.number}</span>
                      {s.title}
                      {!s.published && (
                        <span className="ml-2 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-900">
                          Hidden
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-[#525252]">{s.summary}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditService(s)}
                      className="p-2 rounded-full bg-white/70 border border-[#131313]/15"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleServicePublished(s)}
                      className="p-2 rounded-full bg-white/70 border border-[#131313]/15"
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
                      className="p-2 rounded-full bg-white/70 border border-[#131313]/15 text-red-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PAGE TEXT & CONTACT DETAILS */}
      {activeTab === "settings" && (
        <form
          onSubmit={handleSaveSettings}
          className="max-w-4xl bg-white/60 backdrop-blur-xl rounded-3xl p-7 sm:p-9 border border-white/60 shadow-lg space-y-5"
        >
          <h2 className="font-heading text-3xl text-[#131313]">
            Page Text &amp; Contact Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[11px] tracking-[0.14em] uppercase text-[#525252]">
                Tagline
              </label>
              <input
                type="text"
                value={siteTagline}
                onChange={(e) => setSiteTagline(e.target.value)}
                className="w-full rounded-xl bg-white/75 border border-[#131313]/15 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] tracking-[0.14em] uppercase text-[#525252]">
                Location
              </label>
              <input
                type="text"
                value={siteLocation}
                onChange={(e) => setSiteLocation(e.target.value)}
                className="w-full rounded-xl bg-white/75 border border-[#131313]/15 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] tracking-[0.14em] uppercase text-[#525252]">
                Phone &amp; WhatsApp
              </label>
              <input
                type="text"
                value={sitePhone}
                onChange={(e) => setSitePhone(e.target.value)}
                className="w-full rounded-xl bg-white/75 border border-[#131313]/15 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] tracking-[0.14em] uppercase text-[#525252]">
                Email
              </label>
              <input
                type="email"
                value={siteEmail}
                onChange={(e) => setSiteEmail(e.target.value)}
                className="w-full rounded-xl bg-white/75 border border-[#131313]/15 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="text-[11px] tracking-[0.14em] uppercase text-[#525252]">
                Instagram Handle
              </label>
              <input
                type="text"
                value={siteInstagram}
                onChange={(e) => setSiteInstagram(e.target.value)}
                className="w-full rounded-xl bg-white/75 border border-[#131313]/15 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="text-[11px] tracking-[0.14em] uppercase text-[#525252]">
                Mission Statement
              </label>
              <textarea
                rows={2}
                value={siteMission}
                onChange={(e) => setSiteMission(e.target.value)}
                className="w-full rounded-xl bg-white/75 border border-[#131313]/15 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="text-[11px] tracking-[0.14em] uppercase text-[#525252]">
                Vision Statement
              </label>
              <textarea
                rows={2}
                value={siteVision}
                onChange={(e) => setSiteVision(e.target.value)}
                className="w-full rounded-xl bg-white/75 border border-[#131313]/15 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingSettings}
            className="rounded-full bg-[#131313]/85 text-white px-7 py-3 text-xs tracking-[0.16em] uppercase hover:bg-[#6366F1] transition-colors"
          >
            {savingSettings ? "Saving..." : "Save Changes"}
          </button>
        </form>
      )}

      {/* TAB 4: ENQUIRIES INBOX */}
      {activeTab === "enquiries" && (
        <div className="bg-white/60 backdrop-blur-xl rounded-3xl p-7 sm:p-9 border border-white/60 shadow-lg space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="font-heading text-3xl text-[#131313]">
              All Enquiries ({filteredEnquiries.length})
            </h2>
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-[#525252] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={enquirySearch}
                  onChange={(e) => setEnquirySearch(e.target.value)}
                  placeholder="Search enquiries..."
                  className="rounded-xl bg-white/75 border border-[#131313]/15 pl-9 pr-3 py-2 text-xs"
                />
              </div>
              <select
                value={enquiryFilter}
                onChange={(e) =>
                  setEnquiryFilter(e.target.value as "all" | "unread" | "read")
                }
                className="rounded-xl bg-white/75 border border-[#131313]/15 px-3 py-2 text-xs"
              >
                <option value="all">All</option>
                <option value="unread">Unread Only</option>
                <option value="read">Read</option>
              </select>
              {enquiries.length > 0 && (
                <button
                  type="button"
                  onClick={exportEnquiriesCsv}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#131313]/85 text-white px-4 py-2 text-[11px] tracking-[0.14em] uppercase hover:bg-[#6366F1]"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
              )}
            </div>
          </div>

          {filteredEnquiries.length === 0 ? (
            <p className="text-sm text-[#525252] py-6">No matching enquiries.</p>
          ) : (
            <div className="divide-y divide-[#131313]/10">
              {filteredEnquiries.map((item) => (
                <div
                  key={item.id}
                  className="py-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-medium text-[#131313]">
                        {item.name}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#6366F1]/15 text-[#6366F1] font-medium">
                        {item.space_type}
                      </span>
                      {!item.is_read && (
                        <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#131313] text-white">
                          New
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#525252]">
                      {item.phone} {item.email ? `· ${item.email}` : ""} ·{" "}
                      {new Date(item.created_at).toLocaleString()}
                    </p>
                    <p className="text-sm text-[#131313]/90">{item.message}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={`tel:${item.phone}`}
                      title="Call"
                      className="p-2 rounded-full bg-white/70 border border-[#131313]/15 hover:border-[#6366F1]"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href={`https://wa.me/${item.phone.replace(/[^0-9]/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full bg-[#131313]/85 text-white px-4 py-2 text-[10px] tracking-[0.14em] uppercase hover:bg-[#6366F1] transition-colors"
                    >
                      WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => toggleEnquiryRead(item)}
                      title={item.is_read ? "Mark Unread" : "Mark Read"}
                      className="p-2 rounded-full bg-white/70 border border-[#131313]/15 hover:border-[#6366F1]"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteEnquiry(item)}
                      title="Delete Enquiry"
                      className="p-2 rounded-full bg-white/70 border border-[#131313]/15 text-red-700 hover:border-red-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: ADMINS */}
      {activeTab === "admins" && (
        <div className="max-w-4xl bg-white/60 backdrop-blur-xl rounded-3xl p-7 sm:p-9 border border-white/60 shadow-lg space-y-6">
          <div className="space-y-1">
            <h2 className="font-heading text-3xl text-[#131313]">
              Manage Admins ({admins.length})
            </h2>
            <p className="text-xs text-[#525252]">
              Create the user in Supabase Authentication → Users first, then
              enter their email below to grant admin access—no SQL needed.
            </p>
          </div>

          <form onSubmit={handleAddAdmin} className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              required
              value={newAdminEmail}
              onChange={(e) => setNewAdminEmail(e.target.value)}
              placeholder="newadmin@example.com"
              className="flex-1 rounded-xl bg-white/75 border border-[#131313]/15 px-4 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={addingAdmin}
              className="rounded-full bg-[#131313]/85 text-white px-6 py-2.5 text-xs tracking-[0.16em] uppercase hover:bg-[#6366F1] transition-colors disabled:opacity-50"
            >
              {addingAdmin ? "Adding..." : "+ Add Admin"}
            </button>
          </form>

          <div className="divide-y divide-[#131313]/10">
            {admins.map((adm) => (
              <div
                key={adm.user_id}
                className="py-3.5 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-medium text-[#131313]">
                    {adm.email}
                  </p>
                  <p className="text-[11px] text-[#525252]">
                    {adm.email.toLowerCase() === userEmail?.toLowerCase()
                      ? "Current session"
                      : "Approved admin"}
                  </p>
                </div>
                {adm.email.toLowerCase() !== userEmail?.toLowerCase() && (
                  <button
                    type="button"
                    onClick={() => handleRemoveAdmin(adm)}
                    className="rounded-full bg-white/70 border border-[#131313]/15 px-3.5 py-1.5 text-[10px] uppercase tracking-wider text-red-700 hover:border-red-500"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
