// src/components/effects/ScrollProgress.tsx
"use client";
import { motion, useScroll } from "framer-motion";

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-0.5 origin-left z-[100]"
      style={{
        scaleX: scrollYProgress,
        background: "var(--grad-primary)",
      }}
    />
  );
}
