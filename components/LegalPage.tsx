import React from "react";
import Link from "next/link";
import { Mail, ShieldCheck, FileText } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";
import { STORE } from "@/lib/constants";

interface LegalSection {
  title: string;
  body: string[];
}

interface LegalPageProps {
  eyebrow: string;
  title: string;
  description: string;
  updated?: string;
  sections: LegalSection[];
  footerNote?: React.ReactNode;
}

/**
 * Shared layout for policy pages: dark masthead, sticky section index and
 * numbered content cards on ivory.
 */
export default function LegalPage({
  eyebrow,
  title,
  description,
  updated = "Last updated: December 2026",
  sections,
  footerNote,
}: LegalPageProps) {
  return (
    <div>
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
        breadcrumb={title}
        align="left"
      />

      <div className="shell grid grid-cols-1 gap-10 py-14 sm:py-20 lg:grid-cols-12 lg:gap-14">
        {/* Index */}
        <aside className="lg:col-span-4">
          <div className="space-y-5 lg:sticky lg:top-[130px]">
            <div className="rounded-[28px] border border-night-900/[0.07] bg-white p-6 shadow-[0_26px_54px_-44px_rgba(8,35,38,0.5)]">
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-night-900/50">
                <FileText className="h-4 w-4 text-brass-600" /> On this page
              </p>
              <ol className="mt-4 space-y-1.5">
                {sections.map((section, i) => (
                  <li key={section.title}>
                    <a
                      href={`#section-${i}`}
                      className="group flex items-start gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-night-900/65 transition-colors hover:bg-ivory-50 hover:text-night-900"
                    >
                      <span className="mt-0.5 font-display text-xs font-bold text-brass-600">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {section.title}
                    </a>
                  </li>
                ))}
              </ol>
              <p className="mt-4 border-t border-night-900/[0.07] pt-4 text-xs text-night-900/50">{updated}</p>
            </div>

            <div className="theme-night relative overflow-hidden rounded-[28px] border border-white/10 bg-night-900 p-6 text-ivory-50">
              <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-brass-500/20 blur-[60px]" aria-hidden="true" />
              <div className="relative">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brass-400/15 text-brass-300">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold text-white">Still have a question?</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ivory-200/70">
                  Our support team replies within 24 hours, Monday to Saturday.
                </p>
                <div className="mt-4 flex flex-col gap-2.5 text-sm">
                  <a
                    href={`mailto:${STORE.supportEmail}`}
                    className="inline-flex items-center gap-2 font-semibold text-brass-300 transition-colors hover:text-brass-200"
                  >
                    <Mail className="h-4 w-4" /> {STORE.supportEmail}
                  </a>
                  <Link href="/contact" className="text-ivory-100/80 transition-colors hover:text-brass-300">
                    Open contact form →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Sections */}
        <div className="space-y-5 lg:col-span-8">
          {sections.map((section, i) => (
            <Reveal key={section.title} id={`section-${i}`} delay={Math.min(i * 60, 240)}>
              <section className="scroll-mt-36 rounded-[28px] border border-night-900/[0.07] bg-white p-6 shadow-[0_26px_54px_-46px_rgba(8,35,38,0.45)] sm:p-8">
                <div className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-brass-400/30 bg-brass-100 font-display text-sm font-bold text-brass-700">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h2 className="font-display text-xl font-semibold leading-snug tracking-tight text-night-900 sm:text-2xl">
                      {section.title}
                    </h2>
                    <div className="mt-3 space-y-3">
                      {section.body.map((paragraph, p) => (
                        <p key={p} className="text-sm leading-relaxed text-night-900/70 sm:text-[15px]">
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            </Reveal>
          ))}

          {footerNote && (
            <Reveal>
              <div className="rounded-[28px] border border-night-900/[0.07] bg-ivory-50 p-6 text-sm leading-relaxed text-night-900/70 sm:p-8">
                {footerNote}
              </div>
            </Reveal>
          )}
        </div>
      </div>
    </div>
  );
}
