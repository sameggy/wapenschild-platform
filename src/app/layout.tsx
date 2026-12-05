import type { Metadata } from "next";
import { Inter, Newsreader } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CartDrawer } from "@/components/shop/CartDrawer";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

function resolveSiteUrl(): URL {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return new URL("https://armorial.vercel.app");
  try {
    return new URL(raw.startsWith("http") ? raw : `https://${raw}`);
  } catch {
    return new URL("https://armorial.vercel.app");
  }
}

export const metadata: Metadata = {
  metadataBase: resolveSiteUrl(),
  title: {
    default: "Armorial — Bespoke Family Heraldry & Coats of Arms",
    template: "%s — Armorial",
  },
  description:
    "Design an authentic family coat of arms rooted in surname etymology and classical European heraldry — complete with a 7-section Armorial Dossier, official blazon, and heirloom atelier objects.",
  keywords: [
    "Armorial",
    "family coat of arms",
    "bespoke family crest",
    "heraldry",
    "blazon",
    "armorial dossier",
    "surname etymology",
    "familiewapen",
    "wapenschild",
    "wapenbrief",
    "heraldiek",
    "blazoenering",
  ],
  openGraph: {
    title: "Armorial — Bespoke Family Heraldry & Coats of Arms",
    description:
      "Bespoke family heraldry, surname etymology, 7-section Armorial Dossiers, and made-to-order heirloom objects.",
    siteName: "Armorial",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="nl">
      <body
        className={`${inter.variable} ${newsreader.variable} flex min-h-screen flex-col bg-white font-sans text-[#09090B] antialiased selection:bg-[#264B96]/12 selection:text-[#264B96]`}
      >
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <CartDrawer />
      </body>
    </html>
  );
}
