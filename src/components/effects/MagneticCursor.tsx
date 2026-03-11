"use client";
// src/components/effects/MagneticCursor.tsx
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export function MagneticCursor() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const mouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", mouseMove);
    return () => window.removeEventListener("mousemove", mouseMove);
  }, []);

  return (
    <>
      <motion.div
        className="hidden md:block fixed top-0 left-0 w-4 h-4 bg-blue-600 rounded-full pointer-events-none z-50 mix-blend-difference"
        style={{ x: mousePosition.x - 8, y: mousePosition.y - 8 }}
      />
      <motion.div
        className="hidden md:block fixed top-0 left-0 w-1 h-1 bg-white rounded-full pointer-events-none z-50"
        style={{ x: mousePosition.x - 2, y: mousePosition.y - 2 }}
      />
    </>
  );
}