import LegalPage from "@/components/LegalPage";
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
    <LegalPage
      eyebrow="Support"
      title="Shipping Policy"
      description="Flat-rate dispatch, pan-India delivery timelines and how cancellations & refunds work."
      sections={sections}
      footerNote={
        <>
          Need help with an order? Email us at{" "}
          <a
            href={`mailto:${STORE.supportEmail}`}
            className="font-bold text-brass-700 underline decoration-brass-400/60 underline-offset-4"
          >
            {STORE.supportEmail}
          </a>{" "}
          with your order number and we&apos;ll get back to you within 24 hours.
        </>
      }
    />
  );
}
