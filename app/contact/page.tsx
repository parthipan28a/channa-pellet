"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Mail,
  Clock,
  MapPin,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  MessageCircle,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { STORE } from "@/lib/constants";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setFeedback("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || "Could not send your message. Please try again.");
        return;
      }
      setStatus("success");
      setFeedback(data.message || "Thanks! Your message has been sent.");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch {
      setStatus("error");
      setFeedback("Network error. Please check your connection and try again.");
    }
  };

  const inputClasses =
    "w-full rounded-2xl border border-night-900/10 bg-ivory-50/70 px-4 py-3 text-sm text-night-900 placeholder:text-night-900/35 transition-all focus:border-brass-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brass-400/15";
  const labelClasses = "mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-night-900/55";

  return (
    <div>
      <PageHeader
        eyebrow="We're listening"
        title={
          <>
            Contact <span className="italic text-gradient-brass">Channa Pellet</span>
          </>
        }
        description="Have an inquiry, bulk order request, or feeding question? Reach out to our team."
        breadcrumb="Contact"
      />

      <div className="shell grid grid-cols-1 gap-8 py-14 sm:py-20 lg:grid-cols-12 lg:gap-10">
        {/* Direct contacts */}
        <Reveal variant="left" className="lg:col-span-5">
          <div className="theme-night relative h-full overflow-hidden rounded-[32px] border border-white/10 bg-night-900 p-7 text-ivory-50 shadow-[0_44px_80px_-48px_rgba(8,35,38,0.9)] sm:p-8">
            <div className="pointer-events-none absolute inset-0 bg-caustics opacity-70" aria-hidden="true" />
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brass-500/20 blur-[90px]" aria-hidden="true" />
            <div className="relative space-y-6">
              <div>
                <span className="eyebrow eyebrow-dark">
                  <MessageCircle className="h-3.5 w-3.5" /> Direct contacts
                </span>
                <h2 className="mt-4 font-display text-2xl font-semibold leading-tight text-white">
                  Talk to a real person.
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ivory-200/70">
                  Keeper questions, order help and bulk enquiries all land with the same small team.
                </p>
              </div>

              <div className="space-y-3.5">
                <div className="flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.04] p-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brass-400/15 text-brass-300">
                    <Mail className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ivory-200/50">
                      Email support
                    </p>
                    <a
                      href={`mailto:${STORE.supportEmail}`}
                      className="break-all text-sm font-bold text-ivory-50 transition-colors hover:text-brass-300"
                    >
                      {STORE.supportEmail}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.04] p-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-lagoon-500/15 text-lagoon-400">
                    <Clock className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ivory-200/50">
                      Response time
                    </p>
                    <p className="text-sm font-bold text-ivory-50">Within 24 hours (Mon–Sat)</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.04] p-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-300">
                    <MapPin className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ivory-200/50">
                      Order support
                    </p>
                    <p className="text-sm font-bold text-ivory-50">Keep your order number ready</p>
                  </div>
                </div>
              </div>

              <p className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-4 text-xs leading-relaxed text-ivory-200/65">
                For bulk orders or reseller enquiries, include the quantity you need and your city in
                the message and our team will share a quote.
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  href="/faq"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-4 py-2 text-xs font-semibold text-ivory-100/85 transition-colors hover:border-brass-400/50 hover:text-brass-300"
                >
                  Feeding FAQ <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/shipping"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-4 py-2 text-xs font-semibold text-ivory-100/85 transition-colors hover:border-brass-400/50 hover:text-brass-300"
                >
                  Shipping policy <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Form */}
        <Reveal variant="right" delay={100} className="lg:col-span-7">
          <div className="rounded-[32px] border border-night-900/[0.07] bg-white p-7 shadow-[0_36px_70px_-50px_rgba(8,35,38,0.55)] sm:p-9">
            {status === "success" ? (
              <div className="flex flex-col items-center justify-center py-14 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/60">
                  <CheckCircle2 className="h-8 w-8" />
                </span>
                <h3 className="mt-5 font-display text-2xl font-semibold text-night-900">Message sent!</h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-night-900/65">{feedback}</p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="btn-outline mt-6 px-6 py-3 text-sm"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <h2 className="flex items-center gap-2 font-display text-2xl font-semibold text-night-900">
                    <Sparkles className="h-5 w-5 text-brass-600" /> Send us a message
                  </h2>
                  <p className="mt-1.5 text-sm text-night-900/60">
                    Fill in the details below and we&apos;ll reply to your email.
                  </p>
                </div>

                {status === "error" && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{feedback}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className={labelClasses}>
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Enter full name"
                      className={inputClasses}
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className={labelClasses}>
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      value={form.email}
                      onChange={handleChange}
                      placeholder="Enter email address"
                      className={inputClasses}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className={labelClasses}>
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    required
                    minLength={3}
                    maxLength={120}
                    value={form.subject}
                    onChange={handleChange}
                    placeholder="Inquiry regarding Channa Spectrum Channa Pellet"
                    className={inputClasses}
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className={labelClasses}>
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    required
                    minLength={10}
                    maxLength={2000}
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Type your message here..."
                    className={`${inputClasses} resize-y`}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <p className="text-xs text-night-900/50">By sending you agree to our privacy policy.</p>
                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="btn-primary px-7 py-3.5 text-sm font-bold disabled:opacity-50"
                  >
                    {status === "loading" ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>Send Message</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </div>
  );
}
