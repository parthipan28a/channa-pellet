import BackButton from "@/components/BackButton";
import { STORE } from "@/lib/constants";
import { FREE_SHIPPING_THRESHOLD, FLAT_SHIPPING_FEE, formatCurrency } from "@/lib/pricing";

export const metadata = {
  title: "Shipping Policy | CHANNA PELLET",
  description: "Shipping charges, delivery timelines and refunds for CHANNA PELLET orders.",
};

const sections = [
  {
    title: "Shipping Charges",
    body: [
      `A flat shipping fee of ${formatCurrency(FLAT_SHIPPING_FEE)} applies to orders below ${formatCurrency(FREE_SHIPPING_THRESHOLD)}. Orders of ${formatCurrency(FREE_SHIPPING_THRESHOLD)} or more qualify for free shipping. The exact charge is shown at checkout before you pay.`,
    ],
  },
  {
    title: "Dispatch & Delivery Timelines",
    body: [
      "Orders are usually packed and handed to our delivery partner within 1–2 business days (Monday–Saturday, excluding public holidays).",
      "Standard delivery across India typically takes 3–7 business days after dispatch depending on your PIN code and courier serviceability. Remote locations may take a little longer.",
      "Once your order is dispatched, a tracking number is added to your order and is visible in My Account → Order History.",
    ],
  },
  {
    title: "Cash on Delivery",
    body: [
      "COD orders are confirmed immediately and the full amount is payable to the delivery agent by cash or UPI. COD availability depends on courier serviceability at your PIN code; if COD is not serviceable, our team will contact you.",
    ],
  },
  {
    title: "Online Payments",
    body: [
      "Online payments are processed securely by Razorpay. Once payment succeeds, your order moves to Confirmed and is prepared for dispatch.",
      "If money was deducted but your order still shows Payment Pending, please wait a few minutes — the status updates automatically once the bank confirms the payment. If it still has not updated, contact us with your order number and payment reference.",
    ],
  },
  {
    title: "Cancellations & Refunds",
    body: [
      "You can request cancellation before your order is shipped. Paid online orders that are cancelled are refunded to the original payment method; refunds usually reflect in your account within 5–7 business days after we initiate them.",
      "If an order is returned due to an incorrect address or repeated failed delivery attempts, shipping charges may not be refunded.",
      "Damaged or incorrect items: contact us within 48 hours of delivery with photos and your order number for a free replacement or refund.",
    ],
  },
];

export default function ShippingPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <BackButton />
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-black text-white">Shipping Policy</h1>
        <p className="text-xs text-slate-400">Last updated: December 2026</p>
      </div>
      <div className="space-y-6">
        {sections.map((section) => (
          <section
            key={section.title}
            className="p-6 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 space-y-3"
          >
            <h2 className="text-base font-bold text-white">{section.title}</h2>
            {section.body.map((paragraph, i) => (
              <p key={i} className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
        <section className="p-6 rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 space-y-2">
          <h2 className="text-base font-bold text-white">Need Help?</h2>
          <p className="text-xs sm:text-sm text-slate-300">
            Email us at{" "}
            <a href={`mailto:${STORE.supportEmail}`} className="text-aqua-neon font-semibold hover:underline">
              {STORE.supportEmail}
            </a>{" "}
            with your order number and we&apos;ll get back to you within 24 hours.
          </p>
        </section>
      </div>
    </div>
  );
}
