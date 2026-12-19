import { createFileRoute } from "@tanstack/react-router";
import { HeroSection } from "@/components/home/HeroSection";
import { AboutIntro } from "@/components/sections/AboutIntro";
import { SalonShowcase } from "@/components/sections/SalonShowcase";
import { ServicesPreview } from "@/components/home/ServicesPreview";
import { QuoteBreak } from "@/components/home/QuoteBreak";
import { Transformations } from "@/components/home/Transformations";
import { InstagramSection } from "@/components/home/InstagramSection";
import { Testimonials } from "@/components/home/Testimonials";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <>
      <HeroSection />
      <AboutIntro />
      <SalonShowcase />
      <ServicesPreview />
      <QuoteBreak>
        <Transformations />
      </QuoteBreak>
      <InstagramSection />
      <Testimonials />
    </>
  );
}
