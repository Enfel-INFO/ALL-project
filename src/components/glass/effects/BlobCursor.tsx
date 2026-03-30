// src/components/effects/BlobCursor.tsx
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect } from "react";

export function BlobCursor() {
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  const springConfig = { damping: 25, stiffness: 300 };
  const cursorXSpring = useSpring(cursorX, springConfig);
  const cursorYSpring = useSpring(cursorY, springConfig);

  useEffect(() => {
    const moveCursor = (e: MouseEvent) => {
      cursorX.set(e.clientX - 64);
      cursorY.set(e.clientY - 64);
    };

    window.addEventListener("mousemove", moveCursor);
    return () => window.removeEventListener("mousemove", moveCursor);
  }, [cursorX, cursorY]);

  return (
    <motion.div
      className="hidden md:block fixed w-32 h-32 rounded-full pointer-events-none z-50 mix-blend-screen"
      style={{
        x: cursorXSpring,
        y: cursorYSpring,
        background: "radial-gradient(circle, rgba(59,130,246,0.3) 0%, rgba(147,51,234,0.1) 50%, transparent 70%)",
        filter: "blur(20px)",
      }}
    />
  );
}