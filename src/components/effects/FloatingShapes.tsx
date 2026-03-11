"use client";
import { motion } from "framer-motion";

export function FloatingShapes() {
  const shapes = [
    { size: 200, left: "10%", top: "20%", delay: 0 }, // Increased size
    { size: 250, left: "80%", top: "60%", delay: 0.5 }, // Increased size
    { size: 150, left: "60%", top: "10%", delay: 1 }, // Increased size
    { size: 300, left: "20%", top: "70%", delay: 1.5 }, // Increased size
  ];

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {shapes.map((shape, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-gradient-to-br from-blue-400/30 to-purple-400/30 blur-2xl" // Increased opacity, reduced blur
          style={{
            width: shape.size,
            height: shape.size,
            left: shape.left,
            top: shape.top,
          }}
          animate={{
            y: [0, -30, 0],
            x: [0, 20, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            delay: shape.delay,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}
