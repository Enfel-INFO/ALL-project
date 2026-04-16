// src/components/effects/CounterStat.tsx
"use client";
import { motion, useInView, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useRef } from "react";

interface CounterStatProps {
  value: number;
  label: string;
  suffix?: string;
  gradient?: string;
}

export function CounterStat({ value, label, suffix = "", gradient = 'var(--grad-primary)' }: CounterStatProps) {
  const ref = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLDivElement>(null);
  const motionValue = useMotionValue(0);
  const springValue = useSpring(motionValue, { duration: 2000 });
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (isInView) motionValue.set(value);
  }, [isInView, motionValue, value]);

  useEffect(() => {
    springValue.on("change", (latest) => {
      if (numRef.current) {
        numRef.current.textContent = Math.floor(latest) + suffix;
      }
    });
  }, [springValue, suffix]);

  return (
    <div ref={ref} className="text-center space-y-2">
      <div
        ref={numRef}
        className="text-5xl font-black"
        style={{
          background: gradient,
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          fontFamily: "'Outfit', sans-serif",
          letterSpacing: '-0.04em',
        }}
      >
        0
      </div>
      <p className="text-sm font-medium" style={{ color: 'var(--txt-2)' }}>{label}</p>
    </div>
  );
}