import LegalPage from "@/components/LegalPage";
import { STORE } from "@/lib/constants";

export const metadata = {
  title: "Privacy Policy | CHANNA PELLET",
  description: "How CHANNA PELLET collects, uses and protects your personal information.",
};

const sections = [
  {
    title: "Information We Collect",
    body: [
      "When you create an account or place an order we collect your name, email address, phone number and shipping address. This information is required to process, pack and deliver your order and to contact you about it.",
      "If you pay online, payments are processed by Razorpay. We receive only the payment reference, status and method (for example UPI or card) — we never receive or store your full card number, CVV or UPI PIN.",
      "We store order history, reviews you submit and newsletter subscriptions. We do not sell or rent your personal information to third parties.",
    ],
  },
  {
    title: "How We Use Your Information",
    body: [
      "To fulfil orders, send order confirmations and delivery updates, respond to support requests, and (only if you subscribe) send occasional product updates and offers.",
      "To prevent fraud and abuse, and to comply with applicable Indian laws and tax requirements.",
    ],
  },
  {
    title: "Data Sharing",
    body: [
      "We share only the data needed with service providers that help us run the store: payment gateway (Razorpay), email delivery provider, hosting/database provider and shipping partners. They are only permitted to use it to provide those services.",
    ],
  },
  {
    title: "Data Security & Retention",
    body: [
      "Passwords are stored using one-way bcrypt hashing. Authentication uses HTTP-only cookies, and access to admin tools is role-restricted.",
      "We retain order and account records for as long as needed to provide the service and meet legal obligations. You may request access, correction or deletion of your personal data.",
    ],
  },
  {
    title: "Your Choices",
    body: [
      "You can unsubscribe from marketing emails at any time. To exercise any privacy right, contact us using the details below.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      description="What we collect, why we collect it, and the choices you have over your personal information."
      sections={sections}
      footerNote={
        <>
          Questions about this policy? Email us at{" "}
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
