"use client";

import { useEffect, useMemo, useState } from "react";
import { FloatingGlassBox } from "@/components/FloatingGlassBox";
import { SpringPillTabs } from "@/components/SpringPillTabs";
import {
  Calendar,
  Check,
  CheckCheck,
  ChevronLeft,
  Clock,
  Copy,
  Database,
  Download,
  Mail,
  MessageCircle,
  Phone,
  Plus,
  Search,
  Send,
  Star,
  StickyNote,
  Trash2,
  X,
} from "lucide-react";

export type EnquiryStage =
  | "new"
  | "contacted"
  | "consultation"
  | "proposal"
  | "won"
  | "archived";

export type EnquiryPriority = "low" | "normal" | "high" | "urgent";

export interface EnquiryRow {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  space_type: string;
  message: string;
  is_read: boolean;
  stage?: EnquiryStage;
  priority?: EnquiryPriority;
  starred?: boolean;
  follow_up_at?: string | null;
  budget_range?: string | null;
  admin_notes?: string;
  created_at: string;
}

export type EnquiryPatch = Partial<
  Pick<
    EnquiryRow,
    | "is_read"
    | "stage"
    | "priority"
    | "starred"
    | "follow_up_at"
    | "budget_range"
    | "admin_notes"
  >
>;

export interface NewManualEnquiryInput {
  name: string;
  phone: string;
  email: string;
  space_type: string;
  message: string;
  budget_range?: string;
  priority?: EnquiryPriority;
}

interface EnquiriesCrmTabProps {
  enquiries: EnquiryRow[];
  studioName: string;
  crmSchemaNeedsUpgrade: boolean;
  onUpdateEnquiry: (id: string, patch: EnquiryPatch) => Promise<void>;
  onBulkMarkRead: (ids: string[], isRead: boolean) => Promise<void>;
  onDeleteEnquiry: (id: string) => Promise<void>;
  onBulkDeleteEnquiries: (ids: string[]) => Promise<void>;
  onCreateManualEnquiry: (input: NewManualEnquiryInput) => Promise<boolean>;
  onNotify: (msg: string) => void;
}

type ViewFilter = "all" | "unread" | "pipeline" | "followups" | "starred" | "won";
type SortOption = "newest" | "oldest" | "priority" | "followup";

const STAGES: readonly {
  id: EnquiryStage;
  label: string;
  short: string;
  badgeClass: string;
}[] = [
  {
    id: "new",
    label: "New Lead",
    short: "New",
    badgeClass: "bg-[#6366F1]/25 text-[#A5B4FC] border-[#818CF8]/40",
  },
  {
    id: "contacted",
    label: "Contacted",
    short: "Contacted",
    badgeClass: "bg-sky-500/20 text-sky-200 border-sky-400/35",
  },
  {
    id: "consultation",
    label: "Site Visit / Consult",
    short: "Consult",
    badgeClass: "bg-amber-500/20 text-amber-200 border-amber-400/35",
  },
  {
    id: "proposal",
    label: "Quote Sent",
    short: "Proposal",
    badgeClass: "bg-violet-500/20 text-violet-200 border-violet-400/35",
  },
  {
    id: "won",
    label: "Booked / Won",
    short: "Won",
    badgeClass: "bg-emerald-500/20 text-emerald-200 border-emerald-400/35",
  },
  {
    id: "archived",
    label: "Archived",
    short: "Archived",
    badgeClass: "bg-white/10 text-white/65 border-white/15",
  },
];

const PRIORITIES: readonly {
  id: EnquiryPriority;
  label: string;
  weight: number;
  dotClass: string;
  pillClass: string;
}[] = [
  {
    id: "low",
    label: "Low",
    weight: 1,
    dotClass: "bg-slate-400",
    pillClass: "bg-white/10 text-white/70 border-white/20",
  },
  {
    id: "normal",
    label: "Normal",
    weight: 2,
    dotClass: "bg-[#6366F1]",
    pillClass: "bg-[#6366F1]/25 text-[#A5B4FC] border-[#818CF8]/35",
  },
  {
    id: "high",
    label: "High",
    weight: 3,
    dotClass: "bg-amber-500",
    pillClass: "bg-amber-500/20 text-amber-200 border-amber-400/35",
  },
  {
    id: "urgent",
    label: "Urgent",
    weight: 4,
    dotClass: "bg-rose-600",
    pillClass: "bg-rose-500/20 text-rose-200 border-rose-400/35",
  },
];

const BUDGET_PRESETS = [
  "Under ₹5L",
  "₹5L – ₹12L",
  "₹12L – ₹25L",
  "₹25L – ₹50L",
  "₹50L+",
];

const SPACE_TYPE_OPTIONS = [
  "Residential Interior",
  "Commercial Interior",
  "Modular Kitchen & Wardrobe",
  "Hospitality & Retail",
  "2D Plans & 3D Visualisation",
  "Full Turnkey Execution",
  "Renovation & Remodeling",
  "Broker / Builder Partnership",
  "Other",
];

const SQL_UPGRADE_SNIPPET = `alter table public.enquiries add column if not exists stage text not null default 'new';
alter table public.enquiries add column if not exists priority text not null default 'normal';
alter table public.enquiries add column if not exists starred boolean not null default false;
alter table public.enquiries add column if not exists follow_up_at date;
alter table public.enquiries add column if not exists budget_range text;
alter table public.enquiries add column if not exists admin_notes text not null default '';`;

function getStage(e: EnquiryRow): EnquiryStage {
  if (e.stage && STAGES.some((s) => s.id === e.stage)) return e.stage;
  return e.is_read ? "contacted" : "new";
}

function getPriority(e: EnquiryRow): EnquiryPriority {
  if (e.priority && PRIORITIES.some((p) => p.id === e.priority)) return e.priority;
  return "normal";
}

