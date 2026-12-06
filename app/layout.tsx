import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import { CartProvider } from "@/lib/cartContext";
import { AuthProvider } from "@/lib/authContext";
import { CHANNA_PELLET_POSTER_IMAGE } from "@/lib/product-images";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "Channa Spectrum | Channa Pellet 250g",
  description:
    "Channa Spectrum Channa Pellet: 250g of 2mm pellets for Channa fish, with minimum 42% protein.",
  keywords: [
    "Channa Pellet",
    "Channa Fish Food",
    "Snakehead food",
    "Channa Barca food",
    "Aquarium pellets 250g",
    "Aquatic nutrition",
  ],
  openGraph: {
    title: "Channa Spectrum Channa Pellet",
    description: "250g of 2mm fish food pellets formulated for Channa species.",
    images: [CHANNA_PELLET_POSTER_IMAGE],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className="min-h-screen flex flex-col bg-[#E9DFC5] text-[#493B2D] selection:bg-gold-400 selection:text-[#173D2B]">
        <AuthProvider>
          <CartProvider>
            <Navbar />
            <CartDrawer />
            <main className="site-main flex-1">{children}</main>
            <Footer />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
