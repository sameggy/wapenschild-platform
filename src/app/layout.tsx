import type { Metadata } from "next";
import { Arimo, Tinos } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CartDrawer } from "@/components/shop/CartDrawer";

const tinos = Tinos({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const arimo = Arimo({
  subsets: ["latin"],
  weight: ["400", "700"],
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
    default: "Armorial — Heraldry for the Modern World",
    template: "%s — Armorial",
  },
  description:
    "Design an authentic family coat of arms rooted in surname etymology and classical European heraldry — complete with a 7-section Armorial Dossier, official blazon, and made-to-order heirloom artefacts.",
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
    title: "Armorial — Heraldry for the Modern World",
    description:
      "Bespoke family heraldry, surname etymology, 7-section Armorial Dossiers, and made-to-order heirloom artefacts.",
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
    <html lang="en">
      <body
        className={`${arimo.variable} ${tinos.variable} flex min-h-screen flex-col bg-[#F6F5F1] font-sans text-[#161613] antialiased selection:bg-[#B5362B]/15 selection:text-[#161613]`}
      >
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <CartDrawer />
      </body>
    </html>
  );
}
