import type { Metadata } from "next";
import { WizardShell } from "@/components/wizard";

export const metadata: Metadata = {
  title: "Vragenlijst — Wapenatelier",
  description:
    "Stel in vier gerichte stappen een persoonlijk familiewapen samen op basis van naamherkomst, familieverhaal, kernwaarden en wapenspreuk.",
};

export default function WizardPage() {
  return <WizardShell />;
}
