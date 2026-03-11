// src/sections/BentoSection.tsx
"use client";
import { motion } from "framer-motion";

export function BentoSection() {
  return (
    <section className="px-8 py-20">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <p
            className="text-xs uppercase tracking-widest mb-2"
            style={{ fontFamily: "'JetBrains Mono', monospace", color: 'var(--txt-3)' }}
          >
            The platform
          </p>
          <h2
            className="text-4xl font-black"
            style={{ color: 'var(--txt)', letterSpacing: '-0.03em', fontFamily: "'Outfit', sans-serif" }}
          >
            Why Choose <span className="text-grad-violet">EngiDev</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 auto-rows-[200px]">
          {/* Large card — 2×2 */}
          <motion.div
            className="md:col-span-2 md:row-span-2"
            whileHover={{ scale: 1.02 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <div
              className="h-full p-8 flex flex-col justify-end"
              style={{
                background: 'linear-gradient(135deg, rgba(79,70,229,0.6), rgba(168,85,247,0.6))',
                backdropFilter: 'blur(40px)',
                borderRadius: 24,
                border: '1px solid rgba(255,255,255,0.2)',
                boxShadow: '0 32px 100px rgba(0,0,0,0.5)',
              }}
            >
              <p className="text-xs font-mono mb-3" style={{ color: 'rgba(255,255,255,0.5)' }}>Featured</p>
              <h3 className="text-3xl font-black mb-2" style={{ color: '#fff', fontFamily: "'Outfit', sans-serif", letterSpacing: '-0.03em' }}>
                AI-Powered Learning
              </h3>
              <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.95rem' }}>
                Personalized lessons that adapt to your level and learning style
              </p>
            </div>
          </motion.div>

          {/* Small card: 500+ lessons */}
          <motion.div whileHover={{ scale: 1.05 }} transition={{ type: 'spring', stiffness: 300 }}>
            <div className="glass h-full p-6 flex items-center justify-center">
              <div className="text-center">
                <div className="text-4xl mb-2">📚</div>
                <p className="font-bold text-lg" style={{ color: 'var(--txt)' }}>500+ Lessons</p>
                <p className="text-xs mt-1" style={{ color: 'var(--txt-3)' }}>Comprehensive content</p>
              </div>
            </div>
          </motion.div>

          {/* Small card: Fast Progress */}
          <motion.div whileHover={{ scale: 1.05 }} transition={{ type: 'spring', stiffness: 300 }}>
            <div className="glass-x h-full p-6 flex items-center justify-center">
              <div className="text-center">
                <div className="text-4xl mb-2">⚡</div>
                <p className="font-bold text-lg" style={{ color: 'var(--txt)' }}>Fast Progress</p>
                <p className="text-xs mt-1" style={{ color: 'var(--txt-3)' }}>See results quickly</p>
              </div>
            </div>
          </motion.div>

          {/* Wide card — 2 cols */}
          <motion.div className="md:col-span-2" whileHover={{ scale: 1.02 }} transition={{ type: 'spring', stiffness: 300 }}>
            <div
              className="h-full p-6 flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, rgba(6,182,212,0.5), rgba(244,63,94,0.4))',
                backdropFilter: 'blur(40px)',
                borderRadius: 24,
                border: '1px solid rgba(255,255,255,0.2)',
                boxShadow: '0 32px 100px rgba(0,0,0,0.4)',
              }}
            >
              <div className="text-center">
                <p className="text-2xl font-black" style={{ color: '#fff', fontFamily: "'Outfit', sans-serif" }}>
                  Interactive Coding Exercises
                </p>
                <p style={{ color: 'rgba(255,255,255,0.6)', marginTop: 8 }}>Practice real-world scenarios</p>
              </div>
            </div>
          </motion.div>

          {/* Small card: Tech-Focused */}
          <motion.div whileHover={{ scale: 1.05 }} transition={{ type: 'spring', stiffness: 300 }}>
            <div className="glass h-full p-6 flex items-center justify-center">
              <div className="text-center">
                <div className="text-4xl mb-2">🎯</div>
                <p className="font-bold text-lg" style={{ color: 'var(--txt)' }}>Tech-Focused</p>
                <p className="text-xs mt-1" style={{ color: 'var(--txt-3)' }}>Industry-specific</p>
              </div>
            </div>
          </motion.div>

          {/* Small card: Certified */}
          <motion.div whileHover={{ scale: 1.05 }} transition={{ type: 'spring', stiffness: 300 }}>
            <div
              className="h-full p-6 flex items-center justify-center"
              style={{
                background: 'rgba(16,185,129,0.25)',
                backdropFilter: 'blur(40px)',
                borderRadius: 20,
                border: '1px solid rgba(16,185,129,0.4)',
                boxShadow: '0 32px 100px rgba(0,0,0,0.4)',
              }}
            >
              <div className="text-center">
                <div className="text-4xl mb-2">✓</div>
                <p className="font-bold text-lg" style={{ color: 'var(--txt)' }}>Certified</p>
                <p className="text-xs mt-1" style={{ color: 'var(--txt-3)' }}>Earn certificates</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}