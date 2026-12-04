import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import Providers from "@/components/Providers";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

// Inter sert de repli là où SF Pro (police système Apple) n'existe pas.
const inter = Inter({
  subsets: ["latin"],
  variable: "--ff-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — suis tes films, séries et animes`,
    template: `%s · ${SITE_NAME}`,
  },
  description: "Suis ta progression dans tes films, séries et animes.",
  // Seulement ce qui vaut pour tout le site : un openGraph défini ici est
  // hérité tel quel par chaque page. Sans og:title ni og:description, les
  // aperçus de partage reprennent le titre et la description de la page.
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: SITE_NAME,
    images: [{ url: "/logo.png", width: 512, height: 512, alt: SITE_NAME }],
  },
  twitter: { card: "summary" },
  manifest: "/manifest.json",
  icons: {
    icon: "/logo-64.png",
    apple: "/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: SITE_NAME,
  },
};

export const viewport: Viewport = {
  themeColor: "#f5f5f7",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // suppressHydrationWarning : certaines extensions de navigateur ajoutent
    // des attributs à <html> avant l'hydratation. Ne concerne que cette balise.
    // data-scroll-behavior : le défilement fluide (globals.css) est coupé le
    // temps d'un changement de page, pour arriver instantanément en haut.
    <html lang="fr" suppressHydrationWarning data-scroll-behavior="smooth">
      <body className={`${inter.variable} flex min-h-dvh flex-col antialiased`}>
        <Providers>
          <Navbar />
          <div className="flex-1">{children}</div>
          <Footer />
          {/* Réserve la place de la barre d'onglets mobile */}
          <div className="pb-safe sm:hidden">
            <div className="h-[52px]" />
          </div>
        </Providers>
      </body>
    </html>
  );
}
