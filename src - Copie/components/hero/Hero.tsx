// src/components/hero/Hero.tsx
"use client";
import { motion } from "framer-motion";
import { HeroButtons } from "./HeroButtons";
import { HeroSearch } from "./HeroSearch";
import { HeroImageCard } from "./HeroImageCard";
import { TextReveal } from "@/components/effects/TextReveal";

export function Hero() {
  return (
    <section className="px-8 py-20 grid md:grid-cols-2 gap-12 items-center max-w-7xl mx-auto">
      {/* Left: text */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="space-y-7"
      >
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="glass inline-flex items-center gap-2 px-4 py-2"
          style={{
            borderRadius: "50px",
            fontSize: "0.75rem",
            fontFamily: "'JetBrains Mono', monospace",
            color: "var(--txt-2)",
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              background: "var(--grad-secondary)",
              animation: "glassBadgePulse 2s ease-in-out infinite",
              display: "inline-block",
            }}
          />
          CS English · AI-Powered Learning
        </motion.div>

        <TextReveal
          className="text-5xl font-black leading-tight"
          style={{
            letterSpacing: "-0.03em",
            fontFamily: "'Outfit', sans-serif",
            color: "var(--txt)",
          }}
        >
          Master English for Computer Science
        </TextReveal>

        <p
          className="text-lg leading-relaxed"
          style={{ color: "var(--txt-2)" }}
        >
          An e-learning platform for CS students to improve technical English
          and developer communication skills.
        </p>

        <HeroButtons />
        <HeroSearch />
      </motion.div>

      {/* Right: image card */}
      <HeroImageCard />
    </section>
  );
}
