import {
  ExampleGallerySection,
  FinalCtaSection,
  HeroSection,
  HowItWorksSection,
} from "@/components/landing";

export default function HomePage() {
  return (
    <div className="flex flex-col bg-white">
      <HeroSection />
      <HowItWorksSection />
      <ExampleGallerySection />
      <FinalCtaSection />
    </div>
  );
}
