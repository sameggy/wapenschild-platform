import type { Metadata } from "next";
import { Inter, Newsreader } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Wapenatelier — Ontwerp uw familiewapen",
  description:
    "Ontwerp een persoonlijk familiewapen volgens de klassieke Vlaams-Nederlandse heraldiek, met strikte kleurenregel, Nederlandse blazoenering en afdrukbaar wapendossier.",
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
        className={`${inter.variable} ${newsreader.variable} flex min-h-screen flex-col bg-white font-sans text-[#111827] antialiased selection:bg-[#EEF2FA] selection:text-[#264B96]`}
      >
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
