"use client";

import { useEffect, useRef, useState } from "react";
import { Check, CheckCircle2, ChevronDown } from "lucide-react";

const TOPIC_OPTIONS = [
  {
    value: "Residential Interior",
    hint: "Homes, apartments, villas & penthouses",
  },
  {
    value: "Commercial Interior",
    hint: "Offices, studios, clinics & showrooms",
  },
  {
    value: "Modular Kitchen & Wardrobe",
    hint: "Custom cabinetry, islands & storage",
  },
  {
    value: "Hospitality & Retail",
    hint: "Cafés, restaurants, salons & boutiques",
  },
  {
    value: "2D Plans & 3D Visualisation",
    hint: "Space planning, working drawings & 3D renders",
  },
  {
    value: "Full Turnkey Execution",
    hint: "End-to-end design, materials & site handover",
  },
  {
    value: "Renovation & Remodeling",
    hint: "Upgrading an existing residence or workspace",
  },
  {
    value: "Broker / Builder Partnership",
    hint: "Show flats, developer collaborations & referrals",
  },
  {
    value: "Other",
    hint: "Any other space, consultation or custom topic",
  },
] as const;

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("");
  const [customTopic, setCustomTopic] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot for spam

  const [topicOpen, setTopicOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const customTopicInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setTopicOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setTopicOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const resolvedSpaceType =
    selectedTopic === "Other" ? customTopic.trim() : selectedTopic.trim();

  const handleSelectTopic = (val: string) => {
    setSelectedTopic(val);
    setTopicOpen(false);
    setErrorMsg(null);
    if (val === "Other") {
      setTimeout(() => customTopicInputRef.current?.focus(), 40);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (website.trim() !== "") return;

    if (!name.trim()) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (!phone.trim() || phone.trim().length < 6) {
      setErrorMsg("Please enter a valid phone or WhatsApp number.");
      return;
    }
    if (!selectedTopic) {
      setErrorMsg("Please select an enquiry topic or choose Other.");
      setTopicOpen(true);
      return;
    }
    if (selectedTopic === "Other" && !customTopic.trim()) {
      setErrorMsg("Please specify your project or enquiry topic.");
      customTopicInputRef.current?.focus();
      return;
    }
    if (!message.trim()) {
      setErrorMsg("Please share a few details about your space.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          spaceType: resolvedSpaceType,
          message,
          website,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }

      setSubmitted(true);
    } catch {
      setErrorMsg("Network error. Please try again or message us on WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-white/60 backdrop-blur-xl rounded-2xl p-8 sm:p-10 border border-white/70 shadow-[0_8px_32px_rgba(19,19,19,0.06)] space-y-4 text-center">
        <CheckCircle2 className="w-10 h-10 text-[#6366F1] mx-auto" />
        <h2 className="font-heading text-3xl text-[#131313]">
          Thank you, {name || "friend"}.
        </h2>
        <p className="text-sm text-[#525252] max-w-md mx-auto leading-relaxed">
          Your <span className="font-medium text-[#131313]">{resolvedSpaceType}</span> enquiry has been received by Gruham Spaces &amp; Design. We will get back to you shortly.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setName("");
            setPhone("");
            setEmail("");
            setSelectedTopic("");
            setCustomTopic("");
            setMessage("");
          }}
          className="rounded-t-xl rounded-b-md border border-[#131313]/25 px-5 py-2 text-xs tracking-[0.14em] uppercase text-[#131313] hover:bg-[#131313] hover:text-white transition-colors"
        >
          Send Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white/60 backdrop-blur-xl rounded-2xl p-7 sm:p-10 border border-white/70 shadow-[0_8px_32px_rgba(19,19,19,0.06)] space-y-5"
    >
      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[#131313]/10 pb-4">
        <div className="space-y-1">
          <h2 className="font-heading text-3xl sm:text-4xl text-[#131313]">
            Tell us about your space
          </h2>
          <p className="text-sm text-[#525252]">
            Share your requirements and our design team will reach out promptly.
          </p>
        </div>
        <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#525252]">
          * Compulsory fields
        </span>
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-900">
          {errorMsg}
        </div>
      )}

      {/* Honeypot field hidden from real visitors */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="name"
            className="block text-[11px] font-medium tracking-[0.14em] uppercase text-[#131313]/80"
          >
            Your Name <span className="text-[#6366F1]">*</span>
          </label>
          <input
            id="name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            className="w-full rounded-xl bg-white/80 border border-[#131313]/15 px-4 py-3 text-sm text-[#131313] placeholder:text-[#525252]/60 focus:outline-none focus:border-[#6366F1] transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="phone"
            className="block text-[11px] font-medium tracking-[0.14em] uppercase text-[#131313]/80"
          >
            Phone / WhatsApp <span className="text-[#6366F1]">*</span>
          </label>
          <input
            id="phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98..."
            className="w-full rounded-xl bg-white/80 border border-[#131313]/15 px-4 py-3 text-sm text-[#131313] placeholder:text-[#525252]/60 focus:outline-none focus:border-[#6366F1] transition-colors"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="email"
            className="block text-[11px] font-medium tracking-[0.14em] uppercase text-[#131313]/80"
          >
            Email <span className="text-[#525252]/60 text-[10px] normal-case">(Optional)</span>
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl bg-white/80 border border-[#131313]/15 px-4 py-3 text-sm text-[#131313] placeholder:text-[#525252]/60 focus:outline-none focus:border-[#6366F1] transition-colors"
          />
        </div>

        {/* Custom Professional Topic / Space Selector */}
        <div className="space-y-1.5 relative" ref={dropdownRef}>
          <label
            id="topic-label"
            className="block text-[11px] font-medium tracking-[0.14em] uppercase text-[#131313]/80"
          >
            Enquiry Topic / Space Type <span className="text-[#6366F1]">*</span>
          </label>
          <button
            type="button"
            aria-labelledby="topic-label"
            aria-haspopup="listbox"
            aria-expanded={topicOpen}
            onClick={() => setTopicOpen((o) => !o)}
            className={`w-full rounded-xl bg-white/80 border px-4 py-3 text-sm text-left flex items-center justify-between gap-2 transition-colors focus:outline-none ${
              topicOpen
                ? "border-[#6366F1] ring-2 ring-[#6366F1]/15"
                : "border-[#131313]/15 hover:border-[#131313]/35"
            }`}
          >
            <span
              className={
                selectedTopic ? "text-[#131313] font-medium" : "text-[#525252]/65"
              }
            >
              {selectedTopic === "Other"
                ? "Other (Custom Topic)"
                : selectedTopic || "Choose project topic or Other..."}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-[#525252] shrink-0 transition-transform duration-200 ${
                topicOpen ? "rotate-180 text-[#6366F1]" : ""
              }`}
            />
          </button>

          {topicOpen && (
            <div
              role="listbox"
              aria-labelledby="topic-label"
              className="absolute left-0 right-0 z-30 mt-2 max-h-72 overflow-y-auto rounded-2xl bg-white/95 backdrop-blur-2xl border border-[#131313]/12 shadow-[0_20px_50px_rgba(19,19,19,0.16)] p-1.5 space-y-0.5"
            >
              {TOPIC_OPTIONS.map((opt) => {
                const isSelected = selectedTopic === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelectTopic(opt.value)}
                    className={`w-full text-left rounded-xl px-3.5 py-2.5 flex items-start justify-between gap-3 transition-colors ${
                      isSelected
                        ? "bg-[#6366F1]/12 text-[#131313]"
                        : "hover:bg-[#131313]/[0.04] text-[#131313]"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium leading-snug">
                        {opt.value === "Other"
                          ? "Other (Write your own topic)"
                          : opt.value}
                      </p>
                      <p className="text-[11px] text-[#525252] leading-snug mt-0.5">
                        {opt.hint}
                      </p>
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-[#6366F1] shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Custom Topic Field when "Other" is selected */}
      {selectedTopic === "Other" && (
        <div className="space-y-1.5 rounded-2xl bg-[#6366F1]/[0.06] border border-[#6366F1]/25 p-4">
          <label
            htmlFor="customTopic"
            className="block text-[11px] font-medium tracking-[0.14em] uppercase text-[#4338CA]"
          >
            Specify Your Topic / Space <span className="text-[#6366F1]">*</span>
          </label>
          <input
            ref={customTopicInputRef}
            id="customTopic"
            type="text"
            required
            maxLength={100}
            value={customTopic}
            onChange={(e) => setCustomTopic(e.target.value)}
            placeholder="e.g. Farmhouse, Clinic, Pooja Room, Acoustic Studio, Consultation..."
            className="w-full rounded-xl bg-white border border-[#6366F1]/30 px-4 py-2.5 text-sm text-[#131313] placeholder:text-[#525252]/60 focus:outline-none focus:border-[#6366F1]"
          />
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="message"
          className="block text-[11px] font-medium tracking-[0.14em] uppercase text-[#131313]/80"
        >
          Project Details <span className="text-[#6366F1]">*</span>
        </label>
        <textarea
          id="message"
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="City or area, approximate sq.ft, rooms, budget expectations or preferred timeline..."
          className="w-full rounded-xl bg-white/80 border border-[#131313]/15 px-4 py-3 text-sm text-[#131313] placeholder:text-[#525252]/60 focus:outline-none focus:border-[#6366F1] transition-colors"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto rounded-t-xl rounded-b-md bg-[#131313]/85 backdrop-blur-xl border border-white/20 text-[#F5F5F5] px-8 py-3.5 text-xs tracking-[0.16em] uppercase font-medium hover:bg-[#6366F1]/90 transition-colors disabled:opacity-50"
      >
        {submitting ? "Sending..." : "Send Enquiry"}
      </button>
    </form>
  );
}
