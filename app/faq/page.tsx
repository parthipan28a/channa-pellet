import BackButton from "@/components/BackButton";
import React from "react";
import { HelpCircle } from "lucide-react";

export default function FAQPage() {
  const faqs = [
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

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <div>
        <BackButton />
      </div>
      <div className="text-center space-y-3">
        <h1 className="text-4xl font-black text-white">Frequently Asked Questions</h1>
        <p className="text-sm text-slate-300">Got questions about feeding or ordering? We have answers.</p>
      </div>

      <div className="space-y-4">
        {faqs.map((faq, idx) => (
          <div key={idx} className="p-6 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 space-y-2">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-aqua-neon flex-shrink-0" />
              {faq.q}
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 pl-6 leading-relaxed">{faq.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
