"use client";
// src/app/dashboard/courses/page.tsx
// FIXES:
// 1. "Start Learning" navigates to info page (no enrollment)
// 2. Progress bar shows real data from DB
// 3. "Continue" routes directly to lesson page (never info page)
import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Search, BookOpen, Clock, Users, Star,
  Play, CheckCircle, Headphones, Zap, X,
  BarChart2, Mic, Filter, TrendingUp,
} from "lucide-react";
import { useUser } from "@/context/UserContext";

const LEVEL_COLORS: Record<string, { bg: string; border: string; color: string }> = {
  Beginner:     { bg: "rgba(52,211,153,0.10)",  border: "rgba(52,211,153,0.30)",  color: "#34d399" },
  Intermediate: { bg: "rgba(96,165,250,0.10)",  border: "rgba(96,165,250,0.30)",  color: "#60a5fa" },
  Advanced:     { bg: "rgba(244,114,182,0.10)", border: "rgba(244,114,182,0.30)", color: "#f472b6" },
};

// ── Animated Progress Bar ──────────────────────────────────────────────────────
function ProgressBar({ percent, listeningPct, total, completed }: {
  percent: number; listeningPct?: number; total?: number; completed?: number;
}) {
  const pct        = Math.min(100, Math.max(0, percent));
  const listenPct  = Math.min(100, Math.max(0, listeningPct ?? 0));
  const isComplete = pct >= 100;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
        <span style={{ fontSize: 10, color: isComplete ? "#34d399" : pct > 0 ? "var(--txt-3)" : "var(--txt-4)" }}>
          {isComplete ? "✓ Complete" : pct > 0 ? "In progress" : "Not started"}
          {total != null && ` · ${completed ?? 0}/${total}`}
        </span>
        <span style={{
          fontSize: 12, fontWeight: 800,
          color: isComplete ? "#34d399" : pct > 0 ? "#818cf8" : "var(--txt-4)",
          fontVariantNumeric: "tabular-nums",
        }}>
          {pct}%
        </span>
      </div>

      {/* Track */}
      <div style={{
        height: 6, borderRadius: 99,
        background: "var(--gl-fill-md)",
        border: "1px solid var(--gl-stroke)",
        overflow: "hidden", position: "relative",
      }}>
        {/* Listening layer (behind) */}
        {!isComplete && listenPct > 0 && (
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${listenPct}%` }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            style={{
              position: "absolute", inset: 0,
              background: "rgba(96,165,250,0.28)",
              borderRadius: 99,
            }}
          />
        )}
        {/* Progress fill */}
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1.1, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: "absolute", inset: 0,
            borderRadius: 99,
            background: isComplete
              ? "linear-gradient(90deg,#059669,#34d399,#6ee7b7)"
              : "linear-gradient(90deg,#4f46e5,#6366f1,#818cf8)",
            boxShadow: pct > 0
              ? isComplete
                ? "0 0 10px rgba(52,211,153,0.6)"
                : "0 0 8px rgba(99,102,241,0.5)"
              : "none",
          }}
        />
      </div>

      {pct > 0 && !isComplete && (
        <div style={{ display: "flex", gap: 8, marginTop: 5 }}>
          <span style={{ fontSize: 10, color: "#60a5fa", display: "flex", alignItems: "center", gap: 2 }}>
            <Headphones style={{ width: 9, height: 9 }} /> Listening done
          </span>
          <span style={{ fontSize: 10, color: "var(--txt-4)" }}>·</span>
          <span style={{ fontSize: 10, color: "var(--txt-4)" }}>Complete both for 100%</span>
        </div>
      )}
    </div>
  );
}

// ── Course Card ───────────────────────────────────────────────────────────────
function CourseCard({ course, onEnroll, enrollingId, user }: {
  course: any; onEnroll: (id: string) => void; enrollingId: string | null; user: any;
}) {
  const router = useRouter();
  const lv = LEVEL_COLORS[course.level] ?? LEVEL_COLORS.Beginner;
  const isEnrolled  = !!course.is_enrolled;
  const percent     = Math.min(100, Math.max(0, course.progress ?? 0));
  const isEnrolling = enrollingId === String(course.id);
  const isComplete  = percent >= 100;

  // listening as % of total lessons
  const listenPct = course.lessons_total > 0
    ? Math.round(((course.listening_completed ?? 0) / course.lessons_total) * 100)
    : 0;

  // Not enrolled → go to info page to enroll
  const handleStartLearning = () => {
    router.push(`/dashboard/course/${course.id}/info`);
  };

  // Enrolled → continue where they left off (always go to lesson, never info page)
 const handleContinue = () => {
  const lastId  = course.last_lesson_id  ? String(course.last_lesson_id)  : null;
  const firstId = course.first_lesson_id ? String(course.first_lesson_id) : null;
  const targetId = lastId ?? firstId;

  if (targetId) {
    router.push(`/dashboard/course/${course.id}/lesson/${targetId}`);
  } else {
    router.push(`/dashboard/course/${course.id}`);
  }
};
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6, boxShadow: "0 24px 60px rgba(0,0,0,0.25)" }}
      transition={{ duration: 0.22 }}
      style={{
        borderRadius: 20, overflow: "hidden",
        background: "var(--gl-fill)",
        border: "1px solid var(--gl-stroke)",
        backdropFilter: "blur(24px) saturate(150%)",
        display: "flex", flexDirection: "column",
        height: 320,
        transition: "box-shadow 0.22s",
      }}
    >
      {/* Thumbnail */}
      <div
        style={{ height: 120, position: "relative", overflow: "hidden", flexShrink: 0, cursor: "pointer" }}
        onClick={() => router.push(`/dashboard/course/${course.id}`)}
      >
        {course.thumbnail_url ? (
          <img
            src={course.thumbnail_url} alt={course.title}
            style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.4s" }}
            onMouseOver={e => (e.currentTarget.style.transform = "scale(1.06)")}
            onMouseOut={e => (e.currentTarget.style.transform = "scale(1)")}
          />
        ) : (
          <div style={{
            width: "100%", height: "100%",
            background: course.color_hex
              ? `linear-gradient(135deg,${course.color_hex}ee,${course.color_hex}55)`
              : "linear-gradient(135deg,#1e1b4b,#312e81)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Headphones style={{ width: 44, height: 44, color: "rgba(255,255,255,0.22)" }} />
          </div>
        )}

        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom,transparent 35%,rgba(0,0,0,0.6))" }} />

        {/* Level badge */}
        <div style={{
          position: "absolute", top: 11, left: 11,
          display: "inline-flex", alignItems: "center", gap: 4,
          padding: "3px 9px", borderRadius: 99,
          background: lv.bg, border: `1px solid ${lv.border}`,
          backdropFilter: "blur(8px)",
        }}>
          <span style={{ width: 5, height: 5, borderRadius: "50%", background: lv.color, display: "inline-block" }} />
          <span style={{ fontSize: 10, fontWeight: 700, color: lv.color }}>{course.level}</span>
        </div>

        {/* Progress badge (only when enrolled) */}
        {isEnrolled && (
          <div style={{
            position: "absolute", top: 11, right: 11,
            display: "inline-flex", alignItems: "center", gap: 3,
            padding: "3px 9px", borderRadius: 99,
            background: isComplete ? "rgba(52,211,153,0.2)" : "rgba(99,102,241,0.22)",
            border: `1px solid ${isComplete ? "rgba(52,211,153,0.45)" : "rgba(99,102,241,0.45)"}`,
            backdropFilter: "blur(8px)",
          }}>
            {isComplete
              ? <CheckCircle style={{ width: 9, height: 9, color: "#34d399" }} />
              : <BarChart2   style={{ width: 9, height: 9, color: "#818cf8" }} />}
            <span style={{ fontSize: 10, fontWeight: 700, color: isComplete ? "#34d399" : "#818cf8" }}>
              {isComplete ? "Done" : `${percent}%`}
            </span>
          </div>
        )}

        {/* Progress stripe at bottom of thumbnail */}
        {isEnrolled && percent > 0 && (
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 3, background: "rgba(0,0,0,0.4)" }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${percent}%` }}
              transition={{ duration: 1.2, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              style={{
                height: "100%",
                background: isComplete
                  ? "linear-gradient(90deg,#059669,#34d399)"
                  : "linear-gradient(90deg,#4f46e5,#818cf8)",
                boxShadow: "0 0 8px rgba(99,102,241,0.7)",
              }}
            />
          </div>
        )}
      </div>

      {/* Body */}
      <div style={{ padding: "12px 14px 14px", display: "flex", flexDirection: "column", flex: 1 }}>

        <h3
          onClick={() => router.push(`/dashboard/course/${course.id}`)}
          style={{
            fontSize: 13, fontWeight: 800, color: "var(--txt)",
            fontFamily: "'Outfit', sans-serif", letterSpacing: "-0.01em",
            lineHeight: 1.3, marginBottom: 3, cursor: "pointer",
            display: "-webkit-box", WebkitLineClamp: 1, WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {course.title}
        </h3>

        <p style={{
          fontSize: 12, color: "var(--txt-3)", lineHeight: 1.5, marginBottom: 8,
          display: "-webkit-box", WebkitLineClamp: 1, WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}>
          {course.description || "Master technical English for software development."}
        </p>

        {/* Stats */}
        <div style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "center" }}>
          {course.duration_hours && (
            <span style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 11, color: "var(--txt-3)" }}>
              <Clock style={{ width: 10, height: 10 }} />{course.duration_hours}h
            </span>
          )}
          {(course.enrollment_count ?? 0) > 0 && (
            <span style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 11, color: "var(--txt-3)" }}>
              <Users style={{ width: 10, height: 10 }} />{(course.enrollment_count ?? 0).toLocaleString()}
            </span>
          )}
          {(course.rating ?? 0) > 0 && (
            <span style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 11, color: "#fbbf24" }}>
              <Star style={{ width: 10, height: 10, fill: "#fbbf24" }} />{(course.rating ?? 0).toFixed(1)}
            </span>
          )}
          <div style={{ marginLeft: "auto", display: "flex", gap: 5 }}>
            <span style={{ fontSize: 9, color: "#60a5fa", padding: "2px 6px", borderRadius: 20, background: "rgba(96,165,250,0.1)" }}>
              🎧 Listen
            </span>
            <span style={{ fontSize: 9, color: "#34d399", padding: "2px 6px", borderRadius: 20, background: "rgba(52,211,153,0.1)" }}>
              🎤 Speak
            </span>
          </div>
        </div>

        {/* Progress bar (only when enrolled) */}
        <div style={{ marginBottom: 8, minHeight: 36 }}>
          {isEnrolled ? (
            <ProgressBar
              percent={percent}
              listeningPct={listenPct}
              total={course.lessons_total}
              completed={course.lessons_completed ?? 0}
            />
          ) : (
            <div style={{ height: 36 }} />
          )}
        </div>

        {/* CTA */}
        <div style={{ marginTop: "auto" }}>
          {isEnrolled ? (
            // Enrolled → "Continue" or "Review"
            <motion.button
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              onClick={handleContinue}
              style={{
                width: "100%", padding: "9px 0", borderRadius: 10, border: "none",
                background: isComplete
                  ? "linear-gradient(135deg,#059669,#34d399)"
                  : "linear-gradient(135deg,#4f46e5,#818cf8)",
                color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                boxShadow: isComplete
                  ? "0 4px 18px rgba(52,211,153,0.35)"
                  : "0 4px 18px rgba(99,102,241,0.4)",
              }}>
              {isComplete ? (
                <><CheckCircle style={{ width: 13, height: 13 }} /> Review Course</>
              ) : (
                <><Play style={{ width: 13, height: 13, fill: "white" }} /> Continue</>
              )}
            </motion.button>
          ) : (
            // Not enrolled → "Start Learning" → goes to info page (no enrollment here)
            <motion.button
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              onClick={handleStartLearning}
              style={{
                width: "100%", padding: "9px 0", borderRadius: 10,
                background: "var(--gl-fill-md)",
                color: "var(--txt)", fontSize: 12, fontWeight: 700,
                cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
                border: "1px solid var(--gl-stroke)",
                transition: "all 0.18s",
              }}>
              <><Play style={{ width: 13, height: 13, fill: "var(--txt-3)" }} /> Start Learning</>
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function SkeletonCard() {
  return (
    <div style={{
      borderRadius: 20, overflow: "hidden",
      background: "var(--gl-fill)", border: "1px solid var(--gl-stroke)",
      height: 320, animation: "pulse 1.5s ease-in-out infinite",
    }}>
      <div style={{ height: 120, background: "var(--gl-fill-md)" }} />
      <div style={{ padding: "15px 17px", display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ height: 14, borderRadius: 7, background: "var(--gl-fill-md)", width: "80%" }} />
        <div style={{ height: 12, borderRadius: 6, background: "var(--gl-fill-md)", width: "55%" }} />
        <div style={{ height: 6, borderRadius: 99, background: "var(--gl-fill-md)", marginTop: 8 }} />
        <div style={{ height: 42, borderRadius: 12, background: "var(--gl-fill-md)", marginTop: "auto" }} />
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function CoursesPage() {
  const { user } = useUser();
  const router = useRouter();
  const [courses,     setCourses]     = useState<any[]>([]);
  const [loading,     setLoading]     = useState(true);
  const [search,      setSearch]      = useState("");
  const [levelFilter, setLevelFilter] = useState("All");
  const [enrollingId, setEnrollingId] = useState<string | null>(null);
  const [tab,         setTab]         = useState<"all" | "enrolled">("all");

  const loadCourses = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const [coursesRes, progressRes] = await Promise.all([
        fetch(`/api/courses?status=published&student_id=${user.id}`),
        fetch(`/api/progress/summary?student_id=${user.id}`),
      ]);
      const [coursesData, progressData] = await Promise.all([
        coursesRes.json(), progressRes.json(),
      ]);

      if (!coursesData.success) return;

      const progressMap: Record<string, any> = {};
      if (progressData.success) {
        progressData.courses.forEach((p: any) => { progressMap[String(p.course_id)] = p; });
      }

      const merged = (coursesData.courses ?? []).map((c: any) => {
        const prog = progressMap[String(c.id)];
        return {
          ...c,
          progress:            prog?.percent           ?? c.progress           ?? 0,
          lessons_completed:   prog?.lessons_completed ?? 0,
          lessons_total:       prog?.lessons_total     ?? 0,
          last_lesson_id:      prog?.last_lesson_id    ?? c.last_lesson_id     ?? null,
          first_lesson_id:     c.first_lesson_id      ?? null,
          listening_completed: prog?.listening_completed ?? 0,
        };
      });

      setCourses(merged);
    } finally { setLoading(false); }
  }, [user?.id]);

  useEffect(() => { loadCourses(); }, [loadCourses]);

  // Enroll handler (used internally if needed)
  const handleEnroll = async (courseId: string) => {
    if (!user?.id) return;
    setEnrollingId(courseId);
    try {
      const res  = await fetch(`/api/courses/${courseId}/enroll`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ student_id: user.id }),
      });
      const data = await res.json();
      if (data.success) {
        setCourses(prev => prev.map(c =>
          String(c.id) === courseId
            ? { ...c, is_enrolled: true, progress: 0, lessons_completed: 0, lessons_total: 0, last_lesson_id: null }
            : c
        ));
        router.push(`/dashboard/course/${courseId}/info`);
      }
    } finally { setEnrollingId(null); }
  };

  const filtered = courses.filter(c => {
    const q = search.toLowerCase();
    const matchSearch = !search || c.title?.toLowerCase().includes(q) || c.description?.toLowerCase().includes(q);
    const matchLevel  = levelFilter === "All" || c.level === levelFilter;
    const matchTab    = tab === "all" || c.is_enrolled;
    return matchSearch && matchLevel && matchTab;
  });

  const enrolledCount   = courses.filter(c => c.is_enrolled).length;
  const completedCount  = courses.filter(c => (c.progress ?? 0) >= 100).length;
  const inProgressCount = courses.filter(c => {
    const p = c.progress ?? 0; return c.is_enrolled && p > 0 && p < 100;
  }).length;

  return (
    <div style={{ minHeight: "100vh", paddingBottom: 80 }}>

      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <p style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--txt-3)", marginBottom: 4, fontFamily: "'JetBrains Mono', monospace" }}>
          Curriculum
        </p>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
          <h1 style={{ fontSize: 28, fontWeight: 900, color: "var(--txt)", fontFamily: "'Outfit', sans-serif", letterSpacing: "-0.03em", margin: 0 }}>
            Courses
          </h1>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {[
              { label: `${enrolledCount} Enrolled`,     color: "#818cf8", bg: "rgba(99,102,241,0.12)",  border: "rgba(99,102,241,0.25)"  },
              { label: `${inProgressCount} Active`,     color: "#60a5fa", bg: "rgba(96,165,250,0.10)",  border: "rgba(96,165,250,0.22)"  },
              { label: `${completedCount} Completed`,   color: "#34d399", bg: "rgba(52,211,153,0.10)",  border: "rgba(52,211,153,0.22)"  },
            ].map((chip, i) => (
              <div key={i} style={{
                padding: "5px 12px", borderRadius: 99, fontSize: 11, fontWeight: 700,
                background: chip.bg, border: `1px solid ${chip.border}`, color: chip.color,
              }}>
                {chip.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
        {/* Tabs */}
        <div style={{ display: "flex", gap: 3, padding: 4, borderRadius: 12, background: "var(--gl-fill)", border: "1px solid var(--gl-stroke)" }}>
          {(["all", "enrolled"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{
                padding: "6px 14px", borderRadius: 9, border: "none", cursor: "pointer",
                background: tab === t ? "rgba(99,102,241,0.18)" : "transparent",
                color: tab === t ? "#818cf8" : "var(--txt-3)",
                fontSize: 12, fontWeight: 700, transition: "all 0.15s",
                outline: tab === t ? "1px solid rgba(99,102,241,0.3)" : "none",
              }}>
              {t === "enrolled" ? `My Courses (${enrolledCount})` : "All Courses"}
            </button>
          ))}
        </div>

        {/* Search */}
        <div style={{
          flex: 1, minWidth: 180, display: "flex", alignItems: "center", gap: 8,
          background: "var(--gl-fill)", border: "1px solid var(--gl-stroke)",
          borderRadius: 11, padding: "0 12px", backdropFilter: "blur(16px)",
        }}>
          <Search style={{ width: 13, height: 13, color: "var(--txt-3)", flexShrink: 0 }} />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search courses…"
            style={{ flex: 1, background: "transparent", border: "none", outline: "none", fontSize: 12, color: "var(--txt)", padding: "9px 0" }}
          />
          {search && (
            <button onClick={() => setSearch("")} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, lineHeight: 0 }}>
              <X style={{ width: 12, height: 12, color: "var(--txt-3)" }} />
            </button>
          )}
        </div>

        {/* Level filters */}
        <div style={{ display: "flex", gap: 5 }}>
          {["All", "Beginner", "Intermediate", "Advanced"].map(lv => {
            const clr = lv !== "All" ? LEVEL_COLORS[lv] : null;
            const active = levelFilter === lv;
            return (
              <button key={lv} onClick={() => setLevelFilter(lv)}
                style={{
                  padding: "7px 12px", borderRadius: 10,
                  border: `1px solid ${active ? (clr?.border ?? "rgba(99,102,241,0.3)") : "var(--gl-stroke)"}`,
                  cursor: "pointer",
                  background: active ? (clr?.bg ?? "rgba(99,102,241,0.12)") : "var(--gl-fill-md)",
                  color: active ? (clr?.color ?? "#818cf8") : "var(--txt-3)",
                  fontSize: 11, fontWeight: 600, transition: "all 0.15s",
                }}>
                {lv}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: 16 }}>
          {[0,1,2,3,4,5].map(i => <SkeletonCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: "center", paddingTop: 80 }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>{tab === "enrolled" ? "📚" : "🔍"}</div>
          <p style={{ fontSize: 16, fontWeight: 700, color: "var(--txt-2)", marginBottom: 8 }}>
            {tab === "enrolled" ? "No enrolled courses yet" : "No courses match"}
          </p>
          <p style={{ fontSize: 13, color: "var(--txt-3)", marginBottom: 20 }}>
            {tab === "enrolled" ? "Browse all courses and enroll to start learning." : "Try a different search or filter."}
          </p>
          {tab === "enrolled" && (
            <button onClick={() => setTab("all")} className="btn-primary" style={{ padding: "10px 28px" }}>Browse All Courses</button>
          )}
        </motion.div>
      ) : (
        <motion.div layout style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: 16 }}>
          <AnimatePresence mode="popLayout">
            {filtered.map((course, i) => (
              <motion.div key={course.id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ delay: i * 0.04 }}>
<CourseCard course={course} onEnroll={handleEnroll} enrollingId={enrollingId} user={user} />              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
        @keyframes spin { to{transform:rotate(360deg)} }
      `}</style>
    </div>
  );
}