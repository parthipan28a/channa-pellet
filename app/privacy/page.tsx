import BackButton from "@/components/BackButton";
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
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <BackButton />
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-black text-white">Privacy Policy</h1>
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
          <h2 className="text-base font-bold text-white">Contact</h2>
          <p className="text-xs sm:text-sm text-slate-300">
            Questions about this policy? Email us at{" "}
            <a href={`mailto:${STORE.supportEmail}`} className="text-aqua-neon font-semibold hover:underline">
              {STORE.supportEmail}
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
