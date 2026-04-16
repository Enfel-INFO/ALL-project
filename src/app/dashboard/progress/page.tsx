"use client";
// src/app/dashboard/progress/page.tsx
// Full Coursera-style progress tracking page
//
// BUG FIX: Uses visibility+skeleton pattern (same as course-create page).
// Static sections (header, stats row, section wrappers) are plain <div> — NO fadeUp.
// motion.div only on individual list items and animated elements (progress bars, activity cells).

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  BarChart2,
  BookOpen,
  CheckCircle,
  Clock,
  Headphones,
  Mic,
  TrendingUp,
  ArrowRight,
  Star,
  Trophy,
  Target,
  Play,
  ChevronRight,
  Zap,
} from "lucide-react";
import { useUser } from "@/context/UserContext";

function RingProgress({
  percent,
  size = 80,
  stroke = 6,
  color = "#6366f1",
  label,
}: {
  percent: number;
  size?: number;
  stroke?: number;
  color?: string;
  label?: string;
}) {
  const r = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const off = circ - (Math.min(100, Math.max(0, percent)) / 100) * circ;
  return (
    <div
      style={{ position: "relative", width: size, height: size, flexShrink: 0 }}
    >
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--gl-fill-md)"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: off }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          style={{ filter: `drop-shadow(0 0 5px ${color}88)` }}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span
          style={{
            fontSize: size > 60 ? 18 : 14,
            fontWeight: 900,
            color: "var(--txt)",
            lineHeight: 1,
          }}
        >
          {percent}%
        </span>
        {label && (
          <span style={{ fontSize: 9, color: "var(--txt-4)", marginTop: 2 }}>
            {label}
          </span>
        )}
      </div>
    </div>
  );
}

