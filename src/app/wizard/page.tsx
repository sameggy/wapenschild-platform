import type { Metadata } from "next";
import { WizardShell } from "@/components/wizard";

export const metadata: Metadata = {
  title: "Interview — Armorial",
  description:
    "Design a bespoke family coat of arms in four focused steps rooted in surname etymology, heritage, core values, and family motto.",
};

export default function WizardPage() {
  return <WizardShell />;
}
