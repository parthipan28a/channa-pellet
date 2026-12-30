"use client";

import BackButton from "@/components/BackButton";
import React, { useState } from "react";
import { Mail, Clock, MapPin, Send, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { STORE } from "@/lib/constants";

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

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <div>
        <BackButton />
      </div>
      <div className="text-center space-y-3">
        <h1 className="text-4xl font-black text-white">Contact CHANNA PELLET</h1>
        <p className="text-sm text-slate-300">
          Have an inquiry, bulk order request, or feeding question? Reach out to our team.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-6">
          <div className="p-6 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 space-y-5 text-xs text-slate-300">
            <h3 className="text-base font-bold text-white">Direct Contacts</h3>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-aquatic-800 text-aqua-neon flex items-center justify-center">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <p className="text-slate-400">Email Support</p>
                <a
                  href={`mailto:${STORE.supportEmail}`}
                  className="font-bold text-white hover:text-aqua-neon break-all"
                >
                  {STORE.supportEmail}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-aquatic-800 text-gold-400 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <p className="text-slate-400">Response Time</p>
                <p className="font-bold text-white">Within 24 hours (Mon–Sat)</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-aquatic-800 text-emerald-400 flex items-center justify-center">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <p className="text-slate-400">Order Support</p>
                <p className="font-bold text-white">Keep your order number ready</p>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed border-t border-aquatic-800 pt-4">
              For bulk orders or reseller enquiries, include the quantity you need and your city
              in the message and our team will share a quote.
            </p>
          </div>
        </div>

        <div className="md:col-span-7">
          <div className="p-8 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80">
            {status === "success" ? (
              <div className="text-center py-12 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                <h3 className="text-lg font-bold text-white">Message Sent!</h3>
                <p className="text-xs text-slate-300">{feedback}</p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="btn-outline py-2 px-5 text-xs mt-2"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                {status === "error" && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/40 text-red-500 flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>{feedback}</span>
                  </div>
                )}

                <div>
                  <label htmlFor="contact-name" className="block text-slate-300 font-semibold mb-1">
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
                    className="w-full bg-[#050e1a] border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-aqua-neon"
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-slate-300 font-semibold mb-1">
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
                    className="w-full bg-[#050e1a] border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-aqua-neon"
                  />
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-slate-300 font-semibold mb-1">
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
                    className="w-full bg-[#050e1a] border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-aqua-neon"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-slate-300 font-semibold mb-1">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    minLength={10}
                    maxLength={2000}
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Type your message here..."
                    className="w-full bg-[#050e1a] border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-aqua-neon"
                  />
                </div>

                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="btn-primary py-3 px-6 text-xs font-bold uppercase tracking-wider flex items-center gap-2 disabled:opacity-50"
                >
                  {status === "loading" ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
