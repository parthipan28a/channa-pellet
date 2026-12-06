"use client";

import BackButton from "@/components/BackButton";
import React, { useState } from "react";
import { Mail, Phone, MapPin, Send, CheckCircle2 } from "lucide-react";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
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
                <p className="font-bold text-white">support@channapellet.com</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-aquatic-800 text-gold-400 flex items-center justify-center">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <p className="text-slate-400">Phone &amp; WhatsApp</p>
                <p className="font-bold text-white">+91 98765 43210</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-aquatic-800 text-emerald-400 flex items-center justify-center">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <p className="text-slate-400">Packaging Unit</p>
                <p className="font-bold text-white">Aquatic Care Logistics Hub, India</p>
              </div>
            </div>
          </div>
        </div>

        <div className="md:col-span-7">
          <div className="p-8 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80">
            {submitted ? (
              <div className="text-center py-12 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <h3 className="text-lg font-bold text-white">Message Sent!</h3>
                <p className="text-xs text-slate-300">We will get back to you within 24 hours.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Your Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter full name"
                    className="w-full bg-[#050e1a] border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-aqua-neon"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="Enter email address"
                    className="w-full bg-[#050e1a] border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-aqua-neon"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Subject</label>
                  <input
                    type="text"
                    required
                    placeholder="Inquiry regarding Channa Spectrum Channa Pellet"
                    className="w-full bg-[#050e1a] border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-aqua-neon"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Message</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Type your message here..."
                    className="w-full bg-[#050e1a] border border-aquatic-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-aqua-neon"
                  />
                </div>

                <button
                  type="submit"
                  className="btn-primary py-3 px-6 text-xs font-bold uppercase tracking-wider flex items-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Message</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
