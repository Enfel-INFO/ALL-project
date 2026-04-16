"use client";
// src/components/hero/HeroButtons.tsx
import Link from "next/link";
import { motion } from "framer-motion";

export function HeroButtons() {
  return (
    <div className="flex gap-4 flex-wrap">
      <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
        <Link href="/signup">
          <button className="btn-primary" style={{ padding: "12px 28px", fontSize: "0.95rem" }}>
            Start Learning →
          </button>
        </Link>
      </motion.div>

      <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
        <a href="#courses">
          <button className="btn-glass" style={{ padding: "12px 28px", fontSize: "0.95rem" }}>
            View Courses
          </button>
        </a>
      </motion.div>
    </div>
  );
}