// src/components/hero/HeroImageCard.tsx
import { motion } from "framer-motion";

export function HeroImageCard() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.7, delay: 0.2 }}
      className="relative"
    >
      {/* Main card */}
      <div className="glass-xx p-6">
        <img
          src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f"
          alt="Students learning"
          className="rounded-2xl w-full object-cover"
          style={{ height: 360 }}
        />
      </div>

      {/* Floating badge — bottom left */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="glass absolute -bottom-5 -left-5 px-5 py-3"
        style={{ borderRadius: '16px' }}
      >
        <p className="text-sm font-bold" style={{ color: 'var(--txt)' }}>+120 Lessons</p>
        <p className="text-xs" style={{ color: 'var(--txt-3)' }}>CS English Content</p>
      </motion.div>

      {/* Floating badge — top right */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
        className="glass absolute -top-4 -right-4 px-4 py-2"
        style={{ borderRadius: '12px', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.72rem', color: 'var(--txt-2)' }}
      >
        🎓 10k+ Students
      </motion.div>
    </motion.div>
  );
}