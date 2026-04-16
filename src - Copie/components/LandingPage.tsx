// src/pages/LandingPage.tsx
import { GlassScene } from "@/components/glass/GlassScene";
import { Navbar } from "@/components/layout/Navbar";
import { Hero } from "@/components/hero/Hero";
import { FeaturesSection } from "@/sections/FeaturesSection";
import { CoursesSection } from "@/sections/CoursesSection";
import { StatsSection } from "@/sections/StatsSection";
import { BentoSection } from "@/sections/BentoSection";
import { Footer } from "@/components/layout/Footer";
import { ScrollProgress } from "@/components/effects/ScrollProgress";
import { MagneticCursor } from "@/components/effects/MagneticCursor";

export default function LandingPage() {
  return (
    <>
      {/* Fixed glass background — MUST be first, outside scroll container */}
      <GlassScene />

      {/* Cursor + scroll effects */}
      <MagneticCursor />
      <ScrollProgress />

      {/* Page content — positioned above scene via z-index */}
      <div className="relative z-10 min-h-screen">
        <Navbar />
        <Hero />
        <FeaturesSection />
        <CoursesSection />
        <StatsSection />
        <BentoSection />
        <Footer />
      </div>
    </>
  );
}
