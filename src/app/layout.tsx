import type { Metadata } from "next";
import { Cormorant_Garamond, Cinzel, Inter } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Wapenatelier — Ontwerp uw authentiek familiewapen",
  description:
    "Ontwerp een authentiek familiewapen volgens de klassieke Vlaams-Nederlandse heraldiek. Met sprekend wapen, strikte kleurenregel, Nederlandse blazoenering en afdrukbare Wapenbrief.",
  keywords: [
    "wapenatelier",
    "familiewapen",
    "wapenschild",
    "heraldiek",
    "blazoenering",
    "wapenbrief",
    "sprekend wapen",
    "Vlaamse heraldiek",
    "Nederlandse heraldiek",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="nl">
      <body
        className={`${inter.variable} ${cormorantGaramond.variable} ${cinzel.variable} flex min-h-screen flex-col bg-parchment font-sans text-ink antialiased selection:bg-burgundy/15 selection:text-burgundy`}
      >
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
