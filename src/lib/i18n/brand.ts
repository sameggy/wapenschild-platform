import type { Locale } from "./types";

export const BRAND_NAME = "Armorial" as const;

export const BRAND_TAGLINE: Record<Locale, string> = {
  en: "Bespoke Family Heraldry & Heirloom Objects",
  nl: "Familiewapens, Dossiers & Erfstukken",
};

export const BRAND_METADATA: Record<
  Locale,
  { title: string; description: string }
> = {
  en: {
    title: "Armorial — Bespoke Family Heraldry & Coats of Arms",
    description:
      "Design an authentic family coat of arms rooted in surname etymology and classical European heraldry — complete with a 7-section Armorial Dossier and heirloom atelier objects.",
  },
  nl: {
    title: "Armorial — Familiewapens, Dossiers & Erfstukken",
    description:
      "Ontwerp een persoonlijk familiewapen volgens klassieke Europese heraldiek, met naametymologie, 7-delig wapendossier, officiële blazoenering en tastbare erfstukken.",
  },
};
