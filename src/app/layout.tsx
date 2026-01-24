import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";

const inter = Inter({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Wapenschild - Ontwerp uw familiewapen",
  description: "Creëer uw eigen familiewapen volgens de traditionele regels van de heraldiek. Ontdek de betekenis van uw familienaam en kies symbolen die uw waarden vertegenwoordigen.",
  keywords: ["wapenschild", "familiewapen", "heraldiek", "coat of arms", "family crest"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="nl">
      <body className={`${inter.className} antialiased min-h-screen flex flex-col`}>
        <Header />
        <main className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
