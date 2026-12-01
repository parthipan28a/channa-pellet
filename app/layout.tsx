import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import { CartProvider } from "@/lib/cartContext";
import { AuthProvider } from "@/lib/authContext";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "CHANNA PELLET | Premium Nutrition for Channa Fish (100g)",
  description:
    "Premium nutrition formulated for Channa fish, designed to support healthy growth, energy, and daily feeding. Convenient 100g moisture-lock resealable package.",
  keywords: [
    "Channa Pellet",
    "Channa Fish Food",
    "Snakehead food",
    "Channa Barca food",
    "Aquarium pellets 100g",
    "Aquatic nutrition",
  ],
  openGraph: {
    title: "CHANNA PELLET - Powerful Nutrition. Healthy Channa.",
    description: "Premium 100g aquatic fish food pellets formulated specifically for Channa species.",
    images: ["/images/channa-pellet-100g.svg"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className="bg-[#030712] text-slate-100 min-h-screen flex flex-col selection:bg-aqua-neon selection:text-black">
        <AuthProvider>
          <CartProvider>
            <Navbar />
            <CartDrawer />
            <main className="flex-1">{children}</main>
            <Footer />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
