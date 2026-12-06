import {
  ExampleGallerySection,
  FinalCtaSection,
  HeroSection,
  HowItWorksSection,
} from "@/components/landing";
import { ProductShowcaseStrip } from "@/components/shop";

export default function HomePage() {
  return (
    <div className="flex flex-col bg-[#F6F5F1] text-[#161613]">
      <HeroSection />
      <HowItWorksSection />
      <ExampleGallerySection />
      <ProductShowcaseStrip variant="landing" />
      <FinalCtaSection />
    </div>
  );
}
