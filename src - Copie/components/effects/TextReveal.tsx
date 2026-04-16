// src/components/effects/TextReveal.tsx
"use client";
import { motion } from "framer-motion";
import { ReactNode, CSSProperties } from "react";

interface TextRevealProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function TextReveal({ children, className = "", style }: TextRevealProps) {
  const text = typeof children === "string" ? children : String(children);
  const words = text.split(" ");

  return (
    <motion.div className={className} style={style}>
      {words.map((word, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: i * 0.08 }}
          viewport={{ once: true }}
          className="inline-block mr-2"
        >
          {word}
        </motion.span>
      ))}
    </motion.div>
  );
}