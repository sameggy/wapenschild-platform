"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { useDesignStore } from "@/store/designStore";

export function FinalCtaSection() {
  const router = useRouter();
  const { locale, t } = useLocale();
  const setSurveyStep = useDesignStore((s) => s.setSurveyStep);

  function handleStartWizard() {
    setSurveyStep(1);
    router.push("/wizard");
  }

  return (
    <section className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-8 rounded-2xl bg-[#09090B] px-6 py-12 text-white sm:px-12 sm:py-16 lg:flex-row lg:items-center">
          <div className="min-w-0 max-w-xl">
            <h2 className="text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">
              {locale === "en"
                ? "Create your family coat of arms today."
                : "Ontwerp vandaag nog uw familiewapen."}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-zinc-400 sm:text-base">
              {locale === "en"
                ? "Begin with your surname in four calm steps—free to design and explore."
                : "Start met uw familienaam in vier rustige stappen — vrijblijvend te ontwerpen."}
            </p>
          </div>

          <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={handleStartWizard}
              className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B]"
            >
              <span>{t.landing.closingCta}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <Link
              href="/shop"
              className="inline-flex h-11 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-transparent px-5 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-900 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B]"
            >
              {t.landing.closingSecondaryCta}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
