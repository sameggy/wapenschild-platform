const PROCESS_STEPS = [
  {
    number: "01",
    title: "Uw naam en achtergrond",
    description:
      "We ontleden de taalkundige herkomst van uw familienaam en verweven de streek, het beroep of de traditie die door uw generaties loopt.",
  },
  {
    number: "02",
    title: "Waarden en familieverhaal",
    description:
      "Zonder heraldisch jargon kiest u de waarden en persoonlijke wapenspreuk die bij uw familie passen — in helder Nederlands, met optioneel Latijn.",
  },
  {
    number: "03",
    title: "Wapendossier en Wapenbrief",
    description:
      "U ontvangt een heraldisch correct voorstel met volledige blazoenering, symbolische toelichting, hoge-resolutie export en een drukklare A4-wapenbrief.",
  },
] as const;

export function HowItWorksSection() {
  return (
    <section
      id="hoe-het-werkt"
      className="border-t border-[#E5E7EB] bg-white py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <span className="editorial-eyebrow">Werkwijze</span>
          <h2 className="mt-4 font-serif text-3xl font-normal text-[#111827] sm:text-4xl">
            Hoe het werkt
          </h2>
        </div>

        <ol className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
          {PROCESS_STEPS.map((step) => (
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
