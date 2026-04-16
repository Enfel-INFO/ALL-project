"use client";
// src/app/dashboard/course/[id]/info/page.tsx
// "Enroll Me" button enrolls student, then flips to "Continue Learning" on the same page

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Play, Clock, Users, Star, BookOpen,
  Headphones, Mic, ChevronDown, CheckCircle, Zap,
  BarChart2, Award, Target, MessageSquare,
} from "lucide-react";
import { useUser } from "@/context/UserContext";

const LEVEL_COLOR: Record<
  string,
  { bg: string; color: string; border: string }
> = {
  Beginner: {
    bg: "rgba(52,211,153,0.12)",
    color: "#34d399",
    border: "rgba(52,211,153,0.25)",
  },
  Intermediate: {
    bg: "rgba(96,165,250,0.12)",
    color: "#60a5fa",
    border: "rgba(96,165,250,0.25)",
  },
  Advanced: {
    bg: "rgba(244,114,182,0.12)",
    color: "#f472b6",
    border: "rgba(244,114,182,0.25)",
  },
};

function ModuleAccordion({ mod, index }: { mod: any; index: number }) {
  const [open, setOpen] = useState(index === 0);
  const lessonCount = mod.lessons?.length ?? 0;

  return (
    <div
      style={{
        borderRadius: 14,
        overflow: "hidden",
        border: "1px solid var(--gl-stroke)",
        marginBottom: 8,
        background: "var(--gl-fill)",
      }}
    >
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "16px 20px",
          background: open ? "rgba(99,102,241,0.06)" : "transparent",
          border: "none",
          cursor: "pointer",
          transition: "background 0.15s",
        }}
      >
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            flexShrink: 0,
            background: open ? "rgba(99,102,241,0.25)" : "rgba(99,102,241,0.1)",
            border: "1px solid rgba(99,102,241,0.3)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 12,
            fontWeight: 800,
            color: "#818cf8",
            transition: "all 0.2s",
          }}
        >
          {index + 1}
        </div>
        <div style={{ flex: 1, textAlign: "left" }}>
          <p
            style={{
              fontSize: 14,
              fontWeight: 700,
              color: "var(--txt)",
              margin: 0,
            }}
          >
            {mod.title}
          </p>
          <p style={{ fontSize: 11, color: "var(--txt-3)", margin: "2px 0 0" }}>
            {lessonCount} lesson{lessonCount !== 1 ? "s" : ""}
            {mod.description && ` · ${mod.description}`}
          </p>
        </div>
        <ChevronDown
          style={{
            width: 15,
            height: 15,
            color: "var(--txt-3)",
            flexShrink: 0,
            transform: open ? "rotate(0deg)" : "rotate(-90deg)",
            transition: "transform 0.2s",
          }}
        />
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
            <div style={{ borderTop: "1px solid var(--gl-stroke)" }}>
              {(mod.lessons ?? []).map((lesson: any, li: number) => (
                <div
                  key={lesson.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "12px 20px 12px 66px",
                    borderBottom:
                      li < (mod.lessons?.length ?? 0) - 1
                        ? "1px solid rgba(255,255,255,0.04)"
                        : "none",
                    transition: "background 0.15s",
                  }}
                >
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 7,
                      flexShrink: 0,
                      background: "var(--gl-fill-md)",
                      border: "1px solid var(--gl-stroke)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 10,
                      color: "var(--txt-3)",
                      fontWeight: 700,
                    }}
                  >
                    {li + 1}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p
                      style={{
                        fontSize: 13,
                        color: "var(--txt-2)",
                        margin: 0,
                        fontWeight: 500,
                      }}
                    >
                      {lesson.title}
                    </p>
                    {lesson.topic && (
                      <p
                        style={{
                          fontSize: 11,
                          color: "var(--txt-3)",
                          margin: "2px 0 0",
                        }}
                      >
                        {lesson.topic}
                      </p>
                    )}
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: 8,
                      alignItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 3,
                        fontSize: 10,
                        color: "#60a5fa",
                        padding: "2px 7px",
                        borderRadius: 20,
                        background: "rgba(96,165,250,0.1)",
                      }}
                    >
                      <Headphones style={{ width: 9, height: 9 }} /> Listen
                    </span>
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 3,
                        fontSize: 10,
                        color: "#34d399",
                        padding: "2px 7px",
                        borderRadius: 20,
                        background: "rgba(52,211,153,0.1)",
                      }}
                    >
                      <Mic style={{ width: 9, height: 9 }} /> Speak
                    </span>
                    {lesson.duration_minutes && (
                      <span
                        style={{
                          fontSize: 10,
                          color: "var(--txt-3)",
                          minWidth: 28,
                          textAlign: "right",
                        }}
                      >
                        {lesson.duration_minutes}m
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const OUTCOMES = [
  {
    icon: Headphones,
    text: "Hear CS vocabulary in real technical context",
    color: "#60a5fa",
  },
  {
    icon: MessageSquare,
    text: "Follow spoken technical explanations easily",
    color: "#818cf8",
  },
  {
    icon: Mic,
    text: "Use technical terms naturally in conversation",
    color: "#34d399",
  },
  {
    icon: Target,
    text: "Explain programming concepts clearly in English",
    color: "#f472b6",
  },
  {
    icon: BarChart2,
    text: "Track your progress through structured stages",
    color: "#fbbf24",
  },
  {
    icon: Award,
    text: "Build real confidence speaking with developers",
    color: "#fb923c",
  },
];

export default function CourseInfoPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useUser();
  const courseId = params?.id as string;

  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);

  useEffect(() => {
    if (!courseId || !user?.id) return;
    fetch(`/api/courses/${courseId}?student_id=${user.id}`)
      .then((r) => r.json())
      .then((data) => {
        if (!data.success) {
          router.replace("/dashboard/courses");
          return;
        }
        setCourse(data.course);
      })
      .catch(() => router.replace("/dashboard/courses"))
      .finally(() => setLoading(false));
  }, [courseId, user?.id, router]);

  const [justEnrolled, setJustEnrolled] = useState(false);

  // Enroll Me — only enrolls in DB, does NOT navigate away
  const handleEnroll = async () => {
    if (!user?.id || !courseId) return;
    setStarting(true);
    setStartError(null);
    try {
      const enrollRes = await fetch(`/api/courses/${courseId}/enroll`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ student_id: user.id }),
      });
      const enrollData = await enrollRes.json();
      if (enrollData.success || enrollData.already) {
        setJustEnrolled(true);
        // Update the local course state so the UI reflects enrollment immediately
        setCourse((prev) => (prev ? { ...prev, is_enrolled: true } : prev));
      } else {
        setStartError("Could not enroll. Please try again.");
      }
    } catch (err) {
      console.error("[CourseInfoPage] handleEnroll failed:", err);
      setStartError("Something went wrong. Please try again.");
    } finally {
      setStarting(false);
    }
  };

  // Continue Learning — navigate to first lesson (or last lesson if they have one)
  const handleContinue = () => {
    if (course?.last_lesson_id) {
      router.push(
        `/dashboard/course/${courseId}/lesson/${course.last_lesson_id}`,
      );
    } else {
      const firstLesson = course?.modules?.[0]?.lessons?.[0];
      if (firstLesson) {
        router.push(`/dashboard/course/${courseId}/lesson/${firstLesson.id}`);
      } else {
        router.push(`/dashboard/courses`);
      }
    }
  };

  const isAlreadyEnrolled = !!course?.is_enrolled;
  const isNowEnrolled = isAlreadyEnrolled || justEnrolled;
  const level = LEVEL_COLOR[course?.level ?? ""] ?? LEVEL_COLOR.Beginner;
  const totalLessons = (course?.modules ?? []).reduce(
    (sum: number, m: any) => sum + (m.lessons?.length ?? 0),
    0,
  );
  const totalModules = course?.modules?.length ?? 0;

  if (loading)
    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--bg-base)",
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
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--bg-base)",
        position: "relative",
      }}
    >
      {/* Background blobs */}
      <div
        className="glass-scene"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 0,
          pointerEvents: "none",
        }}
      >
        <div className="glass-blob glass-blob-1" />
        <div className="glass-blob glass-blob-2" />
        <div className="glass-blob glass-blob-3" />
        <div className="glass-blob glass-blob-4" />
        <div className="glass-scene-noise" />
        <div className="glass-scene-grid" />
      </div>

      <div style={{ position: "relative", zIndex: 1 }}>
        {/* ── HERO ── */}
        <div style={{ position: "relative", height: 400, overflow: "hidden" }}>
          {course?.thumbnail_url ? (
            <img
              src={course.thumbnail_url}
              alt=""
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <div
              style={{
                width: "100%",
                height: "100%",
                background: course?.color_hex
                  ? `linear-gradient(135deg, ${course.color_hex}cc, ${course.color_hex}44)`
                  : "linear-gradient(135deg,#0f0c29,#302b63,#24243e)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div style={{ textAlign: "center", opacity: 0.3 }}>
                <Headphones
                  style={{
                    width: 80,
                    height: 80,
                    color: "#818cf8",
                    margin: "0 auto 12px",
                  }}
                />
              </div>
            </div>
          )}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0.88) 100%)",
            }}
          />

          {/* Back button */}
          <button
            onClick={() => router.push("/dashboard/courses")}
            style={{
              position: "absolute",
              top: 24,
              left: 24,
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 14px",
              borderRadius: 10,
              background: "rgba(0,0,0,0.4)",
              backdropFilter: "blur(12px)",
              border: "1px solid rgba(255,255,255,0.15)",
              color: "rgba(255,255,255,0.8)",
              fontSize: 13,
              fontWeight: 600,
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
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              padding: "0 40px 40px",
              maxWidth: 1000,
              margin: "0 auto",
            }}
          >
            <div
              style={{
                display: "flex",
                gap: 8,
                marginBottom: 14,
                flexWrap: "wrap",
              }}
            >
              {course?.level && (
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "5px 13px",
                    borderRadius: 99,
                    background: level.bg,
                    border: `1px solid ${level.border}`,
                    backdropFilter: "blur(12px)",
                  }}
                >
                  <div
                    style={{
                      width: 5,
                      height: 5,
                      borderRadius: "50%",
                      background: level.color,
                    }}
                  />
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: level.color,
                    }}
                  >
                    {course.level}
                  </span>
                </div>
              )}
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "5px 13px",
                  borderRadius: 99,
                  background: "rgba(96,165,250,0.15)",
                  border: "1px solid rgba(96,165,250,0.3)",
                  backdropFilter: "blur(12px)",
                }}
              >
                <Headphones
                  style={{ width: 10, height: 10, color: "#60a5fa" }}
                />
                <span
                  style={{ fontSize: 11, fontWeight: 600, color: "#60a5fa" }}
                >
                  Listening + Speaking
                </span>
              </div>
            </div>

            <h1
              style={{
                fontSize: 36,
                fontWeight: 900,
                color: "#fff",
                fontFamily: "'Outfit', sans-serif",
                letterSpacing: "-0.025em",
                lineHeight: 1.15,
                marginBottom: 14,
                maxWidth: 700,
              }}
            >
              {course?.title}
            </h1>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                flexWrap: "wrap",
              }}
            >
              {[
                course?.duration_hours && {
                  icon: Clock,
                  text: `${course.duration_hours}h total`,
                },
                { icon: BookOpen, text: `${totalLessons} lessons` },
                { icon: BarChart2, text: `${totalModules} modules` },
                (course?.enrollment_count ?? 0) > 0 && {
                  icon: Users,
                  text: `${(course.enrollment_count ?? 0).toLocaleString()} students`,
                },
                (course?.rating ?? 0) > 0 && {
                  icon: Star,
                  text: (course.rating ?? 0).toFixed(1),
                  color: "#fbbf24",
                },
              ]
                .filter(Boolean)
                .map((item: any, i) => (
                  <span
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 5,
                      fontSize: 13,
                      color: item.color ?? "rgba(255,255,255,0.65)",
                    }}
                  >
                    <item.icon
                      style={{
                        width: 13,
                        height: 13,
                        fill: item.color ? item.color : undefined,
                      }}
                    />
                    {item.text}
                  </span>
                ))}
            </div>
          </motion.div>
        </div>

        {/* ── MAIN BODY ── */}
        <div
          style={{
            maxWidth: 1000,
            margin: "0 auto",
            padding: "40px 40px 100px",
          }}
        >
          <div style={{ display: "flex", gap: 36, alignItems: "flex-start" }}>
            {/* ── LEFT COLUMN ── */}
            <div style={{ flex: 1, minWidth: 0 }}>
              {course?.description && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="glass-x"
                  style={{
                    borderRadius: 18,
                    padding: "24px 28px",
                    marginBottom: 24,
                  }}
                >
                  <h2
                    style={{
                      fontSize: 16,
                      fontWeight: 800,
                      color: "var(--txt)",
                      marginBottom: 10,
                      fontFamily: "'Outfit', sans-serif",
                    }}
                  >
                    About this course
                  </h2>
                  <p
                    style={{
                      fontSize: 14,
                      color: "var(--txt-2)",
                      lineHeight: 1.75,
                      margin: 0,
                    }}
                  >
                    {course.description}
                  </p>
                </motion.div>
              )}

              {/* Hear-first method banner */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr auto 1fr",
                  borderRadius: 18,
                  overflow: "hidden",
                  border: "1px solid var(--gl-stroke)",
                  marginBottom: 24,
                  background: "var(--gl-fill)",
                }}
              >
                <div
                  style={{
                    padding: "18px 20px",
                    background: "rgba(96,165,250,0.06)",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      background: "rgba(96,165,250,0.15)",
                      border: "1px solid rgba(96,165,250,0.2)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Headphones
                      style={{ width: 16, height: 16, color: "#60a5fa" }}
                    />
                  </div>
                  <div>
                    <p
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        color: "#60a5fa",
                        margin: "0 0 2px",
                      }}
                    >
                      Step 1: Listen
                    </p>
                    <p
                      style={{
                        fontSize: 11,
                        color: "var(--txt-3)",
                        margin: 0,
                        lineHeight: 1.4,
                      }}
                    >
                      Hear vocabulary & concepts at 4 difficulty stages
                    </p>
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "0 16px",
                    background: "var(--gl-fill-md)",
                  }}
                >
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      background: "var(--gl-fill-md)",
                      border: "1px solid var(--gl-stroke)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <span style={{ fontSize: 11, color: "var(--txt-3)" }}>
                      →
                    </span>
                  </div>
                </div>
                <div
                  style={{
                    padding: "18px 20px",
                    background: "rgba(52,211,153,0.06)",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      background: "rgba(52,211,153,0.15)",
                      border: "1px solid rgba(52,211,153,0.2)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Mic style={{ width: 16, height: 16, color: "#34d399" }} />
                  </div>
                  <div>
                    <p
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        color: "#34d399",
                        margin: "0 0 2px",
                      }}
                    >
                      Step 2: Speak
                    </p>
                    <p
                      style={{
                        fontSize: 11,
                        color: "var(--txt-3)",
                        margin: 0,
                        lineHeight: 1.4,
                      }}
                    >
                      Practise producing the same language with confidence
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* What you'll learn */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-x"
                style={{
                  borderRadius: 18,
                  padding: "24px 28px",
                  marginBottom: 24,
                }}
              >
                <h2
                  style={{
                    fontSize: 16,
                    fontWeight: 800,
                    color: "var(--txt)",
                    marginBottom: 16,
                    fontFamily: "'Outfit', sans-serif",
                  }}
                >
                  What you'll learn
                </h2>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 12,
                  }}
                >
                  {OUTCOMES.map((item, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.25 + i * 0.05 }}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 10,
                      }}
                    >
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 8,
                          flexShrink: 0,
                          marginTop: 1,
                          background: `${item.color}18`,
                          border: `1px solid ${item.color}30`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <item.icon
                          style={{ width: 13, height: 13, color: item.color }}
                        />
                      </div>
                      <span
                        style={{
                          fontSize: 12,
                          color: "var(--txt-2)",
                          lineHeight: 1.5,
                          paddingTop: 5,
                        }}
                      >
                        {item.text}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Course content accordion */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 16,
                  }}
                >
                  <h2
                    style={{
                      fontSize: 16,
                      fontWeight: 800,
                      color: "var(--txt)",
                      margin: 0,
                      fontFamily: "'Outfit', sans-serif",
                    }}
                  >
                    Course content
                  </h2>
                  <div style={{ display: "flex", gap: 12 }}>
                    <span style={{ fontSize: 12, color: "var(--txt-3)" }}>
                      {totalModules} modules
                    </span>
                    <span style={{ fontSize: 12, color: "var(--txt-3)" }}>
                      ·
                    </span>
                    <span style={{ fontSize: 12, color: "var(--txt-3)" }}>
                      {totalLessons} lessons
                    </span>
                  </div>
                </div>
                {(course?.modules ?? []).map((mod: any, i: number) => (
                  <ModuleAccordion key={mod.id} mod={mod} index={i} />
                ))}
              </motion.div>
            </div>

            {/* ── RIGHT COLUMN — Sticky CTA ── */}
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              style={{
                width: 296,
                flexShrink: 0,
                alignSelf: "flex-start",
                position: "sticky",
                top: 24,
              }}
            >
              <div
                className="glass-xx"
                style={{ borderRadius: 22, overflow: "hidden" }}
              >
                {/* Card thumbnail */}
                <div
                  style={{
                    height: 152,
                    overflow: "hidden",
                    position: "relative",
                  }}
                >
                  {course?.thumbnail_url ? (
                    <img
                      src={course.thumbnail_url}
                      alt=""
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: "100%",
                        height: "100%",
                        background: course?.color_hex
                          ? `${course.color_hex}`
                          : "linear-gradient(135deg,#1e1b4b,#312e81)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Headphones
                        style={{
                          width: 40,
                          height: 40,
                          color: "rgba(255,255,255,0.3)",
                        }}
                      />
                    </div>
                  )}
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background:
                        "linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.6))",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      bottom: 14,
                      left: 16,
                      padding: "4px 12px",
                      borderRadius: 99,
                      background: "rgba(52,211,153,0.2)",
                      border: "1px solid rgba(52,211,153,0.4)",
                    }}
                  >
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: "#34d399",
                      }}
                    >
                      Free forever
                    </span>
                  </div>
                </div>

                <div style={{ padding: "22px 22px 26px" }}>
                  {/* Course highlights */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 11,
                      marginBottom: 22,
                    }}
                  >
                    {[
                      {
                        icon: BookOpen,
                        label: `${totalLessons} total lessons`,
                        color: "#818cf8",
                      },
                      {
                        icon: BarChart2,
                        label: `${totalModules} learning modules`,
                        color: "#60a5fa",
                      },
                      {
                        icon: Headphones,
                        label: "Listening → Speaking method",
                        color: "#60a5fa",
                      },
                      {
                        icon: Zap,
                        label: "Self-paced, start anytime",
                        color: "#34d399",
                      },
                      {
                        icon: Clock,
                        label: course?.duration_hours
                          ? `${course.duration_hours} hours of content`
                          : "Go at your own pace",
                        color: "#fbbf24",
                      },
                    ].map(({ icon: Icon, label, color }, i) => (
                      <div
                        key={i}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                        }}
                      >
                        <div
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: 8,
                            flexShrink: 0,
                            background: `${color}15`,
                            border: `1px solid ${color}25`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Icon style={{ width: 13, height: 13, color }} />
                        </div>
                        <span style={{ fontSize: 12, color: "var(--txt-2)" }}>
                          {label}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Divider */}
                  <div
                    style={{
                      height: 1,
                      background: "var(--gl-stroke)",
                      marginBottom: 18,
                    }}
                  />

                  {/* Error message */}
                  {startError && (
                    <p
                      style={{
                        fontSize: 12,
                        color: "#f87171",
                        textAlign: "center",
                        marginBottom: 12,
                        padding: "8px 12px",
                        borderRadius: 8,
                        background: "rgba(248,113,113,0.1)",
                        border: "1px solid rgba(248,113,113,0.2)",
                      }}
                    >
                      {startError}
                    </p>
                  )}

                  {/* CTA button — label adapts based on enrollment state */}
                  {isNowEnrolled ? (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={handleContinue}
                      style={{
                        width: "100%",
                        padding: "14px 0",
                        borderRadius: 14,
                        background: "linear-gradient(135deg,#4f46e5,#818cf8)",
                        border: "none",
                        cursor: "pointer",
                        color: "#fff",
                        fontSize: 15,
                        fontWeight: 800,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                        boxShadow: "0 10px 30px rgba(99,102,241,0.45)",
                        fontFamily: "'Outfit', sans-serif",
                      }}
                    >
                      <>
                        <Play
                          style={{ width: 16, height: 16, fill: "white" }}
                        />{" "}
                        Continue Learning
                      </>
                    </motion.button>
                  ) : (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={handleEnroll}
                      disabled={starting}
                      style={{
                        width: "100%",
                        padding: "14px 0",
                        borderRadius: 14,
                        background: "linear-gradient(135deg,#6366f1,#818cf8)",
                        border: "none",
                        cursor: starting ? "wait" : "pointer",
                        color: "#fff",
                        fontSize: 15,
                        fontWeight: 800,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                        boxShadow: "0 10px 30px rgba(99,102,241,0.45)",
                        opacity: starting ? 0.8 : 1,
                        fontFamily: "'Outfit', sans-serif",
                      }}
                    >
                      {starting ? (
                        <>
                          <span
                            style={{
                              width: 14,
                              height: 14,
                              borderRadius: "50%",
                              border: "2px solid rgba(255,255,255,0.3)",
                              borderTopColor: "#fff",
                              display: "inline-block",
                              animation: "spin 0.8s linear infinite",
                            }}
                          />
                          Enrolling…
                        </>
                      ) : (
                        <>
                          <Zap style={{ width: 16, height: 16 }} /> Enroll Me
                        </>
                      )}
                    </motion.button>
                  )}

                  <p
                    style={{
                      fontSize: 11,
                      color: "var(--txt-3)",
                      textAlign: "center",
                      marginTop: 12,
                      lineHeight: 1.5,
                    }}
                  >
                    {isNowEnrolled
                      ? "You're enrolled — continue where you left off"
                      : "Free to join — no deadline, go at your own pace"}
                  </p>

                  {/* What's included */}
                  <div
                    style={{
                      marginTop: 18,
                      padding: "12px 14px",
                      borderRadius: 12,
                      background: "rgba(99,102,241,0.08)",
                      border: "1px solid rgba(99,102,241,0.15)",
                    }}
                  >
                    <p
                      style={{
                        fontSize: 11,
                        color: "#818cf8",
                        fontWeight: 700,
                        marginBottom: 8,
                      }}
                    >
                      What's included
                    </p>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 6,
                      }}
                    >
                      {[
                        "Full listening card library",
                        "AI-powered speaking practice",
                        "Progress tracking",
                        "Certificate on completion",
                      ].map((item, i) => (
                        <div
                          key={i}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 7,
                          }}
                        >
                          <CheckCircle
                            style={{
                              width: 11,
                              height: 11,
                              color: "#34d399",
                              flexShrink: 0,
                            }}
                          />
                          <span style={{ fontSize: 11, color: "var(--txt-3)" }}>
                            {item}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}