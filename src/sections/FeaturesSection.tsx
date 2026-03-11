// src/sections/FeaturesSection.tsx
"use client";
import { motion } from "framer-motion";
import { Code, BookOpen, Users } from "lucide-react";

const features = [
  {
    icon: <Code className="w-7 h-7" />,
    title: "English for Developers",
    desc: "Technical English lessons built specifically for CS students — documentation, code comments, PRs, and more.",
    gradient: 'var(--grad-primary)',
  },
  {
    icon: <BookOpen className="w-7 h-7" />,
    title: "Structured Courses",
    desc: "Step-by-step technical language modules that progress from foundational vocabulary to advanced communication.",
    gradient: 'var(--grad-secondary)',
  },
  {
    icon: <Users className="w-7 h-7" />,
    title: "Student Focused",
    desc: "Built entirely around university CS curriculum needs. Real examples from real engineering contexts.",
    gradient: 'var(--grad-violet)',
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="px-8 py-20">
      <div className="max-w-7xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-14">
          <p
            className="text-xs uppercase tracking-widest mb-3"
            style={{ fontFamily: "'JetBrains Mono', monospace", color: 'var(--txt-3)' }}
          >
            Why this platform
          </p>
          <h2
            className="text-4xl font-black"
            style={{ color: 'var(--txt)', letterSpacing: '-0.03em', fontFamily: "'Outfit', sans-serif" }}
          >
            Designed for{' '}
            <span className="text-grad-primary">Computer Science</span>{' '}
            learners
          </h2>
        </div>

        {/* Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.12 }}
              viewport={{ once: true }}
              whileHover={{ y: -6 }}
              className="glass-x p-8 space-y-5"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ background: f.gradient, boxShadow: '0 8px 24px rgba(79,70,229,0.3)' }}
              >
                <span style={{ color: '#fff' }}>{f.icon}</span>
              </div>
              <h3
                className="text-xl font-bold"
                style={{ color: 'var(--txt)', fontFamily: "'Outfit', sans-serif" }}
              >
                {f.title}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--txt-2)' }}>
                {f.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}