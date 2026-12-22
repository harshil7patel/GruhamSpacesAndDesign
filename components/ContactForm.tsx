"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [spaceType, setSpaceType] = useState("Residential");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot for spam

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (website.trim() !== "") return;
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="bg-[#FAFAF7] rounded-2xl p-8 sm:p-10 border border-[#837C48]/40 space-y-4 text-center">
        <CheckCircle2 className="w-10 h-10 text-[#837C48] mx-auto" />
        <h2 className="font-heading text-3xl text-[#2F1C18]">
          Thank you, {name || "friend"}.
        </h2>
        <p className="text-sm text-[#5B4742] max-w-md mx-auto leading-relaxed">
          Your enquiry details are ready. (In Stage 3, this form will save
          directly to your database and notify your admin inbox.) For immediate
          assistance, you can also reach us on WhatsApp or phone.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setName("");
            setPhone("");
            setEmail("");
            setMessage("");
          }}
          className="rounded-full border border-[#2F1C18]/25 px-5 py-2 text-xs tracking-[0.14em] uppercase text-[#2F1C18] hover:bg-[#2F1C18] hover:text-[#F3F3EE] transition-colors"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#FAFAF7] rounded-2xl p-8 sm:p-10 border border-[#2F1C18]/10 space-y-5"
    >
      <div className="space-y-1">
        <h2 className="font-heading text-3xl text-[#2F1C18]">
          Tell us about your space
        </h2>
        <p className="text-sm text-[#5B4742]">
          Share a few details and we will get back to you promptly.
        </p>
      </div>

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
            className="block text-xs tracking-[0.14em] uppercase text-[#2F1C18]/80"
          >
            Your Name *
          </label>
          <input
            id="name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            className="w-full rounded-xl bg-[#F3F3EE] border border-[#2F1C18]/15 px-4 py-3 text-sm text-[#2F1C18] focus:outline-none focus:border-[#837C48]"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="phone"
            className="block text-xs tracking-[0.14em] uppercase text-[#2F1C18]/80"
          >
            Phone / WhatsApp *
          </label>
          <input
            id="phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98..."
            className="w-full rounded-xl bg-[#F3F3EE] border border-[#2F1C18]/15 px-4 py-3 text-sm text-[#2F1C18] focus:outline-none focus:border-[#837C48]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="email"
            className="block text-xs tracking-[0.14em] uppercase text-[#2F1C18]/80"
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl bg-[#F3F3EE] border border-[#2F1C18]/15 px-4 py-3 text-sm text-[#2F1C18] focus:outline-none focus:border-[#837C48]"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="spaceType"
            className="block text-xs tracking-[0.14em] uppercase text-[#2F1C18]/80"
          >
            Space Type
          </label>
          <select
            id="spaceType"
            value={spaceType}
            onChange={(e) => setSpaceType(e.target.value)}
            className="w-full rounded-xl bg-[#F3F3EE] border border-[#2F1C18]/15 px-4 py-3 text-sm text-[#2F1C18] focus:outline-none focus:border-[#837C48]"
          >
            <option value="Residential">Residential Interior</option>
            <option value="Commercial">Commercial Interior</option>
            <option value="Kitchen & Wardrobe">Kitchen &amp; Wardrobe</option>
            <option value="Broker Partnership">Broker Partnership</option>
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="message"
          className="block text-xs tracking-[0.14em] uppercase text-[#2F1C18]/80"
        >
          Project Details *
        </label>
        <textarea
          id="message"
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Location in Vadodara, approximate area, rooms or timeline..."
          className="w-full rounded-xl bg-[#F3F3EE] border border-[#2F1C18]/15 px-4 py-3 text-sm text-[#2F1C18] focus:outline-none focus:border-[#837C48]"
        />
      </div>

      <button
        type="submit"
        className="w-full sm:w-auto rounded-full bg-[#2F1C18] text-[#F3F3EE] px-8 py-3.5 text-xs tracking-[0.16em] uppercase font-medium hover:bg-[#837C48] transition-colors"
      >
        Send Enquiry
      </button>
    </form>
  );
}
