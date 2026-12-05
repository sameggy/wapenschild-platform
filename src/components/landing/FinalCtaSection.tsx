"use client";

import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useDesignStore } from "@/store/designStore";

export function FinalCtaSection() {
  const router = useRouter();
  const setSurveyStep = useDesignStore((s) => s.setSurveyStep);

  function handleStartWizard() {
    setSurveyStep(1);
    router.push("/wizard");
  }

  return (
    <section className="border-t border-[#E5E7EB] bg-white py-16 sm:py-20">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="min-w-0 max-w-xl">
          <h2 className="font-serif text-2xl font-normal text-[#111827] sm:text-3xl">
            Breng het verhaal van uw familie in beeld.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#4B5563] sm:text-base">
            In vier rustige stappen ontstaat een heraldisch onderbouwd voorstel
            en een volledig wapendossier.
          </p>
        </div>

        <button
          type="button"
          onClick={handleStartWizard}
          className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#264B96] px-6 text-sm font-medium text-white transition-colors hover:bg-[#1D3B78] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#264B96] focus-visible:ring-offset-2"
        >
          <span>Start de vragenlijst</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
