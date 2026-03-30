"use client";
// src/app/dashboard/course/[id]/info/page.tsx
// Shown the FIRST time a student enrolls — gives full course overview before starting.

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Play, Clock, Users, Star, BookOpen,
  Headphones, Mic, ChevronDown, ChevronRight, CheckCircle, Zap,
} from "lucide-react";
import { useUser } from "@/context/UserContext";

const LEVEL_COLOR: Record<string, { bg: string; color: string }> = {
  Beginner:     { bg: "rgba(52,211,153,0.12)",  color: "#34d399" },
  Intermediate: { bg: "rgba(96,165,250,0.12)",  color: "#60a5fa" },
  Advanced:     { bg: "rgba(244,114,182,0.12)", color: "#f472b6" },
};

function ModuleAccordion({ mod, index }: { mod: any; index: number }) {
  const [open, setOpen] = useState(index === 0);
  return (
    <div style={{
      borderRadius: 12, overflow: "hidden",
      border: "1px solid rgba(255,255,255,0.07)",
      marginBottom: 8,
    }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: "100%", display: "flex", alignItems: "center", gap: 12,
          padding: "14px 18px", background: "rgba(255,255,255,0.03)",
          border: "none", cursor: "pointer", transition: "background 0.15s",
        }}
        onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.06)")}
        onMouseLeave={e => (e.currentTarget.style.background = "rgba(255,255,255,0.03)")}
      >
        <div style={{
          width: 26, height: 26, borderRadius: 8, flexShrink: 0,
          background: "rgba(99,102,241,0.2)", border: "1px solid rgba(99,102,241,0.3)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 11, fontWeight: 800, color: "#818cf8",
        }}>{index + 1}</div>
        <div style={{ flex: 1, textAlign: "left" }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: "var(--txt)", margin: 0 }}>{mod.title}</p>
          <p style={{ fontSize: 11, color: "var(--txt-3)", margin: "2px 0 0" }}>
            {mod.lessons?.length ?? 0} lessons
          </p>
        </div>
        <ChevronDown style={{
          width: 14, height: 14, color: "var(--txt-3)", flexShrink: 0,
          transform: open ? "rotate(0deg)" : "rotate(-90deg)", transition: "transform 0.2s",
        }} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ overflow: "hidden" }}
          >
            <div style={{ padding: "4px 0 8px" }}>
              {(mod.lessons ?? []).map((lesson: any, li: number) => (
                <div key={lesson.id} style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "8px 18px 8px 56px",
                }}>
                  <div style={{
                    width: 22, height: 22, borderRadius: 6, flexShrink: 0,
                    background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 10, color: "var(--txt-3)",
                  }}>{li + 1}</div>
                  <p style={{ fontSize: 12, color: "var(--txt-2)", margin: 0, flex: 1 }}>
                    {lesson.title}
                  </p>
                  {lesson.duration_minutes && (
                    <span style={{ fontSize: 10, color: "var(--txt-3)", flexShrink: 0 }}>
                      {lesson.duration_minutes}m
                    </span>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function CourseInfoPage() {
  const params   = useParams();
  const router   = useRouter();
  const { user } = useUser();
  const courseId = params?.id as string;

  const [course,   setCourse]   = useState<any>(null);
  const [loading,  setLoading]  = useState(true);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    if (!courseId || !user?.id) return;
    fetch(`/api/courses/${courseId}?student_id=${user.id}`)
      .then(r => r.json())
      .then(data => {
        if (!data.success) { router.replace("/dashboard/courses"); return; }
        setCourse(data.course);
      })
      .catch(() => router.replace("/dashboard/courses"))
      .finally(() => setLoading(false));
  }, [courseId, user?.id, router]);

  const handleStart = async () => {
    setStarting(true);
    const modules     = course?.modules ?? [];
    const firstLesson = modules[0]?.lessons?.[0];
    if (firstLesson) {
      router.push(`/dashboard/course/${courseId}/lesson/${firstLesson.id}`);
    } else {
      router.push("/dashboard/courses");
    }
  };

  const level     = LEVEL_CONFIG(course?.level);
  const totalLessons = (course?.modules ?? []).reduce(
    (sum: number, m: any) => sum + (m.lessons?.length ?? 0), 0
  );

  if (loading) return (
    <div style={{
      height: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "var(--bg-base)",
    }}>
      <div style={{
        width: 32, height: 32, borderRadius: "50%",
        border: "2px solid rgba(255,255,255,0.1)", borderTopColor: "#6366f1",
        animation: "spin 0.8s linear infinite",
      }} />
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-base)", position: "relative" }}>
      {/* Background blobs */}
      <div className="glass-scene" style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }}>
        <div className="glass-blob glass-blob-1" /><div className="glass-blob glass-blob-2" />
        <div className="glass-blob glass-blob-3" /><div className="glass-blob glass-blob-4" />
        <div className="glass-scene-noise" /><div className="glass-scene-grid" />
      </div>

      <div style={{ position: "relative", zIndex: 1 }}>
        {/* Hero */}
        <div style={{
          position: "relative", height: 380, overflow: "hidden",
        }}>
          {course?.thumbnail_url ? (
            <img
              src={course.thumbnail_url} alt=""
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <div style={{
              width: "100%", height: "100%",
              background: "linear-gradient(135deg,#0f0c29,#302b63,#24243e)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Headphones style={{ width: 64, height: 64, color: "rgba(129,140,248,0.3)" }} />
            </div>
          )}
          {/* Gradient overlay */}
          <div style={{
            position: "absolute", inset: 0,
            background: "linear-gradient(to bottom, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.85) 100%)",
          }} />

          {/* Back button */}
          <button
            onClick={() => router.push("/dashboard/courses")}
            style={{
              position: "absolute", top: 24, left: 24,
              display: "flex", alignItems: "center", gap: 6,
              padding: "8px 14px", borderRadius: 10,
              background: "rgba(0,0,0,0.4)", backdropFilter: "blur(12px)",
              border: "1px solid rgba(255,255,255,0.15)",
              color: "rgba(255,255,255,0.8)", fontSize: 13, fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <ArrowLeft style={{ width: 14, height: 14 }} /> Back
          </button>

          {/* Hero content */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: "absolute", bottom: 0, left: 0, right: 0,
              padding: "0 40px 36px",
              maxWidth: 960, margin: "0 auto",
            }}
          >
            {/* Level badge */}
            {course?.level && (
              <div style={{
                display: "inline-flex", alignItems: "center", gap: 6,
                padding: "4px 12px", borderRadius: 99, marginBottom: 12,
                background: level.bg, border: `1px solid ${level.color}30`,
              }}>
                <div style={{ width: 5, height: 5, borderRadius: "50%", background: level.color }} />
                <span style={{ fontSize: 11, fontWeight: 600, color: level.color }}>{course.level}</span>
              </div>
            )}
            <h1 style={{
              fontSize: 34, fontWeight: 900, color: "#fff",
              fontFamily: "'Outfit', sans-serif", letterSpacing: "-0.02em",
              lineHeight: 1.15, marginBottom: 10, maxWidth: 640,
            }}>{course?.title}</h1>
            {/* Stats row */}
            <div style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
              {course?.duration_hours && (
                <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, color: "rgba(255,255,255,0.6)" }}>
                  <Clock style={{ width: 13, height: 13 }} />{course.duration_hours}h total
                </span>
              )}
              <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, color: "rgba(255,255,255,0.6)" }}>
                <BookOpen style={{ width: 13, height: 13 }} />{totalLessons} lessons
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, color: "rgba(255,255,255,0.6)" }}>
                <Users style={{ width: 13, height: 13 }} />{course?.enrollment_count?.toLocaleString()} students
              </span>
              {course?.rating > 0 && (
                <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, color: "#fbbf24" }}>
                  <Star style={{ width: 13, height: 13, fill: "#fbbf24" }} />{course.rating.toFixed(1)}
                </span>
              )}
            </div>
          </motion.div>
        </div>

        {/* Body */}
        <div style={{ maxWidth: 960, margin: "0 auto", padding: "40px 40px 80px", display: "flex", gap: 32 }}>

          {/* Left — description + modules */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {/* Hear-first banner */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              style={{
                display: "flex", gap: 0, borderRadius: 14, overflow: "hidden",
                border: "1px solid rgba(255,255,255,0.08)", marginBottom: 28,
              }}
            >
              <div style={{ padding: "12px 18px", display: "flex", alignItems: "center", gap: 8, background: "rgba(96,165,250,0.08)", borderRight: "1px solid rgba(255,255,255,0.08)", flexShrink: 0 }}>
                <Headphones style={{ width: 16, height: 16, color: "#60a5fa" }} />
                <span style={{ fontSize: 12, fontWeight: 600, color: "#60a5fa" }}>Listen first</span>
              </div>
              <div style={{ flex: 1, padding: "12px 16px", background: "rgba(255,255,255,0.02)", display: "flex", alignItems: "center" }}>
                <p style={{ fontSize: 11, color: "var(--txt-3)", lineHeight: 1.4, margin: 0 }}>
                  Every lesson starts with listening cards — vocabulary &amp; concept input — before speaking practice.
                </p>
              </div>
              <div style={{ padding: "12px 18px", display: "flex", alignItems: "center", gap: 8, background: "rgba(52,211,153,0.08)", borderLeft: "1px solid rgba(255,255,255,0.08)", flexShrink: 0 }}>
                <Mic style={{ width: 16, height: 16, color: "#34d399" }} />
                <span style={{ fontSize: 12, fontWeight: 600, color: "#34d399" }}>Then speak</span>
              </div>
            </motion.div>

            {/* Description */}
            {course?.description && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ marginBottom: 32 }}>
                <h2 style={{ fontSize: 16, fontWeight: 800, color: "var(--txt)", marginBottom: 10, fontFamily: "'Outfit', sans-serif" }}>About this course</h2>
                <p style={{ fontSize: 13, color: "var(--txt-2)", lineHeight: 1.7 }}>{course.description}</p>
              </motion.div>
            )}

            {/* What you'll learn */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} style={{ marginBottom: 32 }}>
              <h2 style={{ fontSize: 16, fontWeight: 800, color: "var(--txt)", marginBottom: 14, fontFamily: "'Outfit', sans-serif" }}>What you'll learn</h2>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {[
                  "Hear CS vocabulary in real context",
                  "Understand spoken technical explanations",
                  "Use technical terms naturally in conversation",
                  "Explain programming concepts in English",
                  "Follow technical discussions and lectures",
                  "Practise speaking with confidence",
                ].map((item, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                    <CheckCircle style={{ width: 14, height: 14, color: "#34d399", flexShrink: 0, marginTop: 1 }} />
                    <span style={{ fontSize: 12, color: "var(--txt-2)", lineHeight: 1.4 }}>{item}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Course content */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <h2 style={{ fontSize: 16, fontWeight: 800, color: "var(--txt)", marginBottom: 14, fontFamily: "'Outfit', sans-serif" }}>
                Course content
                <span style={{ fontSize: 12, fontWeight: 500, color: "var(--txt-3)", marginLeft: 10 }}>
                  {course?.modules?.length ?? 0} modules · {totalLessons} lessons
                </span>
              </h2>
              {(course?.modules ?? []).map((mod: any, i: number) => (
                <ModuleAccordion key={mod.id} mod={mod} index={i} />
              ))}
            </motion.div>
          </div>

          {/* Right — sticky CTA card */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
            style={{
              width: 280, flexShrink: 0, alignSelf: "flex-start",
              position: "sticky", top: 24,
            }}
          >
            <div style={{
              borderRadius: 18, overflow: "hidden",
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.1)",
              backdropFilter: "blur(20px)",
            }}>
              {/* Card thumbnail */}
              <div style={{ height: 140, overflow: "hidden", position: "relative" }}>
                {course?.thumbnail_url ? (
                  <img src={course.thumbnail_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <div style={{ width: "100%", height: "100%", background: "linear-gradient(135deg,#1e1b4b,#312e81)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Headphones style={{ width: 36, height: 36, color: "rgba(129,140,248,0.4)" }} />
                  </div>
                )}
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.5))" }} />
              </div>

              <div style={{ padding: "20px 20px 24px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
                  {[
                    { icon: Zap,       label: "Free forever" },
                    { icon: BookOpen,  label: `${totalLessons} lessons` },
                    { icon: Headphones, label: "Listening + Speaking" },
                    { icon: Clock,     label: course?.duration_hours ? `${course.duration_hours}h content` : "Self-paced" },
                  ].map(({ icon: Icon, label }, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <Icon style={{ width: 14, height: 14, color: "#818cf8", flexShrink: 0 }} />
                      <span style={{ fontSize: 12, color: "var(--txt-2)" }}>{label}</span>
                    </div>
                  ))}
                </div>

                {/* CTA button */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleStart}
                  disabled={starting}
                  style={{
                    width: "100%", padding: "13px 0", borderRadius: 12,
                    background: "linear-gradient(135deg,#6366f1,#818cf8)",
                    border: "none", cursor: starting ? "wait" : "pointer",
                    color: "#fff", fontSize: 14, fontWeight: 700,
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                    boxShadow: "0 8px 24px rgba(99,102,241,0.4)",
                    opacity: starting ? 0.8 : 1,
                  }}
                >
                  {starting ? (
                    <>Loading…</>
                  ) : (
                    <><Play style={{ width: 15, height: 15, fill: "white" }} /> Start Learning</>
                  )}
                </motion.button>

                <p style={{ fontSize: 11, color: "var(--txt-3)", textAlign: "center", marginTop: 10 }}>
                  You're enrolled — start anytime
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function LEVEL_CONFIG(level?: string) {
  return LEVEL_COLOR[level ?? ""] ?? LEVEL_COLOR.Beginner;
}