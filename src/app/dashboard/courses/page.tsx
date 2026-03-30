"use client";
// src/app/dashboard/courses/page.tsx

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Search,
  BookOpen,
  Clock,
  Users,
  Star,
  Headphones,
  Mic,
  ChevronRight,
  CheckCircle,
  Play,
  TrendingUp,
} from "lucide-react";
import { useUser } from "@/context/UserContext";
import { useStudentCourses } from "@/hooks/useCourseBuilder";
import type { Course } from "@/types/course";

const LEVEL_CONFIG: Record<string, { bg: string; color: string; dot: string }> =
  {
    Beginner: { bg: "rgba(52,211,153,0.12)", color: "#34d399", dot: "#34d399" },
    Intermediate: {
      bg: "rgba(96,165,250,0.12)",
      color: "#60a5fa",
      dot: "#60a5fa",
    },
    Advanced: {
      bg: "rgba(244,114,182,0.12)",
      color: "#f472b6",
      dot: "#f472b6",
    },
  };

function CourseCard({
  course,
  index,
  onEnroll,
}: {
  course: Course & {
    is_enrolled?: boolean;
    progress?: number;
    last_lesson_id?: string;
  };
  index: number;
  onEnroll: () => void;
}) {
  const level = LEVEL_CONFIG[course.level] ?? LEVEL_CONFIG.Beginner;
  const enrolled = !!course.is_enrolled;
  const progress = course.progress ?? 0;

  // ── CTA logic ────────────────────────────────────────────────
  // Enrolled + has progress  → "Continue"  → goes to last lesson directly
  // Enrolled + no progress   → "Start"     → goes to info page first
  // Not enrolled             → "Enroll"    → enrolls then goes to info page
  const hasProgress = enrolled && progress > 0;
  const isCompleted = enrolled && progress === 100;

  const ctaHref = hasProgress
    ? `/dashboard/course/${course.id}/lesson/${course.last_lesson_id}`
    : enrolled
      ? `/dashboard/course/${course.id}/info`
      : undefined; // handled by onClick

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: index * 0.06,
        duration: 0.4,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 16,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        cursor: "pointer",
        position: "relative",
      }}
    >
      {/* Thumbnail */}
      <div
        style={{
          position: "relative",
          height: 168,
          flexShrink: 0,
          overflow: "hidden",
        }}
      >
        {course.thumbnail_url ? (
          <img
            src={course.thumbnail_url}
            alt={course.title}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              background:
                "linear-gradient(135deg,#1e1b4b 0%,#312e81 50%,#1e3a5f 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Headphones
              style={{ width: 40, height: 40, color: "rgba(129,140,248,0.5)" }}
            />
          </div>
        )}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 60%)",
          }}
        />

        {/* Level badge */}
        <div
          style={{
            position: "absolute",
            top: 12,
            left: 12,
            display: "flex",
            alignItems: "center",
            gap: 5,
            padding: "4px 10px",
            borderRadius: 99,
            background: level.bg,
            backdropFilter: "blur(8px)",
            border: `1px solid ${level.color}30`,
          }}
        >
          <div
            style={{
              width: 5,
              height: 5,
              borderRadius: "50%",
              background: level.dot,
              flexShrink: 0,
            }}
          />
          <span style={{ fontSize: 11, fontWeight: 600, color: level.color }}>
            {course.level}
          </span>
        </div>

        {/* Enrolled badge */}
        {enrolled && (
          <div
            style={{
              position: "absolute",
              top: 12,
              right: 12,
              padding: "4px 10px",
              borderRadius: 99,
              background: "rgba(52,211,153,0.15)",
              border: "1px solid rgba(52,211,153,0.3)",
              backdropFilter: "blur(8px)",
            }}
          >
            <span style={{ fontSize: 11, fontWeight: 600, color: "#34d399" }}>
              Enrolled
            </span>
          </div>
        )}

        {/* Progress bar on thumbnail */}
        {enrolled && (
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: 3,
              background: "rgba(0,0,0,0.4)",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${progress}%`,
                background: isCompleted
                  ? "linear-gradient(90deg,#34d399,#6ee7b7)"
                  : "linear-gradient(90deg,#6366f1,#818cf8)",
                transition: "width 0.6s ease",
              }}
            />
          </div>
        )}
      </div>

      {/* Body */}
      <div
        style={{
          flex: 1,
          padding: "18px 20px 20px",
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        {/* Title + description */}
        <div>
          <h3
            style={{
              fontSize: 15,
              fontWeight: 700,
              color: "var(--txt)",
              fontFamily: "'Outfit', sans-serif",
              lineHeight: 1.3,
              marginBottom: 6,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {course.title}
          </h3>
          <p
            style={{
              fontSize: 12,
              color: "var(--txt-3)",
              lineHeight: 1.5,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {course.description}
          </p>
        </div>

        {/* Stats */}
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {course.duration_hours && (
            <span
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                fontSize: 11,
                color: "var(--txt-3)",
              }}
            >
              <Clock style={{ width: 11, height: 11 }} />
              {course.duration_hours}h
            </span>
          )}
          <span
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
              fontSize: 11,
              color: "var(--txt-3)",
            }}
          >
            <Users style={{ width: 11, height: 11 }} />
            {course.enrollment_count.toLocaleString()}
          </span>
          {course.rating > 0 && (
            <span
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                fontSize: 11,
                color: "#fbbf24",
              }}
            >
              <Star style={{ width: 11, height: 11, fill: "#fbbf24" }} />
              {course.rating.toFixed(1)}
            </span>
          )}
        </div>

        {/* Tags */}
        {course.tags && course.tags.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {course.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                style={{
                  padding: "3px 8px",
                  borderRadius: 6,
                  fontSize: 11,
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  color: "var(--txt-3)",
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Progress bar */}
        {enrolled && (
          <div style={{ marginTop: "auto" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 5,
              }}
            >
              <span style={{ fontSize: 11, color: "var(--txt-3)" }}>
                Progress
              </span>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: isCompleted ? "#34d399" : "var(--txt-2)",
                }}
              >
                {progress}%
              </span>
            </div>
            <div
              style={{
                height: 4,
                borderRadius: 99,
                background: "rgba(255,255,255,0.08)",
              }}
            >
              <div
                style={{
                  height: "100%",
                  borderRadius: 99,
                  width: `${progress}%`,
                  background: isCompleted
                    ? "linear-gradient(90deg,#34d399,#6ee7b7)"
                    : "linear-gradient(90deg,#6366f1,#818cf8)",
                  transition: "width 0.6s ease",
                }}
              />
            </div>
          </div>
        )}

        {/* ── CTA BUTTON ── */}
        <div style={{ marginTop: enrolled ? 8 : "auto", paddingTop: 4 }}>
          {isCompleted ? (
            // Completed
            <Link
              href={`/dashboard/course/${course.id}/lesson/${course.last_lesson_id}`}
              style={{ textDecoration: "none" }}
            >
              <motion.div
                whileTap={{ scale: 0.97 }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  padding: "10px 0",
                  borderRadius: 10,
                  background: "rgba(52,211,153,0.15)",
                  border: "1px solid rgba(52,211,153,0.3)",
                  color: "#34d399",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                <CheckCircle style={{ width: 15, height: 15 }} /> Completed
              </motion.div>
            </Link>
          ) : hasProgress ? (
            // Continue — has progress, go straight to last lesson
            <Link
              href={`/dashboard/course/${course.id}/lesson/${course.last_lesson_id}`}
              style={{ textDecoration: "none" }}
            >
              <motion.div
                whileTap={{ scale: 0.97 }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  padding: "10px 0",
                  borderRadius: 10,
                  background: "linear-gradient(135deg,#6366f1,#818cf8)",
                  color: "#fff",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                <Play style={{ width: 13, height: 13, fill: "white" }} />{" "}
                Continue
              </motion.div>
            </Link>
          ) : enrolled ? (
            // Enrolled but never started — go to info page
            <Link
              href={`/dashboard/course/${course.id}/info`}
              style={{ textDecoration: "none" }}
            >
              <motion.div
                whileTap={{ scale: 0.97 }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  padding: "10px 0",
                  borderRadius: 10,
                  background: "linear-gradient(135deg,#6366f1,#818cf8)",
                  color: "#fff",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                <Play style={{ width: 13, height: 13, fill: "white" }} /> Start
                Course
              </motion.div>
            </Link>
          ) : (
            // Not enrolled — enroll then go to info page
            <motion.div
              whileTap={{ scale: 0.97 }}
              onClick={onEnroll}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                padding: "10px 0",
                borderRadius: 10,
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.12)",
                color: "var(--txt-2)",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <BookOpen style={{ width: 14, height: 14 }} /> Enroll Free
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default function CoursesPage() {
  const { user } = useUser();
  const router = useRouter();
  const { courses, loading, enroll } = useStudentCourses(user?.id ?? "");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<
    "All" | "Beginner" | "Intermediate" | "Advanced" | "Enrolled"
  >("All");

  const enrolledCount = courses.filter((c: any) => c.is_enrolled).length;

  const filtered = courses.filter((c: any) => {
    const matchSearch =
      !search ||
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.description?.toLowerCase().includes(search.toLowerCase()) ||
      c.tags?.some((t: string) =>
        t.toLowerCase().includes(search.toLowerCase()),
      );
    const matchFilter =
      filter === "All"
        ? true
        : filter === "Enrolled"
          ? !!c.is_enrolled
          : c.level === filter;
    return matchSearch && matchFilter;
  });

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto" }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <p
          style={{
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: "var(--txt-3)",
            fontFamily: "'JetBrains Mono', monospace",
            marginBottom: 8,
          }}
        >
          Curriculum
        </p>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <h1
            style={{
              fontSize: 32,
              fontWeight: 800,
              color: "var(--txt)",
              fontFamily: "'Outfit', sans-serif",
              lineHeight: 1,
            }}
          >
            All Courses
          </h1>
          {enrolledCount > 0 && (
            <span
              style={{
                fontSize: 12,
                color: "var(--txt-3)",
                padding: "5px 12px",
                borderRadius: 99,
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              {enrolledCount} enrolled
            </span>
          )}
        </div>
      </div>

      {/* Hear-first banner */}
      <div
        style={{
          display: "flex",
          gap: 0,
          borderRadius: 14,
          overflow: "hidden",
          marginBottom: 32,
          border: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <div
          style={{
            padding: "14px 20px",
            display: "flex",
            alignItems: "center",
            gap: 10,
            background: "rgba(96,165,250,0.08)",
            borderRight: "1px solid rgba(255,255,255,0.08)",
            flexShrink: 0,
          }}
        >
          <Headphones style={{ width: 18, height: 18, color: "#60a5fa" }} />
          <span style={{ fontSize: 13, fontWeight: 600, color: "#60a5fa" }}>
            Listen first
          </span>
        </div>
        <div
          style={{
            flex: 1,
            padding: "14px 20px",
            background: "rgba(255,255,255,0.02)",
            display: "flex",
            alignItems: "center",
          }}
        >
          <ChevronRight
            style={{
              width: 14,
              height: 14,
              color: "var(--txt-3)",
              marginRight: 8,
              flexShrink: 0,
            }}
          />
          <p style={{ fontSize: 12, color: "var(--txt-3)", lineHeight: 1.4 }}>
            Every lesson begins with listening cards — vocabulary and concept
            input — before asking you to speak.
          </p>
        </div>
        <div
          style={{
            padding: "14px 20px",
            display: "flex",
            alignItems: "center",
            gap: 10,
            background: "rgba(52,211,153,0.08)",
            borderLeft: "1px solid rgba(255,255,255,0.08)",
            flexShrink: 0,
          }}
        >
          <Mic style={{ width: 18, height: 18, color: "#34d399" }} />
          <span style={{ fontSize: 13, fontWeight: 600, color: "#34d399" }}>
            Then speak
          </span>
        </div>
      </div>

      {/* Search + filters */}
      <div
        style={{ display: "flex", gap: 12, marginBottom: 28, flexWrap: "wrap" }}
      >
        <div style={{ flex: 1, minWidth: 200, position: "relative" }}>
          <Search
            style={{
              position: "absolute",
              left: 14,
              top: "50%",
              transform: "translateY(-50%)",
              width: 15,
              height: 15,
              color: "var(--txt-3)",
            }}
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses…"
            style={{
              width: "100%",
              padding: "10px 14px 10px 40px",
              borderRadius: 10,
              fontSize: 13,
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "var(--txt)",
              outline: "none",
            }}
          />
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {(
            ["All", "Enrolled", "Beginner", "Intermediate", "Advanced"] as const
          ).map((f) => (
            <motion.button
              key={f}
              whileTap={{ scale: 0.95 }}
              onClick={() => setFilter(f)}
              style={{
                padding: "9px 16px",
                borderRadius: 10,
                fontSize: 12,
                fontWeight: filter === f ? 600 : 400,
                cursor: "pointer",
                border: "none",
                background:
                  filter === f
                    ? "rgba(99,102,241,0.2)"
                    : "rgba(255,255,255,0.05)",
                color: filter === f ? "#818cf8" : "var(--txt-3)",
                boxShadow:
                  filter === f
                    ? "inset 0 0 0 1px rgba(99,102,241,0.4)"
                    : "inset 0 0 0 1px rgba(255,255,255,0.08)",
              }}
            >
              {f}
              {f === "Enrolled" && enrolledCount > 0 && (
                <span
                  style={{
                    marginLeft: 6,
                    padding: "1px 6px",
                    borderRadius: 99,
                    fontSize: 10,
                    fontWeight: 700,
                    background: "rgba(99,102,241,0.3)",
                    color: "#818cf8",
                  }}
                >
                  {enrolledCount}
                </span>
              )}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            padding: "80px 0",
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              border: "2px solid rgba(255,255,255,0.1)",
              borderTopColor: "#6366f1",
              animation: "spin 0.8s linear infinite",
            }}
          />
        </div>
      ) : filtered.length === 0 ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 12,
            padding: "80px 0",
            borderRadius: 16,
            border: "1px dashed rgba(255,255,255,0.1)",
          }}
        >
          <BookOpen
            style={{
              width: 36,
              height: 36,
              color: "var(--txt-3)",
              opacity: 0.4,
            }}
          />
          <p style={{ color: "var(--txt-3)", fontSize: 14 }}>
            No courses found
          </p>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
            gap: 20,
          }}
        >
          {filtered.map((course: any, i: number) => (
            <CourseCard
              key={course.id}
              course={course}
              index={i}
              onEnroll={async () => {
                // Enroll → then go to info page (first time experience)
                const id = await enroll(course.id);
                if (id) router.push(`/dashboard/course/${id}/info`);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