export default function ProgressPage() {
  const { user, loading: userLoading } = useUser();
  const router = useRouter();

  const isReady = !userLoading && !!user;

  const [summary, setSummary] = useState<any>(null);
  const [courses, setCourses] = useState<any[]>([]);
  const [activity, setActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const [summaryRes, coursesRes] = await Promise.all([
        fetch(`/api/progress/summary?student_id=${user.id}`),
        fetch(`/api/courses?status=published&student_id=${user.id}`),
      ]);
      const [summaryData, coursesData] = await Promise.all([
        summaryRes.json(),
        coursesRes.json(),
      ]);

      if (summaryData.success) {
        setSummary(summaryData.summary);
        setActivity(summaryData.recentActivity ?? []);

        if (coursesData.success) {
          const progMap: Record<string, any> = {};
          summaryData.courses.forEach((p: any) => {
            progMap[String(p.course_id)] = p;
          });
          const merged = (coursesData.courses ?? [])
            .filter((c: any) => c.is_enrolled)
            .map((c: any) => {
              const p = progMap[String(c.id)];
              return {
                ...c,
                percent: p?.percent ?? c.progress ?? 0,
                lessons_completed: p?.lessons_completed ?? 0,
                lessons_total: p?.lessons_total ?? 0,
                last_lesson_id: p?.last_lesson_id ?? c.last_lesson_id,
              };
            });
          setCourses(merged);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    load();
  }, [load]);

  const overallPercent =
    courses.length > 0
      ? Math.round(
          courses.reduce((s, c) => s + (c.percent ?? 0), 0) / courses.length,
        )
      : 0;

  const completedCourses = courses.filter((c) => (c.percent ?? 0) >= 100);
  const inProgress = courses.filter((c) => {
    const p = c.percent ?? 0;
    return p > 0 && p < 100;
  });

  const last30 = Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    const key = d.toISOString().split("T")[0];
    const found = activity.find((a: any) => a.day === key);
    return { date: key, cnt: Number(found?.cnt ?? 0) };
  });
  const maxActivity = Math.max(1, ...last30.map((d) => d.cnt));

  if (!isReady) {
    return (
      <div
        className="animate-pulse"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 24,
          paddingBottom: 60,
        }}
      >
        <div>
          <div
            style={{
              width: 60,
              height: 10,
              borderRadius: 4,
              background: "var(--gl-fill-md)",
              marginBottom: 8,
            }}
          />
          <div
            style={{
              width: 180,
              height: 28,
              borderRadius: 6,
              background: "var(--gl-fill-md)",
            }}
          />
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
            gap: 12,
          }}
        >
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              style={{
                height: 90,
                borderRadius: 18,
                background: "var(--gl-fill-md)",
              }}
            />
          ))}
        </div>
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}
        >
          <div
            style={{
              height: 200,
              borderRadius: 22,
              background: "var(--gl-fill-md)",
            }}
          />
          <div
            style={{
              height: 200,
              borderRadius: 22,
              background: "var(--gl-fill-md)",
            }}
          />
        </div>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              height: 80,
              borderRadius: 16,
              background: "var(--gl-fill-md)",
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 24,
        paddingBottom: 60,
      }}
    >
      {/* Header — plain div, NO fadeUp */}
      <div>
        <p
          style={{
            fontSize: 11,
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            color: "var(--txt-3)",
            marginBottom: 4,
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          Analytics
        </p>
        <h1
          style={{
            fontSize: 28,
            fontWeight: 900,
            color: "var(--txt)",
            fontFamily: "'Outfit', sans-serif",
            letterSpacing: "-0.03em",
            margin: 0,
          }}
        >
          Your Progress
        </h1>
      </div>

      {/* Top stats row — plain div wrapper */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
          gap: 12,
        }}
      >
        {[
          {
            icon: BookOpen,
            label: "Enrolled",
            value: loading ? "—" : courses.length,
            color: "#818cf8",
            grad: "var(--grad-primary)",
          },
          {
            icon: TrendingUp,
            label: "In Progress",
            value: loading ? "—" : inProgress.length,
            color: "#60a5fa",
            grad: "var(--grad-secondary)",
          },
          {
            icon: Trophy,
            label: "Completed",
            value: loading ? "—" : completedCourses.length,
            color: "#34d399",
            grad: "var(--grad-violet)",
          },
          {
            icon: Target,
            label: "Lessons Done",
            value: loading ? "—" : (summary?.totalLessonsDone ?? 0),
            color: "#fbbf24",
            grad: "var(--grad-accent)",
          },
          {
            icon: Headphones,
            label: "Avg Listening",
            value: loading
              ? "—"
              : summary?.avgListeningScore
                ? `${summary.avgListeningScore}%`
                : "—",
            color: "#60a5fa",
            grad: "var(--grad-secondary)",
          },
          {
            icon: Mic,
            label: "Avg Speaking",
            value: loading
              ? "—"
              : summary?.avgSpeakingScore
                ? `${summary.avgSpeakingScore}%`
                : "—",
            color: "#34d399",
            grad: "var(--grad-violet)",
          },
        ].map(({ icon: Icon, label, value, color, grad }, i) => (
          <motion.div
            key={i}
            whileHover={{ y: -4, scale: 1.02 }}
            className="glass-x"
            style={{ padding: "16px 14px", borderRadius: 18 }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                background: grad,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 8,
                boxShadow: `0 4px 14px ${color}44`,
              }}
            >
              <Icon style={{ width: 16, height: 16, color: "#fff" }} />
            </div>
            <p
              style={{
                fontSize: 22,
                fontWeight: 900,
                color: "var(--txt)",
                margin: "0 0 2px",
                fontFamily: "'Outfit', sans-serif",
                lineHeight: 1,
              }}
            >
              {value}
            </p>
            <p style={{ fontSize: 10, color: "var(--txt-3)", margin: 0 }}>
              {label}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Middle: ring + activity */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* Overall ring — plain div wrapper */}
        <div className="glass-x" style={{ borderRadius: 22, padding: "24px" }}>
          <p
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: "var(--txt-3)",
              margin: "0 0 18px",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
            }}
          >
            Overall Completion
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <RingProgress
              percent={overallPercent}
              size={90}
              stroke={7}
              color="#6366f1"
              label="avg"
            />
            <div style={{ flex: 1 }}>
              {[
                {
                  label: "Completed",
                  value: completedCourses.length,
                  total: courses.length,
                  color: "#34d399",
                },
                {
                  label: "In Progress",
                  value: inProgress.length,
                  total: courses.length,
                  color: "#818cf8",
                },
                {
                  label: "Not Started",
                  value: courses.filter((c) => (c.percent ?? 0) === 0).length,
                  total: courses.length,
                  color: "var(--txt-4)",
                },
              ].map(({ label, value, total, color }) => (
                <div key={label} style={{ marginBottom: 10 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: 3,
                    }}
                  >
                    <span style={{ fontSize: 11, color: "var(--txt-3)" }}>
                      {label}
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 700, color }}>
                      {value}/{total}
                    </span>
                  </div>
                  <div
                    style={{
                      height: 4,
                      borderRadius: 99,
                      background: "var(--gl-fill-md)",
                      overflow: "hidden",
                    }}
                  >
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: total > 0 ? `${(value / total) * 100}%` : 0,
                      }}
                      transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                      style={{
                        height: "100%",
                        borderRadius: 99,
                        background: color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Activity heatmap — plain div wrapper */}
        <div className="glass-x" style={{ borderRadius: 22, padding: "24px" }}>
          <p
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: "var(--txt-3)",
              margin: "0 0 18px",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
            }}
          >
            30-Day Activity
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(10, 1fr)",
              gap: 4,
            }}
          >
            {last30.map((d, i) => {
              const intensity =
                d.cnt > 0 ? Math.max(0.25, d.cnt / maxActivity) : 0;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.015 }}
                  title={`${d.date}: ${d.cnt} lessons`}
                  style={{
                    width: "100%",
                    paddingTop: "100%",
                    borderRadius: 4,
                    background:
                      d.cnt > 0
                        ? `rgba(99, 102, 241, ${intensity})`
                        : "var(--gl-fill-md)",
                    boxShadow:
                      d.cnt > 0
                        ? `0 0 6px rgba(99,102,241,${intensity * 0.5})`
                        : "none",
                    cursor: "default",
                  }}
                />
              );
            })}
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 8,
            }}
          >
            <span style={{ fontSize: 10, color: "var(--txt-4)" }}>
              30 days ago
            </span>
            <span style={{ fontSize: 10, color: "var(--txt-4)" }}>Today</span>
          </div>
        </div>
      </div>

      {/* Per-course progress — plain div wrapper */}
      <div>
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
              fontSize: 17,
              fontWeight: 800,
              color: "var(--txt)",
              fontFamily: "'Outfit', sans-serif",
              margin: 0,
            }}
          >
            Course Breakdown
          </h2>
          <button
            onClick={() => router.push("/dashboard/courses")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
              fontSize: 12,
              fontWeight: 600,
              color: "#818cf8",
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: 0,
            }}
          >
            Browse more <ArrowRight style={{ width: 12, height: 12 }} />
          </button>
        </div>

        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  height: 80,
                  borderRadius: 16,
                  background: "var(--gl-fill)",
                  border: "1px solid var(--gl-stroke)",
                  animation: "pulse 1.5s ease-in-out infinite",
                }}
              />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div
            className="glass-x"
            style={{ borderRadius: 20, padding: "40px", textAlign: "center" }}
          >
            <BookOpen
              style={{
                width: 32,
                height: 32,
                color: "var(--txt-4)",
                margin: "0 auto 12px",
              }}
            />
            <p
              style={{
                color: "var(--txt-3)",
                fontSize: 14,
                margin: "0 0 16px",
              }}
            >
              No enrolled courses yet.
            </p>
            <button
              onClick={() => router.push("/dashboard/courses")}
              className="btn-primary"
              style={{ padding: "9px 24px", fontSize: 13 }}
            >
              Browse Courses
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {courses.map((course, i) => {
              const pct = Math.min(100, Math.max(0, course.percent ?? 0));
              const isComplete = pct >= 100;
              return (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  whileHover={{
                    y: -2,
                    boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
                  }}
                  onClick={() => {
                    if (course.last_lesson_id)
                      router.push(
                        `/dashboard/course/${course.id}/lesson/${course.last_lesson_id}`,
                      );
                    else router.push(`/dashboard/course/${course.id}/info`);
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    padding: "16px 18px",
                    borderRadius: 18,
                    cursor: "pointer",
                    background: "var(--gl-fill)",
                    border: "1px solid var(--gl-stroke)",
                    backdropFilter: "blur(20px)",
                    transition: "box-shadow 0.2s",
                  }}
                >
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 13,
                      overflow: "hidden",
                      flexShrink: 0,
                    }}
                  >
                    {course.thumbnail_url ? (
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
                          background: course.color_hex || "#312e81",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Headphones
                          style={{
                            width: 20,
                            height: 20,
                            color: "rgba(255,255,255,0.4)",
                          }}
                        />
                      </div>
                    )}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        marginBottom: 4,
                      }}
                    >
                      <p
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          color: "var(--txt)",
                          margin: 0,
                          fontFamily: "'Outfit', sans-serif",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {course.title}
                      </p>
                      {isComplete && (
                        <span
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 3,
                            fontSize: 10,
                            fontWeight: 700,
                            color: "#34d399",
                            padding: "2px 8px",
                            borderRadius: 99,
                            background: "rgba(52,211,153,0.12)",
                            border: "1px solid rgba(52,211,153,0.25)",
                            flexShrink: 0,
                          }}
                        >
                          <CheckCircle style={{ width: 9, height: 9 }} /> Done
                        </span>
                      )}
                    </div>

                    <div
                      style={{ display: "flex", alignItems: "center", gap: 10 }}
                    >
                      <div
                        style={{
                          flex: 1,
                          height: 5,
                          borderRadius: 99,
                          background: "var(--gl-fill-md)",
                          overflow: "hidden",
                        }}
                      >
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{
                            duration: 1,
                            delay: i * 0.05,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          style={{
                            height: "100%",
                            borderRadius: 99,
                            background: isComplete
                              ? "linear-gradient(90deg,#059669,#34d399)"
                              : "linear-gradient(90deg,#4f46e5,#818cf8)",
                            boxShadow:
                              pct > 0
                                ? isComplete
                                  ? "0 0 6px rgba(52,211,153,0.5)"
                                  : "0 0 6px rgba(99,102,241,0.4)"
                                : "none",
                          }}
                        />
                      </div>
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 800,
                          color: isComplete ? "#34d399" : "#818cf8",
                          flexShrink: 0,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {pct}%
                      </span>
                    </div>

                    <div style={{ display: "flex", gap: 12, marginTop: 5 }}>
                      <span style={{ fontSize: 10, color: "var(--txt-3)" }}>
                        {course.lessons_completed ?? 0}/
                        {course.lessons_total ?? 0} lessons
                      </span>
                      <span
                        style={{
                          fontSize: 10,
                          color:
                            course.level === "Beginner"
                              ? "#34d399"
                              : course.level === "Intermediate"
                                ? "#60a5fa"
                                : "#f472b6",
                        }}
                      >
                        {course.level}
                      </span>
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (course.last_lesson_id)
                        router.push(
                          `/dashboard/course/${course.id}/lesson/${course.last_lesson_id}`,
                        );
                      else router.push(`/dashboard/course/${course.id}/info`);
                    }}
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: "50%",
                      flexShrink: 0,
                      background: isComplete
                        ? "linear-gradient(135deg,#059669,#34d399)"
                        : "linear-gradient(135deg,#4f46e5,#818cf8)",
                      border: "none",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: isComplete
                        ? "0 4px 14px rgba(52,211,153,0.35)"
                        : "0 4px 14px rgba(99,102,241,0.4)",
                    }}
                  >
                    {isComplete ? (
                      <CheckCircle
                        style={{ width: 14, height: 14, color: "#fff" }}
                      />
                    ) : (
                      <Play
                        style={{
                          width: 13,
                          height: 13,
                          color: "#fff",
                          marginLeft: 2,
                          fill: "white",
                        }}
                      />
                    )}
                  </motion.button>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
      `}</style>
    </div>
  );
}
