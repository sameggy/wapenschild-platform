import type { Metadata } from "next";
import { WizardShell } from "@/components/wizard";

export const metadata: Metadata = {
  title: "Vragenlijst — Wapenatelier",
  description:
    "Ontwerp uw authentiek familiewapen in zes stappen met live voorvertoning, sprekend wapen herkenning en drie heraldische voorstellen.",
};

export default function WizardPage() {
  return <WizardShell />;
}
