import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import { CartProvider } from "@/lib/cartContext";
import { AuthProvider } from "@/lib/authContext";
import { CHANNA_PELLET_POSTER_IMAGE } from "@/lib/product-images";

const displayFont = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  style: ["normal", "italic"],
});

const sansFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#05181B",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "Channa Spectrum | Channa Pellet 250g — Nutrition Built for Snakeheads",
    template: "%s | Channa Spectrum",
  },
  description:
    "Channa Spectrum Channa Pellet: 250g of 2mm slow-sinking pellets for Channa fish, with minimum 42% protein. Built for strike response, growth and cleaner aquarium water.",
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
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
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
    <html lang="en" className={`${displayFont.variable} ${sansFont.variable} scroll-smooth`}>
      <body className="min-h-screen flex flex-col bg-ivory-100 text-night-900 antialiased selection:bg-brass-400/40 selection:text-night-950">
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js');",
          }}
        />
        <AuthProvider>
          <CartProvider>
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-brass-400 focus:px-5 focus:py-2.5 focus:text-sm focus:font-bold focus:text-night-950"
            >
              Skip to content
            </a>
            <Navbar />
            <CartDrawer />
            <main id="main-content" className="site-main flex-1">
              {children}
            </main>
            <Footer />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