function formatWaPhone(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, "");
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

function shiftDateIso(baseIso: string, offsetDays: number): string {
  if (!baseIso) return "";
  const [y, m, d] = baseIso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + offsetDays));
  return dt.toISOString().slice(0, 10);
}

function formatRelativeOrShortDate(iso: string, todayIso: string): string {
  const datePart = iso.slice(0, 10);
  if (todayIso && datePart === todayIso) {
    return `Today · ${new Date(iso).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })}`;
  }
  return new Date(iso).toLocaleDateString([], {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function csvCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

export function EnquiriesCrmTab({
  enquiries,
  studioName,
  crmSchemaNeedsUpgrade,
  onUpdateEnquiry,
  onBulkMarkRead,
  onDeleteEnquiry,
  onBulkDeleteEnquiries,
  onCreateManualEnquiry,
  onNotify,
}: EnquiriesCrmTabProps) {
  const [todayIso, setTodayIso] = useState("");
  useEffect(() => {
    setTodayIso(new Date().toISOString().slice(0, 10));
  }, []);

  const [viewFilter, setViewFilter] = useState<ViewFilter>("all");
  const [spaceFilter, setSpaceFilter] = useState<string>("All");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [search, setSearch] = useState("");

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Per-lead editable drafts in inspector
  const [notesDraft, setNotesDraft] = useState("");
  const [budgetDraft, setBudgetDraft] = useState("");
  const [waDraft, setWaDraft] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);

  // Add walk-in / phone lead form state
  const [showAddModal, setShowAddModal] = useState(false);
  const [addingLead, setAddingLead] = useState(false);
  const [mName, setMName] = useState("");
  const [mPhone, setMPhone] = useState("");
  const [mEmail, setMEmail] = useState("");
  const [mSpaceType, setMSpaceType] = useState("Residential Interior");
  const [mCustomSpaceType, setMCustomSpaceType] = useState("");
  const [mBudget, setMBudget] = useState("");
  const [mPriority, setMPriority] = useState<EnquiryPriority>("normal");
  const [mMessage, setMMessage] = useState("");

  const distinctSpaceTypes = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of enquiries) {
      const key = item.space_type?.trim() || "Other";
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [enquiries]);

  const stats = useMemo(() => {
    let unread = 0;
    let activePipeline = 0;
    let followUps = 0;
    let won = 0;

    for (const item of enquiries) {
      const st = getStage(item);
      const pr = getPriority(item);
      if (!item.is_read) unread += 1;
      if (st === "contacted" || st === "consultation" || st === "proposal") {
        activePipeline += 1;
      }
      if (st === "won") won += 1;
      const isFollowUpDue =
        Boolean(item.follow_up_at) &&
        (!todayIso || item.follow_up_at! <= shiftDateIso(todayIso, 2));
      if (
        st !== "archived" &&
        st !== "won" &&
        (pr === "high" || pr === "urgent" || isFollowUpDue)
      ) {
        followUps += 1;
      }
    }
    return { total: enquiries.length, unread, activePipeline, followUps, won };
  }, [enquiries, todayIso]);

  const filteredEnquiries = useMemo(() => {
    const q = search.toLowerCase().trim();
    const list = enquiries.filter((item) => {
      const st = getStage(item);
      const pr = getPriority(item);

      if (viewFilter === "unread" && item.is_read) return false;
      if (
        viewFilter === "pipeline" &&
        st !== "contacted" &&
        st !== "consultation" &&
        st !== "proposal"
      ) {
        return false;
      }
      if (viewFilter === "followups") {
        const due =
          Boolean(item.follow_up_at) &&
          (!todayIso || item.follow_up_at! <= shiftDateIso(todayIso, 2));
        if (st === "archived" || st === "won") return false;
        if (pr !== "high" && pr !== "urgent" && !due) return false;
      }
      if (viewFilter === "starred" && !item.starred) return false;
      if (viewFilter === "won" && st !== "won") return false;

      if (
        spaceFilter !== "All" &&
        (item.space_type?.trim() || "Other") !== spaceFilter
      ) {
        return false;
      }

      if (q) {
        const hay = [
          item.name,
          item.phone,
          item.email ?? "",
          item.space_type,
          item.message,
          item.admin_notes ?? "",
          item.budget_range ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === "oldest") {
        return a.created_at.localeCompare(b.created_at);
      }
      if (sortBy === "priority") {
        const wa =
          PRIORITIES.find((p) => p.id === getPriority(a))?.weight ?? 2;
        const wb =
          PRIORITIES.find((p) => p.id === getPriority(b))?.weight ?? 2;
        if (wb !== wa) return wb - wa;
        return b.created_at.localeCompare(a.created_at);
      }
      if (sortBy === "followup") {
        const fa = a.follow_up_at ?? "9999-12-31";
        const fb = b.follow_up_at ?? "9999-12-31";
        if (fa !== fb) return fa.localeCompare(fb);
        return b.created_at.localeCompare(a.created_at);
      }
      return b.created_at.localeCompare(a.created_at);
    });
    return sorted;
  }, [enquiries, viewFilter, spaceFilter, sortBy, search, todayIso]);

  // Keep selectedId valid whenever filter changes
  useEffect(() => {
    if (filteredEnquiries.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!selectedId || !filteredEnquiries.some((e) => e.id === selectedId)) {
      setSelectedId(filteredEnquiries[0].id);
    }
  }, [filteredEnquiries, selectedId]);

  const activeEnquiry = useMemo(
    () => filteredEnquiries.find((e) => e.id === selectedId) ?? null,
    [filteredEnquiries, selectedId]
  );

  // Sync inspector drafts when activeEnquiry changes
  useEffect(() => {
    if (!activeEnquiry) return;
    setNotesDraft(activeEnquiry.admin_notes ?? "");
    setBudgetDraft(activeEnquiry.budget_range ?? "");
    const firstName = activeEnquiry.name.trim().split(/\s+/)[0] || "there";
    setWaDraft(
      `Hi ${firstName}, thank you for contacting ${studioName} regarding your ${activeEnquiry.space_type} project. When would be a good time for a quick discovery call?`
    );
    setConfirmDeleteId(null);
  }, [activeEnquiry?.id, studioName]); // eslint-disable-line react-hooks/exhaustive-deps

  const copyText = async (key: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      onNotify(`${label} copied.`);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
    } catch {
      onNotify("Could not copy to clipboard.");
    }
  };

  const exportCsv = (rowsToExport: EnquiryRow[], suffix: string) => {
    const header = [
      "Date",
      "Name",
      "Phone",
      "Email",
      "Space Type",
      "Stage",
      "Priority",
      "Budget",
      "Follow-up Date",
      "Starred",
      "Read Status",
      "Team Notes",
      "Message",
    ];
    const rows = rowsToExport.map((e) => [
      new Date(e.created_at).toISOString(),
      e.name,
      e.phone,
      e.email ?? "",
      e.space_type,
      STAGES.find((s) => s.id === getStage(e))?.label ?? "New",
      getPriority(e),
      e.budget_range ?? "",
      e.follow_up_at ?? "",
      e.starred ? "Yes" : "No",
      e.is_read ? "Read" : "Unread",
      e.admin_notes ?? "",
      e.message,
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((cell) => csvCell(String(cell))).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gruham-enquiries-${suffix}-${todayIso || "export"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleSelectRow = (id: string) => {
    setConfirmBulkDelete(false);
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const allVisibleSelected =
    filteredEnquiries.length > 0 &&
    filteredEnquiries.every((item) => selectedIds.includes(item.id));

  const toggleSelectAllVisible = () => {
    setConfirmBulkDelete(false);
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredEnquiries.map((e) => e.id));
    }
  };

  const applyWaTemplate = (kind: "intro" | "floorplan" | "sitevisit") => {
    if (!activeEnquiry) return;
    const firstName = activeEnquiry.name.trim().split(/\s+/)[0] || "there";
    if (kind === "intro") {
      setWaDraft(
        `Hi ${firstName}, thank you for contacting ${studioName} regarding your ${activeEnquiry.space_type} project. When would be a good time for a quick discovery call?`
      );
    } else if (kind === "floorplan") {
      setWaDraft(
        `Hi ${firstName}, from ${studioName} here. To prepare ideas & a rough estimate for your ${activeEnquiry.space_type} space, could you please share your floor plan or a few site photos/dimensions?`
      );
    } else {
      setWaDraft(
        `Hi ${firstName}, from ${studioName} here. Would you be available this week for a site visit or studio consultation to discuss your ${activeEnquiry.space_type} requirements?`
      );
    }
  };

  const handleSaveNotesAndBudget = async () => {
    if (!activeEnquiry) return;
    setSavingNotes(true);
    await onUpdateEnquiry(activeEnquiry.id, {
      admin_notes: notesDraft,
      budget_range: budgetDraft.trim() || null,
    });
    setSavingNotes(false);
    onNotify("Lead notes & budget saved.");
  };

  const handleCreateLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedTopic =
      mSpaceType === "Other" ? mCustomSpaceType.trim() : mSpaceType;
    if (!mName.trim() || !mPhone.trim() || !resolvedTopic || !mMessage.trim()) {
      return;
    }
    setAddingLead(true);
    const ok = await onCreateManualEnquiry({
      name: mName.trim(),
      phone: mPhone.trim(),
      email: mEmail.trim(),
      space_type: resolvedTopic,
      message: mMessage.trim(),
      budget_range: mBudget.trim() || undefined,
      priority: mPriority,
    });
    setAddingLead(false);
    if (ok) {
      setMName("");
      setMPhone("");
      setMEmail("");
      setMCustomSpaceType("");
      setMBudget("");
      setMPriority("normal");
      setMMessage("");
      setShowAddModal(false);
    }
  };

  const notesDirty =
    Boolean(activeEnquiry) &&
    (notesDraft !== (activeEnquiry?.admin_notes ?? "") ||
      budgetDraft.trim() !== (activeEnquiry?.budget_range ?? "").trim());

  return (
    <div className="space-y-6">
      {/* Optional One-Time SQL Schema Upgrade Notice */}
      {crmSchemaNeedsUpgrade && (
        <div className="rounded-3xl bg-[#6366F1]/10 backdrop-blur-xl border border-[#6366F1]/30 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Database className="w-5 h-5 text-[#A5B4FC] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A5B4FC]">
                Sync CRM Pipeline Stages, Notes &amp; Follow-Ups Across All Devices
              </p>
              <p className="text-xs text-[#F5F4F0]/85 leading-relaxed">
                Your CRM changes are saved in this browser for now. Run the 6-line SQL upgrade once in Supabase SQL Editor so pipeline stages, priority tags, follow-up dates, budget &amp; team notes sync for every admin.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              copyText("sql-upgrade", SQL_UPGRADE_SNIPPET, "1-Time SQL Upgrade")
            }
            className="inline-flex items-center gap-2 rounded-t-xl rounded-b-md bg-[#6366F1] text-white px-4 py-2.5 text-[11px] tracking-[0.14em] uppercase hover:bg-[#131313] transition-colors shrink-0"
          >
            {copiedKey === "sql-upgrade" ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            {copiedKey === "sql-upgrade" ? "SQL Copied" : "Copy SQL Upgrade"}
          </button>
        </div>
      )}

      {/* 1. Live Pipeline Snapshot Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            id: "unread" as ViewFilter,
            label: "Unread Inbox",
            value: stats.unread,
            sub: `${stats.total} total leads`,
            accent: "text-[#818CF8]",
          },
          {
            id: "pipeline" as ViewFilter,
            label: "Active Pipeline",
            value: stats.activePipeline,
            sub: "Contacted · Consult · Proposal",
            accent: "text-amber-300",
          },
          {
            id: "followups" as ViewFilter,
            label: "Attention & Follow-Ups",
            value: stats.followUps,
            sub: "High priority or due soon",
            accent: "text-rose-300",
          },
          {
            id: "won" as ViewFilter,
            label: "Booked / Won",
            value: stats.won,
            sub: "Converted studio projects",
            accent: "text-emerald-300",
          },
        ].map((card) => {
          const active = viewFilter === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() =>
                setViewFilter((prev) => (prev === card.id ? "all" : card.id))
              }
              className={`text-left rounded-t-2xl rounded-b-xl p-4 sm:p-5 backdrop-blur-xl border transition-all ${
                active
                  ? "bg-[#6366F1]/25 text-white border-[#818CF8]/60 shadow-lg"
                  : "bg-[#16110D]/75 hover:bg-[#1E1711]/90 text-[#F5F4F0] border-white/14 shadow-sm"
              }`}
            >
              <p
                className={`text-[10px] tracking-[0.18em] uppercase font-medium ${
                  active ? "text-white/70" : "text-white/60"
                }`}
              >
                {card.label}
              </p>
              <p
                className={`font-heading text-3xl sm:text-4xl mt-1 ${
                  active ? "text-white" : card.accent
                }`}
              >
                {card.value}
              </p>
              <p
                className={`text-[11px] mt-1 ${
                  active ? "text-white/70" : "text-white/60"
                }`}
              >
                {card.sub}
              </p>
            </button>
          );
        })}
      </div>

      {/* 2. Power Toolbar */}
      <FloatingGlassBox tone="dark" hoverLift={false} innerClassName="p-5 sm:p-6 space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-heading text-3xl text-[#F5F4F0]">
              Studio Enquiries ({filteredEnquiries.length})
            </h2>
            <button
              type="button"
              onClick={() => setShowAddModal((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-t-xl rounded-b-md bg-[#6366F1] text-white px-4 py-2 text-[11px] tracking-[0.14em] uppercase hover:bg-[#131313] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              {showAddModal ? "Close Form" : "Log Walk-In / Call Lead"}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-4 h-4 text-white/60 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, phone, notes, budget..."
                className="w-full sm:w-64 rounded-xl bg-white/[0.08] text-[#F5F4F0] border border-white/15 pl-9 pr-3 py-2 text-xs"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort enquiries"
              className="rounded-xl bg-white/[0.08] text-[#F5F4F0] border border-white/15 px-3 py-2 text-xs text-[#F5F4F0]"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="priority">Sort: Priority (High → Low)</option>
              <option value="followup">Sort: Follow-Up Due</option>
            </select>

            {filteredEnquiries.length > 0 && (
              <button
                type="button"
                onClick={() => exportCsv(filteredEnquiries, viewFilter)}
                className="inline-flex items-center gap-1.5 rounded-t-xl rounded-b-md bg-white/[0.12] text-white px-4 py-2 text-[11px] tracking-[0.14em] uppercase hover:bg-[#6366F1] transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 border-t border-white/10">
          <SpringPillTabs
            groupId="admin-enquiry-view"
            ariaLabel="Filter enquiries by view"
            variant="dark"
            value={viewFilter}
            onChange={setViewFilter}
            options={[
              { id: "all", label: `All (${stats.total})` },
              { id: "unread", label: `Unread (${stats.unread})` },
              { id: "pipeline", label: `Pipeline (${stats.activePipeline})` },
              { id: "followups", label: `Due (${stats.followUps})` },
              { id: "starred", label: "Starred" },
              { id: "won", label: `Won (${stats.won})` },
            ]}
          />

          {/* Space Type quick chips */}
          {distinctSpaceTypes.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSpaceFilter("All")}
                className={`rounded-t-xl rounded-b-md px-3 py-1.5 text-[10px] tracking-[0.14em] uppercase border transition-colors ${
                  spaceFilter === "All"
                    ? "bg-[#6366F1] text-white border-[#818CF8]"
                    : "bg-white/[0.06] text-[#F5F4F0] text-white/60 border-white/15 hover:border-[#6366F1]"
                }`}
              >
                All Spaces
              </button>
              {distinctSpaceTypes.map(([type, count]) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSpaceFilter(type)}
                  className={`rounded-t-xl rounded-b-md px-3 py-1.5 text-[10px] tracking-[0.14em] uppercase border transition-colors ${
                    spaceFilter === type
                      ? "bg-[#6366F1] text-white border-[#6366F1]"
                      : "bg-white/[0.06] text-[#F5F4F0] text-white/60 border-white/15 hover:border-[#6366F1]"
                  }`}
                >
                  {type} ({count})
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Manual Walk-In / Call Lead Drawer */}
        {showAddModal && (
          <form
            onSubmit={handleCreateLeadSubmit}
            className="rounded-2xl bg-white/[0.08] text-[#F5F4F0] border border-[#6366F1]/25 p-5 space-y-4 mt-2"
          >
            <div className="flex items-center justify-between">
              <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#6366F1] font-semibold">
                [ Log Direct Call, WhatsApp or Studio Walk-In Lead ]
              </p>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-t-xl rounded-b-md hover:bg-[#131313]/10"
                aria-label="Close manual lead form"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                required
                placeholder="Client Name *"
                value={mName}
                onChange={(e) => setMName(e.target.value)}
                className="rounded-xl bg-white/[0.08] border border-white/15 text-[#F5F4F0] px-3.5 py-2 text-xs"
              />
              <input
                type="text"
                required
                placeholder="Phone / WhatsApp *"
                value={mPhone}
                onChange={(e) => setMPhone(e.target.value)}
                className="rounded-xl bg-white/[0.08] border border-white/15 text-[#F5F4F0] px-3.5 py-2 text-xs"
              />
              <input
                type="email"
                placeholder="Email (optional)"
                value={mEmail}
                onChange={(e) => setMEmail(e.target.value)}
                className="rounded-xl bg-white/[0.08] border border-white/15 text-[#F5F4F0] px-3.5 py-2 text-xs"
              />
              <select
                value={mSpaceType}
                onChange={(e) => setMSpaceType(e.target.value)}
                aria-label="Space type"
                className="rounded-xl bg-white/[0.08] border border-white/15 text-[#F5F4F0] px-3.5 py-2 text-xs"
              >
                {SPACE_TYPE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              {mSpaceType === "Other" && (
                <input
                  type="text"
                  required
                  placeholder="Specify custom topic *"
                  value={mCustomSpaceType}
                  onChange={(e) => setMCustomSpaceType(e.target.value)}
                  className="rounded-xl bg-white border border-[#6366F1]/40 px-3.5 py-2 text-xs"
                />
              )}
              <input
                type="text"
                placeholder="Est. Budget (e.g. ₹12L – ₹25L)"
                value={mBudget}
                onChange={(e) => setMBudget(e.target.value)}
                className="rounded-xl bg-white/[0.08] border border-white/15 text-[#F5F4F0] px-3.5 py-2 text-xs"
              />
              <select
                value={mPriority}
                onChange={(e) => setMPriority(e.target.value as EnquiryPriority)}
                aria-label="Lead priority"
                className="rounded-xl bg-white/[0.08] border border-white/15 text-[#F5F4F0] px-3.5 py-2 text-xs"
              >
                <option value="normal">Priority: Normal</option>
                <option value="high">Priority: High</option>
                <option value="urgent">Priority: Urgent</option>
                <option value="low">Priority: Low</option>
              </select>
              <input
                type="text"
                required
                placeholder="Requirement summary *"
                value={mMessage}
                onChange={(e) => setMMessage(e.target.value)}
                className="sm:col-span-2 rounded-xl bg-white/[0.08] border border-white/15 text-[#F5F4F0] px-3.5 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={addingLead}
              className="rounded-t-xl rounded-b-md bg-[#6366F1] text-white px-5 py-2.5 text-[11px] tracking-[0.14em] uppercase hover:bg-[#6366F1] transition-colors"
            >
              {addingLead ? "Saving Lead..." : "Save Lead to Enquiries"}
            </button>
          </form>
        )}

        {/* Contextual Bulk Action Bar */}
        {selectedIds.length > 0 && (
          <div className="rounded-2xl bg-[#6366F1] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-xs">
              <span className="font-mono uppercase tracking-[0.14em]">
                {selectedIds.length} Selected
              </span>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="text-white/70 hover:text-white underline text-[11px]"
              >
                Clear
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  await onBulkMarkRead(selectedIds, true);
                  setSelectedIds([]);
                }}
                className="inline-flex items-center gap-1.5 rounded-t-xl rounded-b-md bg-white/15 hover:bg-white/25 px-3.5 py-1.5 text-[10px] tracking-[0.14em] uppercase"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Mark Read
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onBulkMarkRead(selectedIds, false);
                  setSelectedIds([]);
                }}
                className="rounded-t-xl rounded-b-md bg-white/15 hover:bg-white/25 px-3.5 py-1.5 text-[10px] tracking-[0.14em] uppercase"
              >
                Mark Unread
              </button>
              <button
                type="button"
                onClick={() =>
                  exportCsv(
                    enquiries.filter((e) => selectedIds.includes(e.id)),
                    "selected"
                  )
                }
                className="rounded-t-xl rounded-b-md bg-white/15 hover:bg-white/25 px-3.5 py-1.5 text-[10px] tracking-[0.14em] uppercase"
              >
                Export Selected
              </button>
              {!confirmBulkDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmBulkDelete(true)}
                  className="rounded-t-xl rounded-b-md bg-rose-600/90 hover:bg-rose-600 px-3.5 py-1.5 text-[10px] tracking-[0.14em] uppercase"
                >
                  Delete ({selectedIds.length})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={async () => {
                    await onBulkDeleteEnquiries(selectedIds);
                    setSelectedIds([]);
                    setConfirmBulkDelete(false);
                  }}
                  className="rounded-t-xl rounded-b-md bg-rose-600 text-white px-3.5 py-1.5 text-[10px] tracking-[0.14em] uppercase font-semibold"
                >
                  Confirm Permanent Delete
                </button>
              )}
            </div>
          </div>
        )}
      </FloatingGlassBox>

      {/* 3. Master-Detail Split Workspace */}
      {filteredEnquiries.length === 0 ? (
        <FloatingGlassBox tone="dark" hoverLift={false} innerClassName="p-12 text-center space-y-3">
          <Mail className="w-8 h-8 text-white/40 mx-auto" />
          <p className="font-heading text-2xl text-[#F5F4F0]">
            No enquiries match your current filter
          </p>
          <p className="text-xs text-white/60">
            Try clearing the search query or switching back to All Leads.
          </p>
          {(viewFilter !== "all" || spaceFilter !== "All" || search) && (
            <button
              type="button"
              onClick={() => {
                setViewFilter("all");
                setSpaceFilter("All");
                setSearch("");
              }}
              className="rounded-t-xl rounded-b-md bg-[#6366F1] text-white px-5 py-2 text-[11px] tracking-[0.14em] uppercase hover:bg-[#6366F1]"
            >
              Reset Filters
            </button>
          )}
        </FloatingGlassBox>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT QUEUE */}
          <div
            className={`lg:col-span-5 bg-[#16110D]/80 backdrop-blur-xl rounded-3xl border border-white/15 shadow-lg overflow-hidden ${
              mobileDetailOpen ? "hidden lg:block" : "block"
            }`}
          >
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between bg-white/[0.04]">
              <label className="inline-flex items-center gap-2 text-[11px] tracking-[0.14em] uppercase text-white/60 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allVisibleSelected}
                  onChange={toggleSelectAllVisible}
                  className="rounded border-[#131313]/30 accent-[#6366F1]"
                />
                Select All ({filteredEnquiries.length})
              </label>
              <span className="text-[11px] text-white/60">
                Click a lead to inspect
              </span>
            </div>

            <div className="divide-y divide-white/10 max-h-[760px] overflow-y-auto">
              {filteredEnquiries.map((item) => {
                const st = getStage(item);
                const stageMeta = STAGES.find((s) => s.id === st) ?? STAGES[0];
                const pr = getPriority(item);
                const prioMeta =
                  PRIORITIES.find((p) => p.id === pr) ?? PRIORITIES[1];
                const isSelected = activeEnquiry?.id === item.id;
                const isChecked = selectedIds.includes(item.id);
                const isOverdue =
                  Boolean(item.follow_up_at) &&
                  Boolean(todayIso) &&
                  item.follow_up_at! < todayIso &&
                  st !== "won" &&
                  st !== "archived";
                const isDueToday =
                  Boolean(item.follow_up_at) &&
                  Boolean(todayIso) &&
                  item.follow_up_at === todayIso;

                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      setSelectedId(item.id);
                      setMobileDetailOpen(true);
                    }}
                    className={`p-4 sm:p-5 cursor-pointer transition-all relative ${
                      isSelected
                        ? "bg-[#6366F1]/20 shadow-inner border-l-4 border-l-[#818CF8]"
                        : "hover:bg-white/[0.05]"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onClick={(e) => e.stopPropagation()}
                        onChange={() => toggleSelectRow(item.id)}
                        aria-label={`Select ${item.name}`}
                        className="mt-1 rounded border-[#131313]/30 accent-[#6366F1] shrink-0"
                      />

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            {!item.is_read && (
                              <span
                                className="w-2 h-2 rounded-full bg-[#6366F1] shrink-0"
                                title="Unread"
                              />
                            )}
                            <span
                              className={`truncate text-sm ${
                                !item.is_read
                                  ? "font-semibold text-[#F5F4F0]"
                                  : "font-medium text-[#F5F4F0]/90"
                              }`}
                            >
                              {item.name}
                            </span>
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${prioMeta.dotClass}`}
                              title={`Priority: ${prioMeta.label}`}
                            />
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[10px] text-white/60">
                              {formatRelativeOrShortDate(
                                item.created_at,
                                todayIso
                              )}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                void onUpdateEnquiry(item.id, {
                                  starred: !item.starred,
                                });
                              }}
                              aria-label={
                                item.starred ? "Remove star" : "Star lead"
                              }
                              className="p-1 rounded-t-lg rounded-b-sm hover:bg-white/10"
                            >
                              <Star
                                className={`w-3.5 h-3.5 ${
                                  item.starred
                                    ? "fill-amber-400 text-amber-500"
                                    : "text-white/45"
                                }`}
                              />
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-t-lg rounded-b-sm border font-medium ${stageMeta.badgeClass}`}
                          >
                            {stageMeta.short}
                          </span>
                          <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-t-lg rounded-b-sm bg-white/10 text-white/75">
                            {item.space_type}
                          </span>
                          {item.budget_range && (
                            <span className="text-[10px] px-2 py-0.5 rounded-t-lg rounded-b-sm bg-emerald-500/20 text-emerald-200">
                              {item.budget_range}
                            </span>
                          )}
                          {item.follow_up_at && (
                            <span
                              className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-t-lg rounded-b-sm ${
                                isOverdue
                                  ? "bg-rose-500/20 text-rose-200 font-medium"
                                  : isDueToday
                                    ? "bg-amber-500/20 text-amber-200 font-medium"
                                    : "bg-white/[0.08] text-[#F5F4F0] text-white/60"
                              }`}
                            >
                              <Clock className="w-2.5 h-2.5" />
                              {isOverdue
                                ? `Overdue (${item.follow_up_at})`
                                : isDueToday
                                  ? "Follow up today"
                                  : item.follow_up_at}
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-white/60 line-clamp-2 leading-relaxed">
                          {item.message}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT DETAIL INSPECTOR */}
          {activeEnquiry && (
            <div
              className={`lg:col-span-7 lg:sticky lg:top-24 bg-[#16110D]/85 backdrop-blur-xl rounded-3xl p-6 sm:p-8 border border-white/15 shadow-lg space-y-6 ${
                mobileDetailOpen ? "block" : "hidden lg:block"
              }`}
            >
              {/* Mobile back */}
              <button
                type="button"
                onClick={() => setMobileDetailOpen(false)}
                className="lg:hidden inline-flex items-center gap-1.5 rounded-t-xl rounded-b-md bg-white/[0.08] text-[#F5F4F0] border border-white/15 px-3.5 py-2 text-xs text-[#F5F4F0]"
              >
                <ChevronLeft className="w-4 h-4" />
                Back to Enquiries
              </button>

              {/* Lead Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-white/10">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-heading text-3xl sm:text-4xl text-[#F5F4F0]">
                      {activeEnquiry.name}
                    </h3>
                    <span className="text-[10px] uppercase tracking-[0.16em] px-2.5 py-1 rounded-t-xl rounded-b-md bg-[#6366F1]/15 text-[#A5B4FC] font-semibold">
                      {activeEnquiry.space_type}
                    </span>
                    {!activeEnquiry.is_read && (
                      <span className="text-[10px] uppercase tracking-[0.16em] px-2.5 py-1 rounded-t-xl rounded-b-md bg-[#6366F1] text-white">
                        Unread
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-white/60">
                    Received{" "}
                    {new Date(activeEnquiry.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateEnquiry(activeEnquiry.id, {
                        starred: !activeEnquiry.starred,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 text-[#F5F4F0] px-3 py-2 text-[11px] uppercase tracking-[0.12em] hover:border-amber-500"
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${
                        activeEnquiry.starred
                          ? "fill-amber-400 text-amber-500"
                          : "text-white/60"
                      }`}
                    />
                    {activeEnquiry.starred ? "Starred" : "Star"}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateEnquiry(activeEnquiry.id, {
                        is_read: !activeEnquiry.is_read,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 text-[#F5F4F0] px-3 py-2 text-[11px] uppercase tracking-[0.12em] hover:border-[#6366F1]"
                  >
                    <Check className="w-3.5 h-3.5" />
                    {activeEnquiry.is_read ? "Mark Unread" : "Mark Read"}
                  </button>

                  {confirmDeleteId !== activeEnquiry.id ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(activeEnquiry.id)}
                      title="Delete Enquiry"
                      className="p-2 rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 text-[#F5F4F0] text-red-400 hover:border-red-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={async () => {
                        await onDeleteEnquiry(activeEnquiry.id);
                        setConfirmDeleteId(null);
                        setMobileDetailOpen(false);
                      }}
                      className="rounded-t-xl rounded-b-md bg-red-600 text-white px-3 py-2 text-[11px] uppercase tracking-[0.12em]"
                    >
                      Confirm Delete
                    </button>
                  )}
                </div>
              </div>

              {/* Pipeline Stage Stepper */}
              <div className="space-y-2">
                <p className="text-[11px] tracking-[0.16em] uppercase text-white/60 font-medium">
                  Lead Pipeline Stage
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                  {STAGES.map((stage) => {
                    const current = getStage(activeEnquiry) === stage.id;
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() =>
                          onUpdateEnquiry(activeEnquiry.id, {
                            stage: stage.id,
                            is_read: stage.id === "new" ? activeEnquiry.is_read : true,
                          })
                        }
                        className={`rounded-t-xl rounded-b-md px-2.5 py-2 text-[10px] tracking-[0.12em] uppercase border transition-all text-center ${
                          current
                            ? "bg-[#6366F1] text-white border-[#818CF8] shadow-sm font-semibold"
                            : "bg-white/[0.06] text-[#F5F4F0] text-white/60 border-white/15 hover:border-[#6366F1] hover:text-[#F5F4F0]"
                        }`}
                      >
                        {stage.short}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Original Message */}
              <div className="rounded-2xl bg-white/[0.08] text-[#F5F4F0] border border-white/10 p-4 sm:p-5 space-y-2">
                <p className="text-[10px] tracking-[0.16em] uppercase text-white/60 font-medium">
                  Client Requirement / Message
                </p>
                <p className="text-sm sm:text-base text-[#F5F4F0] leading-relaxed whitespace-pre-wrap">
                  {activeEnquiry.message}
                </p>
              </div>

              {/* Direct Contact Channels + Copy */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/[0.06] text-[#F5F4F0] border border-white/10 p-3.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] tracking-[0.14em] uppercase text-white/60">
                      Phone / WhatsApp
                    </p>
                    <p className="text-sm font-medium text-[#F5F4F0] truncate">
                      {activeEnquiry.phone}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        copyText("phone", activeEnquiry.phone, "Phone number")
                      }
                      title="Copy Phone"
                      className="p-2 rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 text-[#F5F4F0] hover:border-[#6366F1]"
                    >
                      {copiedKey === "phone" ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <a
                      href={`tel:${activeEnquiry.phone}`}
                      title="Call Client"
                      className="inline-flex items-center gap-1 rounded-t-xl rounded-b-md bg-[#6366F1] text-white px-3 py-2 text-[10px] tracking-[0.12em] uppercase hover:bg-[#6366F1]"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      Call
                    </a>
                  </div>
                </div>

                <div className="rounded-2xl bg-white/[0.06] text-[#F5F4F0] border border-white/10 p-3.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] tracking-[0.14em] uppercase text-white/60">
                      Email Address
                    </p>
                    <p className="text-sm font-medium text-[#F5F4F0] truncate">
                      {activeEnquiry.email || "Not provided"}
                    </p>
                  </div>
                  {activeEnquiry.email && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          copyText("email", activeEnquiry.email!, "Email")
                        }
                        title="Copy Email"
                        className="p-2 rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 text-[#F5F4F0] hover:border-[#6366F1]"
                      >
                        {copiedKey === "email" ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <a
                        href={`mailto:${activeEnquiry.email}?subject=${encodeURIComponent(
                          `Re: Your ${activeEnquiry.space_type} Enquiry — ${studioName}`
                        )}`}
                        className="inline-flex items-center gap-1 rounded-t-xl rounded-b-md bg-[#6366F1] text-white px-3 py-2 text-[10px] tracking-[0.12em] uppercase hover:bg-[#6366F1]"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        Email
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Qualification: Priority, Follow-up Date & Budget */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-white/10">
                <div className="space-y-2">
                  <p className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                    Lead Priority
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {PRIORITIES.map((p) => {
                      const active = getPriority(activeEnquiry) === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() =>
                            onUpdateEnquiry(activeEnquiry.id, {
                              priority: p.id,
                            })
                          }
                          className={`inline-flex items-center justify-center gap-1.5 rounded-t-xl rounded-b-md py-2 text-[10px] tracking-[0.12em] uppercase border transition-colors ${
                            active
                              ? "bg-[#6366F1] text-white border-[#818CF8]"
                              : "bg-white/[0.08] text-[#F5F4F0] text-white/60 border-white/15 hover:border-[#6366F1]"
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${p.dotClass}`}
                          />
                          {p.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-1.5 text-[11px] tracking-[0.14em] uppercase text-white/60">
                    <Calendar className="w-3.5 h-3.5" />
                    Next Follow-Up Date
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <input
                      type="date"
                      value={activeEnquiry.follow_up_at ?? ""}
                      onChange={(e) =>
                        onUpdateEnquiry(activeEnquiry.id, {
                          follow_up_at: e.target.value || null,
                        })
                      }
                      className="flex-1 min-w-[140px] rounded-xl bg-white/[0.08] border border-white/15 text-[#F5F4F0] px-3 py-1.5 text-xs"
                    />
                    {todayIso && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateEnquiry(activeEnquiry.id, {
                              follow_up_at: shiftDateIso(todayIso, 1),
                            })
                          }
                          className="rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 text-[#F5F4F0] px-2.5 py-1.5 text-[10px] uppercase tracking-wider hover:border-[#6366F1]"
                        >
                          Tomorrow
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateEnquiry(activeEnquiry.id, {
                              follow_up_at: shiftDateIso(todayIso, 3),
                            })
                          }
                          className="rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 text-[#F5F4F0] px-2.5 py-1.5 text-[10px] uppercase tracking-wider hover:border-[#6366F1]"
                        >
                          +3d
                        </button>
                      </>
                    )}
                    {activeEnquiry.follow_up_at && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateEnquiry(activeEnquiry.id, {
                            follow_up_at: null,
                          })
                        }
                        title="Clear follow-up"
                        className="p-1.5 rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 text-[#F5F4F0] text-white/60 hover:text-red-400"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Estimated Budget + Team Notes */}
              <div className="space-y-3 pt-2 border-t border-white/10">
                <div className="space-y-1.5">
                  <label className="text-[11px] tracking-[0.14em] uppercase text-white/60">
                    Estimated Budget / Scope
                  </label>
                  <div className="flex flex-wrap gap-1.5 mb-1.5">
                    {BUDGET_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setBudgetDraft(preset)}
                        className={`rounded-t-xl rounded-b-md px-2.5 py-1 text-[10px] tracking-wider border transition-colors ${
                          budgetDraft === preset
                            ? "bg-[#6366F1] text-white border-[#6366F1]"
                            : "bg-white/[0.08] text-[#F5F4F0] text-white/60 border-white/15 hover:border-[#6366F1]"
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={budgetDraft}
                    onChange={(e) => setBudgetDraft(e.target.value)}
                    placeholder="Or enter custom budget / sq.ft (e.g. 3BHK Full Turnkey · ₹18L)"
                    className="w-full rounded-xl bg-white/[0.08] border border-white/15 text-[#F5F4F0] px-3.5 py-2 text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] uppercase text-white/60">
                      <StickyNote className="w-3.5 h-3.5" />
                      Private Studio Notes
                    </label>
                    {notesDirty && (
                      <span className="text-[10px] text-amber-300 font-medium">
                        Unsaved changes
                      </span>
                    )}
                  </div>
                  <textarea
                    rows={3}
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    placeholder="Add call summary, site address, dimensions, client material tastes, or next action..."
                    className="w-full rounded-xl bg-white/[0.08] border border-white/15 text-[#F5F4F0] px-3.5 py-2.5 text-xs leading-relaxed"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={savingNotes}
                      onClick={handleSaveNotesAndBudget}
                      className="rounded-t-xl rounded-b-md bg-[#6366F1] text-white px-5 py-2 text-[11px] tracking-[0.14em] uppercase hover:bg-[#6366F1] transition-colors"
                    >
                      {savingNotes ? "Saving..." : "Save Notes & Budget"}
                    </button>
                  </div>
                </div>
              </div>

              {/* Smart WhatsApp Quick Reply Composer */}
              <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] uppercase text-[#F5F4F0] font-medium">
                    <MessageCircle className="w-3.5 h-3.5 text-[#6366F1]" />
                    Quick WhatsApp Reply
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => applyWaTemplate("intro")}
                      className="rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 text-[#F5F4F0] px-2.5 py-1 text-[10px] uppercase tracking-wider hover:border-[#6366F1]"
                    >
                      Intro Call
                    </button>
                    <button
                      type="button"
                      onClick={() => applyWaTemplate("floorplan")}
                      className="rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 text-[#F5F4F0] px-2.5 py-1 text-[10px] uppercase tracking-wider hover:border-[#6366F1]"
                    >
                      Ask Floor Plan
                    </button>
                    <button
                      type="button"
                      onClick={() => applyWaTemplate("sitevisit")}
                      className="rounded-t-xl rounded-b-md bg-white/[0.08] border border-white/15 text-[#F5F4F0] px-2.5 py-1 text-[10px] uppercase tracking-wider hover:border-[#6366F1]"
                    >
                      Site Visit
                    </button>
                  </div>
                </div>

                <textarea
                  rows={2}
                  value={waDraft}
                  onChange={(e) => setWaDraft(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.08] border border-white/15 text-[#F5F4F0] px-3.5 py-2 text-xs leading-relaxed"
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] text-white/60">
                    Opens WhatsApp pre-filled to {activeEnquiry.phone}
                  </span>
                  <a
                    href={`https://wa.me/${formatWaPhone(
                      activeEnquiry.phone
                    )}?text=${encodeURIComponent(waDraft)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      if (getStage(activeEnquiry) === "new") {
                        void onUpdateEnquiry(activeEnquiry.id, {
                          stage: "contacted",
                          is_read: true,
                        });
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-t-xl rounded-b-md bg-[#6366F1] text-white px-4 py-2 text-[11px] tracking-[0.14em] uppercase hover:bg-[#131313] transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Send on WhatsApp
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
