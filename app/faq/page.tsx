import React from "react";
import Link from "next/link";
import { MessageCircle, ArrowRight, Truck, Mail } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import FaqAccordion from "@/components/FaqAccordion";
import Reveal from "@/components/Reveal";
import { STORE } from "@/lib/constants";

export const metadata = {
  title: "FAQ | CHANNA PELLET",
  description: "Answers about feeding Channa Pellet, shipping, payments, orders and reviews.",
};

const FAQS = [
  {
    q: "How often should I feed my Channa fish?",
    a: "For juvenile Channa (under 4 inches), feed once or twice daily. For sub-adults and adults, feeding once daily or every other day is usually optimal, as snakeheads are opportunistic ambush feeders in nature.",
  },
  {
    q: "How many pellets should I give per feeding?",
    a: "Give only as many pellets as your fish can consume within 2 to 3 minutes. Overfeeding can lead to poor water quality and lethargy.",
  },
  {
    q: "Can I feed this to small Channa species like Bleheri or Gachua?",
    a: "Yes. The 2mm pellet size is suitable for Channa species including Bleheri, Gachua, Marulioides, Barca, and Aurantimaculata.",
  },
  {
    q: "How long does a 250g pack last?",
    a: "How long a 250g pack lasts depends on fish size and feeding frequency.",
  },
  {
    q: "What payment methods are supported?",
    a: "We accept online payments through Razorpay (UPI, debit/credit cards, net banking and wallets) as well as Cash on Delivery (COD). Online payments are confirmed instantly and your order is processed right away.",
  },
  {
    q: "What are the shipping charges?",
    a: "A flat shipping fee of ₹60 applies to orders below ₹500. Orders of ₹500 or more ship free. The exact shipping charge is always shown at checkout before you pay.",
  },
  {
    q: "How can I cancel or track my order?",
    a: "Sign in and open 'My Account → Order History' to see live status and tracking details. For cancellations, contact us at support@channapellet.com with your order number. Paid online orders are refunded to the original payment method once cancelled.",
  },
];

export default function FAQPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Help centre"
        title={
          <>
            Frequently asked <span className="italic text-gradient-brass">questions</span>
          </>
        }
        description="Got questions about feeding or ordering? We have answers."
        breadcrumb="FAQ"
      />

      <div className="shell grid grid-cols-1 gap-10 py-14 sm:py-20 lg:grid-cols-12 lg:gap-14">
        <Reveal variant="left" className="lg:col-span-4">
          <div className="space-y-5 lg:sticky lg:top-[130px]">
            <span className="eyebrow eyebrow-light">
              <MessageCircle className="h-3.5 w-3.5 text-brass-600" /> Before you ask
            </span>
            <h2 className="font-display text-3xl font-semibold leading-[1.08] tracking-tight text-night-900 sm:text-4xl">
              Feeding, shipping &amp; <span className="italic text-brass-600">everything else</span>
            </h2>
            <p className="text-sm leading-relaxed text-night-900/65">
              The quick answers are here. If your question is about a specific order, our support
              team is one message away.
            </p>

            <div className="rounded-[28px] border border-night-900/[0.07] bg-white p-6 shadow-[0_26px_54px_-44px_rgba(8,35,38,0.5)]">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brass-100 text-brass-700">
                  <Mail className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-night-900/45">
                    Email support
                  </p>
                  <a
                    href={`mailto:${STORE.supportEmail}`}
                    className="break-all text-sm font-bold text-night-900 hover:text-brass-700"
                  >
                    {STORE.supportEmail}
                  </a>
                </div>
              </div>
              <div className="mt-5 flex flex-col gap-2.5">
                <Link href="/contact" className="btn-primary w-full px-5 py-3 text-sm">
                  Contact us <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/shipping" className="btn-outline w-full px-5 py-3 text-sm">
                  <Truck className="h-4 w-4" /> Shipping policy
                </Link>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal variant="right" delay={100} className="lg:col-span-8">
          <FaqAccordion items={FAQS} defaultOpen={0} tone="light" />
        </Reveal>
      </div>
    </div>
  );
}
