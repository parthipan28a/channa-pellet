import LegalPage from "@/components/LegalPage";
import { STORE } from "@/lib/constants";

export const metadata = {
  title: "Terms of Service | CHANNA PELLET",
  description: "Terms and conditions for purchasing from CHANNA PELLET.",
};

const sections = [
  {
    title: "1. Use of This Website",
    body: [
      "By accessing this website or placing an order you agree to these Terms of Service. You must provide accurate, current contact and delivery information. You are responsible for keeping your account credentials confidential.",
    ],
  },
  {
    title: "2. Products, Pricing & Availability",
    body: [
      "All prices are listed in Indian Rupees (₹) and include applicable product taxes unless stated otherwise. Shipping charges are shown at checkout: a flat ₹60 for orders below ₹500, and free shipping for orders of ₹500 or more.",
      "We make every effort to display accurate prices, stock and product details. In case of an obvious pricing or stock error, we may cancel and refund the affected order. Refunds for cancelled paid orders are made to the original payment method.",
      "Product information on this site is for general aquarium-keeping guidance and is not a substitute for professional veterinary advice.",
    ],
  },
  {
    title: "3. Orders & Payment",
    body: [
      "Orders are confirmed once payment is successfully received (online payments) or once a Cash on Delivery order is accepted. Online payments are securely processed by Razorpay; we do not store your card details.",
      "An online order that is not paid is held as Pending and may be cancelled automatically if payment is not completed. Stock is reserved only while the order is active.",
    ],
  },
  {
    title: "4. Shipping, Cancellation & Refunds",
    body: [
      "See our Shipping Policy for delivery timelines. You may request cancellation before an order is shipped. Once an order has been shipped, it cannot be cancelled.",
      "If you receive a damaged, leaking or incorrect product, contact us within 48 hours of delivery with photos and your order number so we can arrange a replacement or refund.",
    ],
  },
  {
    title: "5. Reviews & User Content",
    body: [
      "By submitting a review you confirm it is your honest opinion and grant us permission to display it. Reviews are moderated; we may remove content that is abusive, misleading or unrelated to the product, or that violates the law.",
    ],
  },
  {
    title: "6. Limitation of Liability",
    body: [
      "To the maximum extent permitted by law, our total liability for any claim arising out of an order is limited to the amount paid for that order. We are not liable for indirect or consequential losses such as loss of livestock or tank equipment arising from misuse of the product.",
    ],
  },
  {
    title: "7. Governing Law",
    body: ["These terms are governed by the laws of India."],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of Service"
      description="The ground rules for shopping with Channa Spectrum — pricing, payments, shipping and reviews."
      sections={sections}
      footerNote={
        <>
          Questions about these terms? Email us at{" "}
          <a
            href={`mailto:${STORE.supportEmail}`}
            className="font-bold text-brass-700 underline decoration-brass-400/60 underline-offset-4"
          >
            {STORE.supportEmail}
          </a>
          .
        </>
      }
    />
  );
}
