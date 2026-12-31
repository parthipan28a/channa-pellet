"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";

export interface FaqItem {
  q: string;
  a: string;
}

interface FaqAccordionProps {
  items: FaqItem[];
  /** Index of the item open on first render (set -1 for none). */
  defaultOpen?: number;
  tone?: "light" | "dark";
}

export default function FaqAccordion({ items, defaultOpen = 0, tone = "light" }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number>(defaultOpen);
  const isDark = tone === "dark";

  return (
    <div className="space-y-3">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        const panelId = `faq-panel-${tone}-${index}`;
        const buttonId = `faq-button-${tone}-${index}`;
        return (
          <div
            key={item.q}
            className={`group rounded-2xl border transition-all duration-500 ${
              isOpen
                ? isDark
                  ? "border-brass-400/50 bg-white/[0.07] shadow-[0_24px_50px_-30px_rgba(227,172,69,0.55)]"
                  : "border-brass-400/60 bg-white shadow-[0_26px_50px_-32px_rgba(8,35,38,0.4)]"
                : isDark
                  ? "border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.05]"
                  : "border-night-900/[0.08] bg-white/70 hover:border-night-900/20 hover:bg-white"
            }`}
          >
            <button
              id={buttonId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenIndex(isOpen ? -1 : index)}
              className="flex w-full items-center justify-between gap-5 px-5 py-5 text-left sm:px-7 sm:py-6"
            >
              <span
                className={`font-display text-base font-semibold leading-snug transition-colors sm:text-lg ${
                  isDark
                    ? isOpen
                      ? "text-brass-300"
                      : "text-ivory-50"
                    : isOpen
                      ? "text-night-800"
                      : "text-night-900"
                }`}
              >
                {item.q}
              </span>
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-500 ${
                  isOpen
                    ? "rotate-45 border-brass-400 bg-brass-400 text-night-950"
                    : isDark
                      ? "border-white/15 text-brass-300 group-hover:border-brass-400/60"
                      : "border-night-900/15 text-night-700 group-hover:border-brass-500/70"
                }`}
                aria-hidden="true"
              >
                <Plus className="h-4 w-4" />
              </span>
            </button>
            <div id={panelId} role="region" aria-labelledby={buttonId} className="faq-panel" data-open={isOpen}>
              <div>
                <p
                  className={`px-5 pb-6 pr-12 text-sm leading-relaxed sm:px-7 sm:pb-7 ${
                    isDark ? "text-ivory-200/75" : "text-night-900/70"
                  }`}
                >
                  {item.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
