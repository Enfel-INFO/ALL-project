"use client";

// src/pages/StudentDashboard.tsx
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Flame,
  Star,
  Zap,
  BookOpen,
  Clock,
  ArrowRight,
  ChevronRight,
  Trophy,
  Target,
  Play,
} from "lucide-react";

import { useUser } from "../context/UserContext";
import { MOCK_COURSES } from "../dashboard/constants";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay },
});

export default function StudentDashboard() {
const { user } = useUser();

if (!user) return null;
  const inProgress = MOCK_COURSES.filter(
    (c) => (c.progress ?? 0) > 0
  );
  const allCourses = MOCK_COURSES;

  return (
    <div className="space-y-8 pb-12">
      {/* ───────────────── Welcome Header ───────────────── */}
      <motion.div
        {...fadeUp(0)}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <p
            className="text-xs uppercase tracking-widest mb-1"
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              color: "var(--txt-3)",
            }}
          >
            Welcome back
          </p>

          <h1
            className="text-3xl font-black"
            style={{
              fontFamily: "'Outfit', sans-serif",
              color: "var(--txt)",
              letterSpacing: "-0.03em",
            }}
          >
            Hey,{" "}
            <span className="text-grad-primary">
              {user.name.split(" ")[0]}
            </span>{" "}
            👋
          </h1>

          <p className="text-sm mt-1" style={{ color: "var(--txt-2)" }}>
            You're on a {user.streak}-day streak. Keep it up!
          </p>
        </div>

        <Link href="/dashboard/courses">
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            className="btn-primary flex items-center gap-2"
            style={{ padding: "10px 22px" }}
          >
            Browse Courses <ArrowRight className="w-4 h-4" />
          </motion.button>
        </Link>
      </motion.div>

      {/* ───────────────── Stat Cards ───────────────── */}
      <motion.div
        {...fadeUp(0.08)}
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        {[
          {
            icon: Flame,
            label: "Day Streak",
            value: user.streak,
            color: "#f97316",
            grad: "var(--grad-accent)",
          },
          {
            icon: Star,
            label: "XP Points",
            value: user.points,
            color: "#818cf8",
            grad: "var(--grad-primary)",
          },
          {
            icon: Zap,
            label: "Level",
            value: user.level,
            color: "#06b6d4",
            grad: "var(--grad-secondary)",
          },
          {
            icon: Trophy,
            label: "Courses",
            value: allCourses.length,
            color: "#a855f7",
            grad: "var(--grad-violet)",
          },
        ].map(({ icon: Icon, label, value, color, grad }, i) => (
          <motion.div
            key={i}
            whileHover={{ y: -4, scale: 1.02 }}
            className="glass-x p-5 flex flex-col gap-3"
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                background: grad,
                boxShadow: `0 6px 20px ${color}40`,
              }}
            >
              <Icon className="w-5 h-5 text-white" />
            </div>

            <div>
              <p
                className="text-2xl font-black"
                style={{
                  color: "var(--txt)",
                  fontFamily: "'Outfit', sans-serif",
                }}
              >
                {value}
              </p>
              <p className="text-xs" style={{ color: "var(--txt-3)" }}>
                {label}
              </p>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* ───────────────── Continue Learning ───────────────── */}
      {inProgress.length > 0 && (
        <motion.div {...fadeUp(0.14)}>
          <div className="flex items-center justify-between mb-4">
            <h2
              className="text-lg font-black"
              style={{
                color: "var(--txt)",
                fontFamily: "'Outfit', sans-serif",
              }}
            >
              Continue Learning
            </h2>

            <Link
              href="/dashboard/courses"
              className="text-xs font-semibold"
              style={{ color: "#818cf8" }}
            >
              View all →
            </Link>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {inProgress.map((course) => (
              <motion.div
                key={course.id}
                whileHover={{ y: -3 }}
                className="glass-x p-5 flex gap-4 items-start"
              >
                <img
                  src={course.thumbnail}
                  alt={course.title}
                  className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                />

                <div className="flex-1 min-w-0">
                  <p
                    className="font-bold text-sm truncate"
                    style={{ color: "var(--txt)" }}
                  >
                    {course.title}
                  </p>

                  <p
                    className="text-xs mt-0.5 mb-3"
                    style={{ color: "var(--txt-3)" }}
                  >
                    {course.duration}
                  </p>

                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${course.progress ?? 0}%`,
                        background: "var(--grad-primary)",
                      }}
                    />
                  </div>

                  <p
                    className="text-xs mt-1.5"
                    style={{ color: "var(--txt-3)" }}
                  >
                    {course.progress}% complete
                  </p>
                </div>

                <Link
                  href={`/dashboard/course/${course.id}/lesson/${course.modules[0]?.lessons[0]?.id}`}
                >
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-9 h-9 rounded-full flex items-center justify-center"
                    style={{
                      background: "var(--grad-primary)",
                      boxShadow: "0 4px 14px rgba(79,70,229,0.4)",
                    }}
                  >
                    <Play className="w-4 h-4 text-white fill-white" />
                  </motion.button>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* ───────────────── All Courses Grid ───────────────── */}
      <motion.div {...fadeUp(0.2)}>
        <h2
          className="text-lg font-black mb-4"
          style={{
            color: "var(--txt)",
            fontFamily: "'Outfit', sans-serif",
          }}
        >
          All Courses
        </h2>

        <div className="grid md:grid-cols-3 gap-5">
          {allCourses.map((course, i) => (
            <motion.div
              key={course.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -5 }}
              className="glass-x overflow-hidden flex flex-col"
            >
              <div className="relative h-36 overflow-hidden">
                <img
                  src={course.thumbnail}
                  alt={course.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-5 flex flex-col flex-1">
                <h3
                  className="font-bold mb-2"
                  style={{
                    color: "var(--txt)",
                    fontFamily: "'Outfit', sans-serif",
                  }}
                >
                  {course.title}
                </h3>

                <p
                  className="text-xs leading-relaxed mb-4 flex-1"
                  style={{ color: "var(--txt-2)" }}
                >
                  {course.description.slice(0, 90)}…
                </p>

                <Link
                  href={`/dashboard/course/${course.id}/lesson/${course.modules[0]?.lessons[0]?.id ?? "intro"}`}
                >
                  <button className="btn-primary w-full flex items-center justify-center gap-2">
                    {(course.progress ?? 0) > 0
                      ? "Continue"
                      : "Start Course"}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* ───────────────── Progress Banner ───────────────── */}
      <motion.div
        {...fadeUp(0.26)}
        className="glass-xx p-8 flex flex-col md:flex-row items-center justify-between gap-6"
      >
        <div>
          <h3
            className="text-xl font-black mb-1"
            style={{
              color: "var(--txt)",
              fontFamily: "'Outfit', sans-serif",
            }}
          >
            Your Learning{" "}
            <span className="text-grad-primary">Progress</span>
          </h3>

          <p className="text-sm" style={{ color: "var(--txt-2)" }}>
            Consistency beats intensity every time.
          </p>
        </div>

        <div className="flex items-center gap-6">
          {[
            { label: "Lessons Done", value: "7", icon: BookOpen },
            { label: "Hours Studied", value: "4.2", icon: Clock },
            { label: "Accuracy", value: "84%", icon: Target },
          ].map(({ label, value, icon: Icon }, i) => (
            <div key={i} className="text-center">
              <Icon
                className="w-5 h-5 mx-auto mb-1"
                style={{ color: "#818cf8" }}
              />
              <p
                className="text-xl font-black"
                style={{
                  color: "var(--txt)",
                  fontFamily: "'Outfit', sans-serif",
                }}
              >
                {value}
              </p>
              <p
                className="text-xs"
                style={{ color: "var(--txt-3)" }}
              >
                {label}
              </p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}