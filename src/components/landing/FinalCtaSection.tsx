"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { useDesignStore } from "@/store/designStore";

export function FinalCtaSection() {
  const router = useRouter();
  const { t } = useLocale();
  const setSurveyStep = useDesignStore((s) => s.setSurveyStep);

  function handleStartWizard() {
    setSurveyStep(1);
    router.push("/wizard");
  }

  return (
    <section className="border-t border-[#E5E7EB] bg-[#F8F9FB] py-16 sm:py-20">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="min-w-0 max-w-xl">
          <span className="editorial-eyebrow">{t.landing.closingEyebrow}</span>
          <h2 className="mt-3 font-serif text-2xl font-normal text-[#111827] sm:text-3xl">
            {t.landing.closingTitle}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#4B5563] sm:text-base">
            {t.landing.closingSubtitle}
          </p>
        </div>

        <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={handleStartWizard}
            className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#264B96] px-6 text-sm font-medium text-white transition-colors hover:bg-[#1D3B78] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#264B96] focus-visible:ring-offset-2"
          >
            <span>{t.landing.closingCta}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <Link
            href="/shop"
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-md border border-[#D1D5DB] bg-white px-5 text-sm font-medium text-[#111827] transition-colors hover:border-[#9CA3AF] hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#264B96] focus-visible:ring-offset-2"
          >
            {t.landing.closingSecondaryCta}
          </Link>
        </div>
      </div>
    </section>
  );
}
