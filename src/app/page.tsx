import {
  ExampleGallerySection,
  FinalCtaSection,
  HeraldryGuideSection,
  HeroSection,
  HowItWorksSection,
} from "@/components/landing";

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <HeroSection />
      <HowItWorksSection />
      <HeraldryGuideSection />
      <ExampleGallerySection />
      <FinalCtaSection />
    </div>
  );
}
