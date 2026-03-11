// src/sections/CoursesSection.tsx
"use client";
import { motion } from "framer-motion";
import { CourseCard } from "@/components/cards/CourseCard";

const courses = [
  { title: "Technical English Basics", lessons: 18, level: "A2–B1" },
  { title: "CS Vocabulary",            lessons: 22, level: "A2–B1" },
  { title: "Reading Tech Docs",         lessons: 14, level: "B1"   },
];

export function CoursesSection() {
  return (
    <section id="courses" className="px-8 py-20">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <p
              className="text-xs uppercase tracking-widest mb-2"
              style={{ fontFamily: "'JetBrains Mono', monospace", color: 'var(--txt-3)' }}
            >
              Curriculum
            </p>
            <h2
              className="text-4xl font-black"
              style={{ color: 'var(--txt)', letterSpacing: '-0.03em', fontFamily: "'Outfit', sans-serif" }}
            >
              Popular <span className="text-grad-secondary">Courses</span>
            </h2>
          </div>

          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            className="btn-glass self-start md:self-auto"
          >
            All Courses →
          </motion.button>
        </div>

        {/* Course cards */}
        <div className="grid md:grid-cols-3 gap-6">
          {courses.map((c, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              viewport={{ once: true }}
            >
              <CourseCard {...c} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}