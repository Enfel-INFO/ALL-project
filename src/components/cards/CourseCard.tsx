// src/components/cards/CourseCard.tsx
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { MouseEvent } from "react";
import { ArrowRight } from "lucide-react";

interface CourseCardProps {
  title: string;
  lessons: number;
  level: string;
}

const levelColors: Record<string, string> = {
  'A2–B1': 'var(--grad-secondary)',
  'B1':    'var(--grad-primary)',
  'B2':    'var(--grad-violet)',
};

export function CourseCard({ title, lessons, level }: CourseCardProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseXSpring = useSpring(x);
  const mouseYSpring = useSpring(y);
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ['7.5deg', '-7.5deg']);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ['-7.5deg', '7.5deg']);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => { x.set(0); y.set(0); };

  const gradient = levelColors[level] || 'var(--grad-primary)';

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
      className="glass-x p-6 space-y-4 cursor-pointer"
    >
      {/* Level badge */}
      <div style={{ transform: 'translateZ(20px)' }}>
        <span
          className="text-xs font-bold px-3 py-1 rounded-full"
          style={{
            background: gradient,
            color: '#fff',
            fontFamily: "'JetBrains Mono', monospace",
            display: 'inline-block',
          }}
        >
          {level}
        </span>
      </div>

      <h3
        className="text-xl font-bold"
        style={{ color: 'var(--txt)', fontFamily: "'Outfit', sans-serif", transform: 'translateZ(30px)' }}
      >
        {title}
      </h3>

      <div className="flex items-center justify-between" style={{ transform: 'translateZ(20px)' }}>
        <p className="text-sm" style={{ color: 'var(--txt-3)', fontFamily: "'JetBrains Mono', monospace" }}>
          {lessons} lessons
        </p>
        <button
          className="btn-primary flex items-center gap-1"
          style={{ padding: '6px 14px', fontSize: '0.78rem' }}
        >
          Enroll <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {/* Progress bar placeholder */}
      <div className="progress-track" style={{ transform: 'translateZ(10px)' }}>
        <div className="progress-fill" style={{ width: '0%', background: gradient }} />
      </div>
    </motion.div>
  );
}