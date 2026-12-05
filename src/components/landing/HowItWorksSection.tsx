"use client";

import { useLocale } from "@/lib/i18n";

export function HowItWorksSection() {
  const { t } = useLocale();

  return (
    <section
      id="hoe-het-werkt"
      className="border-t border-[#E5E7EB] bg-white py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="min-w-0 max-w-2xl">
          <span className="editorial-eyebrow">
            {t.landing.howItWorksEyebrow}
          </span>
          <h2 className="mt-4 font-serif text-3xl font-normal text-[#111827] sm:text-4xl">
            {t.landing.howItWorksTitle}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#4B5563]">
            {t.landing.howItWorksSubtitle}
          </p>
        </div>

        <ol className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
          {t.landing.steps.map((step) => (
            <li
              key={step.number}
              className="min-w-0 border-t border-[#E5E7EB] pt-6"
            >
              <span className="font-mono text-xs font-medium tracking-[0.08em] text-[#264B96]">
                {step.number}
              </span>
              <h3 className="mt-3 font-serif text-xl font-medium text-[#111827]">
                {step.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#4B5563]">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
