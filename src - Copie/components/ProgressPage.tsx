"use client";
// src/components/ProgressPage.tsx
// Production-grade Coursera-style progress page
// Real data from DB, animated rings, heatmap, per-course breakdown

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  BarChart2, BookOpen, CheckCircle, Headphones,
  Mic, TrendingUp, ArrowRight, Trophy, Target,
  Play, ChevronRight, Zap, Calendar, Flame,
} from "lucide-react";
import { useUser } from "@/context/UserContext";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] as any },
});

// ── Ring Progress ────────────────────────────────────────────────────────────
function RingProgress({ percent, size = 80, stroke = 6, color = "#6366f1", label, sublabel }: {
  percent: number; size?: number; stroke?: number;
  color?: string; label?: string; sublabel?: string;
}) {
  const r    = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const off  = circ - (Math.min(100, Math.max(0, percent)) / 100) * circ;

  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        {/* Track */}
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--gl-fill-md)" strokeWidth={stroke} />
        {/* Fill */}
        <motion.circle
          cx={size/2} cy={size/2} r={r}
          fill="none" stroke={color} strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: off }}
          transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
          style={{ filter: `drop-shadow(0 0 6px ${color}99)` }}
        />
      </svg>
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", gap: 1,
      }}>
        <span style={{ fontSize: size > 60 ? 18 : 13, fontWeight: 900, color: "var(--txt)", lineHeight: 1 }}>
          {percent}%
        </span>
        {label && <span style={{ fontSize: 9, color: "var(--txt-4)", marginTop: 1 }}>{label}</span>}
      </div>
    </div>
  );
}

// ── Mini Bar ─────────────────────────────────────────────────────────────────
function MiniBar({ value, total, color, delay = 0 }: {
  value: number; total: number; color: string; delay?: number;
}) {
  const pct = total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0;
  return (
    <div style={{ height: 4, borderRadius: 99, background: "var(--gl-fill-md)", overflow: "hidden" }}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 1, delay, ease: [0.22, 1, 0.36, 1] }}
        style={{ height: "100%", borderRadius: 99, background: color }}
      />
    </div>
  );
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, color, grad, sub }: {
  icon: any; label: string; value: string | number;
  color: string; grad: string; sub?: string;
}) {
  return (
    <motion.div whileHover={{ y: -4, scale: 1.02 }}
      className="glass-x" style={{ padding: "16px 14px", borderRadius: 18 }}>
      <div style={{
        width: 34, height: 34, borderRadius: 10, background: grad,
        display: "flex", alignItems: "center", justifyContent: "center",
        marginBottom: 8, boxShadow: `0 4px 14px ${color}44`,
      }}>
        <Icon style={{ width: 16, height: 16, color: "#fff" }} />
      </div>
      <p style={{ fontSize: 22, fontWeight: 900, color: "var(--txt)", margin: "0 0 2px", fontFamily: "'Outfit', sans-serif", lineHeight: 1 }}>
        {value}
      </p>
      <p style={{ fontSize: 10, color: "var(--txt-3)", margin: 0 }}>{label}</p>
      {sub && <p style={{ fontSize: 9, color: "var(--txt-4)", margin: "2px 0 0" }}>{sub}</p>}
    </motion.div>
  );
}

// ── Course Row ────────────────────────────────────────────────────────────────
function CourseProgressRow({ course, index, onClick }: {
  course: any; index: number; onClick: () => void;
}) {
  const pct        = Math.min(100, Math.max(0, course.percent ?? 0));
  const isComplete = pct >= 100;
  const listenPct  = course.lessons_total > 0
    ? Math.round(((course.lessons_completed ?? 0) / course.lessons_total) * 100)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      whileHover={{ y: -2, boxShadow: "0 8px 32px rgba(0,0,0,0.14)" }}
      onClick={onClick}
      style={{
        display: "flex", alignItems: "center", gap: 14,
        padding: "15px 17px", borderRadius: 18, cursor: "pointer",
        background: "var(--gl-fill)", border: "1px solid var(--gl-stroke)",
        backdropFilter: "blur(20px)", transition: "box-shadow 0.2s",
      }}>

      {/* Thumbnail */}
      <div style={{ width: 50, height: 50, borderRadius: 12, overflow: "hidden", flexShrink: 0 }}>
        {course.thumbnail_url ? (
          <img src={course.thumbnail_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div style={{ width: "100%", height: "100%", background: course.color_hex || "#312e81", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Headphones style={{ width: 18, height: 18, color: "rgba(255,255,255,0.4)" }} />
          </div>
        )}
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 5 }}>
          <p style={{
            fontSize: 13, fontWeight: 700, color: "var(--txt)", margin: 0,
            fontFamily: "'Outfit', sans-serif",
            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
          }}>
            {course.title}
          </p>
          {isComplete && (
            <span style={{
              fontSize: 9, fontWeight: 700, color: "#34d399",
              padding: "1px 7px", borderRadius: 99,
              background: "rgba(52,211,153,0.12)", border: "1px solid rgba(52,211,153,0.25)",
              flexShrink: 0,
            }}>
              ✓ DONE
            </span>
          )}
        </div>

        {/* Layered progress bar */}
        <div style={{ position: "relative", height: 5, borderRadius: 99, background: "var(--gl-fill-md)", overflow: "hidden", marginBottom: 5 }}>
          {/* Listening bg layer */}
          {!isComplete && listenPct > 0 && (
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${listenPct}%` }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              style={{ position: "absolute", inset: 0, background: "rgba(96,165,250,0.3)", borderRadius: 99 }}
            />
          )}
          {/* Main progress */}
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 1.1, delay: index * 0.04, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: "absolute", inset: 0, borderRadius: 99,
              background: isComplete
                ? "linear-gradient(90deg,#059669,#34d399)"
                : "linear-gradient(90deg,#4f46e5,#818cf8)",
              boxShadow: pct > 0 ? (isComplete ? "0 0 8px rgba(52,211,153,0.6)" : "0 0 6px rgba(99,102,241,0.5)") : "none",
            }}
          />
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <span style={{ fontSize: 10, color: "var(--txt-3)" }}>
            {course.lessons_completed ?? 0}/{course.lessons_total ?? 0} lessons
          </span>
          <span style={{
            fontSize: 10,
            color: course.level === "Beginner" ? "#34d399" : course.level === "Intermediate" ? "#60a5fa" : "#f472b6",
          }}>
            {course.level}
          </span>
          {course.updated_at && (
            <span style={{ fontSize: 10, color: "var(--txt-4)", marginLeft: "auto" }}>
              {new Date(course.updated_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
            </span>
          )}
        </div>
      </div>

      {/* % + action */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
        <span style={{
          fontSize: 14, fontWeight: 900,
          color: isComplete ? "#34d399" : pct > 0 ? "#818cf8" : "var(--txt-4)",
          fontVariantNumeric: "tabular-nums", minWidth: 38, textAlign: "right",
        }}>
          {pct}%
        </span>
        <motion.button
          whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.93 }}
          onClick={e => { e.stopPropagation(); onClick(); }}
          style={{
            width: 34, height: 34, borderRadius: "50%", flexShrink: 0,
            background: isComplete
              ? "linear-gradient(135deg,#059669,#34d399)"
              : "linear-gradient(135deg,#4f46e5,#818cf8)",
            border: "none", cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: isComplete ? "0 4px 14px rgba(52,211,153,0.4)" : "0 4px 14px rgba(99,102,241,0.45)",
          }}>
          {isComplete
            ? <CheckCircle style={{ width: 14, height: 14, color: "#fff" }} />
            : <Play style={{ width: 12, height: 12, color: "#fff", marginLeft: 2, fill: "white" }} />}
        </motion.button>
      </div>
    </motion.div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function ProgressPage() {
  const { user } = useUser();
  const router   = useRouter();

  const [summary,  setSummary]  = useState<any>(null);
  const [courses,  setCourses]  = useState<any[]>([]);
  const [activity, setActivity] = useState<any[]>([]);
  const [loading,  setLoading]  = useState(true);

  const load = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const [summaryRes, coursesRes] = await Promise.all([
        fetch(`/api/progress/summary?student_id=${user.id}`),
        fetch(`/api/courses?status=published&student_id=${user.id}`),
      ]);
      const [summaryData, coursesData] = await Promise.all([
        summaryRes.json(), coursesRes.json(),
      ]);

      if (summaryData.success) {
        setSummary(summaryData.summary);
        setActivity(summaryData.recentActivity ?? []);

        if (coursesData.success) {
          const progMap: Record<string, any> = {};
          summaryData.courses.forEach((p: any) => { progMap[String(p.course_id)] = p; });

          const merged = (coursesData.courses ?? [])
            .filter((c: any) => c.is_enrolled)
            .map((c: any) => {
              const p = progMap[String(c.id)];
              return {
                ...c,
                percent:           p?.percent           ?? c.progress ?? 0,
                lessons_completed: p?.lessons_completed ?? 0,
                lessons_total:     p?.lessons_total     ?? 0,
                last_lesson_id:    p?.last_lesson_id    ?? c.last_lesson_id,
                updated_at:        p?.updated_at,
              };
            });
          setCourses(merged);
        }
      }
    } finally { setLoading(false); }
  }, [user?.id]);

  useEffect(() => { load(); }, [load]);

  const handleContinue = (course: any) => {
    if (course.last_lesson_id) router.push(`/dashboard/course/${course.id}/lesson/${course.last_lesson_id}`);
    else router.push(`/dashboard/course/${course.id}/info`);
  };

  const overallPercent  = courses.length > 0
    ? Math.round(courses.reduce((s, c) => s + (c.percent ?? 0), 0) / courses.length)
    : 0;
  const completedCourses = courses.filter(c => (c.percent ?? 0) >= 100);
  const inProgress       = courses.filter(c => { const p = c.percent ?? 0; return p > 0 && p < 100; });
  const notStarted       = courses.filter(c => (c.percent ?? 0) === 0);

  // 30-day heatmap
  const last30 = Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    const key   = d.toISOString().split("T")[0];
    const found = activity.find((a: any) => a.day === key);
    return { date: key, cnt: Number(found?.cnt ?? 0), dayOfWeek: d.getDay() };
  });
  const maxAct = Math.max(1, ...last30.map(d => d.cnt));

  // Current streak from activity
  const streak = (() => {
    let s = 0;
    const today = new Date().toISOString().split("T")[0];
    for (let i = last30.length - 1; i >= 0; i--) {
      if (last30[i].cnt > 0) s++;
      else break;
    }
    return s;
  })();

  if (!user) return null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24, paddingBottom: 60 }}>

      {/* Header */}
      <motion.div {...fadeUp(0)}>
        <p style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--txt-3)", marginBottom: 4, fontFamily: "'JetBrains Mono', monospace" }}>
          Analytics
        </p>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <h1 style={{ fontSize: 28, fontWeight: 900, color: "var(--txt)", fontFamily: "'Outfit', sans-serif", letterSpacing: "-0.03em", margin: 0 }}>
            Your Progress
          </h1>
          <button onClick={() => router.push("/dashboard/courses")}
            className="btn-glass"
            style={{ padding: "8px 18px", fontSize: 12, display: "flex", alignItems: "center", gap: 5 }}>
            Browse Courses <ArrowRight style={{ width: 12, height: 12 }} />
          </button>
        </div>
      </motion.div>

      {/* Stat Cards */}
      <motion.div {...fadeUp(0.06)}
        style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(140px,1fr))", gap: 12 }}>
        <StatCard icon={BookOpen}   label="Enrolled"      value={loading ? "—" : courses.length}                                         color="#818cf8" grad="var(--grad-primary)"   />
        <StatCard icon={TrendingUp} label="In Progress"   value={loading ? "—" : inProgress.length}                                       color="#60a5fa" grad="var(--grad-secondary)" />
        <StatCard icon={Trophy}     label="Completed"     value={loading ? "—" : completedCourses.length}                                  color="#34d399" grad="var(--grad-violet)"    />
        <StatCard icon={Target}     label="Lessons Done"  value={loading ? "—" : (summary?.totalLessonsDone ?? 0)}                         color="#fbbf24" grad="var(--grad-accent)"    />
        <StatCard icon={Headphones} label="Avg Listening" value={loading ? "—" : summary?.avgListeningScore ? `${summary.avgListeningScore}%` : "—"} color="#60a5fa" grad="var(--grad-secondary)" />
        <StatCard icon={Flame}      label="Day Streak"    value={loading ? "—" : streak}                                                   color="#f97316" grad="var(--grad-accent)"    sub="current" />
      </motion.div>

      {/* Mid row: Overall ring + heatmap */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>

        {/* Overall ring */}
        <motion.div {...fadeUp(0.1)} className="glass-x" style={{ borderRadius: 22, padding: "22px" }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: "var(--txt-3)", margin: "0 0 16px", textTransform: "uppercase", letterSpacing: "0.07em" }}>
            Overall Completion
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <RingProgress percent={overallPercent} size={88} stroke={7} color="#6366f1" label="avg" />
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { label: "Completed",   value: completedCourses.length, color: "#34d399" },
                { label: "In Progress", value: inProgress.length,       color: "#818cf8" },
                { label: "Not Started", value: notStarted.length,       color: "var(--txt-4)" },
              ].map(({ label, value, color }) => (
                <div key={label}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                    <span style={{ fontSize: 11, color: "var(--txt-3)" }}>{label}</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color }}>{value}/{courses.length}</span>
                  </div>
                  <MiniBar value={value} total={courses.length} color={color} />
                </div>
              ))}
            </div>
          </div>

          {/* Score pills */}
          {summary && (summary.avgListeningScore > 0 || summary.avgSpeakingScore > 0) && (
            <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
              {summary.avgListeningScore > 0 && (
                <div style={{ flex: 1, padding: "10px 12px", borderRadius: 12, background: "var(--gl-fill)", border: "1px solid var(--gl-stroke)" }}>
                  <p style={{ fontSize: 9, color: "var(--txt-3)", margin: "0 0 2px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Listening</p>
                  <p style={{ fontSize: 18, fontWeight: 900, color: "#60a5fa", margin: 0, lineHeight: 1 }}>
                    {summary.avgListeningScore}%
                  </p>
                </div>
              )}
              {summary.avgSpeakingScore > 0 && (
                <div style={{ flex: 1, padding: "10px 12px", borderRadius: 12, background: "var(--gl-fill)", border: "1px solid var(--gl-stroke)" }}>
                  <p style={{ fontSize: 9, color: "var(--txt-3)", margin: "0 0 2px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Speaking</p>
                  <p style={{ fontSize: 18, fontWeight: 900, color: "#34d399", margin: 0, lineHeight: 1 }}>
                    {summary.avgSpeakingScore}%
                  </p>
                </div>
              )}
            </div>
          )}
        </motion.div>

        {/* 30-day heatmap */}
        <motion.div {...fadeUp(0.12)} className="glass-x" style={{ borderRadius: 22, padding: "22px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: "var(--txt-3)", margin: 0, textTransform: "uppercase", letterSpacing: "0.07em" }}>
              30-Day Activity
            </p>
            <span style={{ fontSize: 11, fontWeight: 700, color: streak > 0 ? "#f97316" : "var(--txt-4)", display: "flex", alignItems: "center", gap: 3 }}>
              <Flame style={{ width: 12, height: 12 }} /> {streak}d streak
            </span>
          </div>

          {/* Heatmap grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(10,1fr)", gap: 4 }}>
            {last30.map((d, i) => {
              const intensity = d.cnt > 0 ? Math.max(0.2, d.cnt / maxAct) : 0;
              return (
                <motion.div key={i}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.012 }}
                  title={`${d.date}: ${d.cnt} lesson${d.cnt !== 1 ? "s" : ""}`}
                  style={{
                    width: "100%", paddingTop: "100%", borderRadius: 4,
                    background: d.cnt > 0 ? `rgba(99,102,241,${intensity})` : "var(--gl-fill-md)",
                    boxShadow: d.cnt > 0 ? `0 0 6px rgba(99,102,241,${intensity * 0.5})` : "none",
                    cursor: "default", transition: "background 0.2s",
                  }}
                />
              );
            })}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
            <span style={{ fontSize: 10, color: "var(--txt-4)" }}>30 days ago</span>
            <span style={{ fontSize: 10, color: "var(--txt-4)" }}>Today</span>
          </div>

          {/* Legend */}
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 12 }}>
            <span style={{ fontSize: 10, color: "var(--txt-4)" }}>Less</span>
            {[0, 0.2, 0.5, 0.75, 1].map((v, i) => (
              <div key={i} style={{ width: 12, height: 12, borderRadius: 3, background: v > 0 ? `rgba(99,102,241,${v})` : "var(--gl-fill-md)" }} />
            ))}
            <span style={{ fontSize: 10, color: "var(--txt-4)" }}>More</span>
          </div>
        </motion.div>
      </div>

      {/* Skills breakdown */}
      {!loading && courses.length > 0 && (
        <motion.div {...fadeUp(0.14)} className="glass-x" style={{ borderRadius: 22, padding: "22px" }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: "var(--txt-3)", margin: "0 0 16px", textTransform: "uppercase", letterSpacing: "0.07em" }}>
            Skills Breakdown
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(160px,1fr))", gap: 12 }}>
            {[
              { label: "Listening",  icon: Headphones, color: "#60a5fa", score: summary?.avgListeningScore ?? 0, desc: "Audio comprehension" },
              { label: "Speaking",   icon: Mic,        color: "#34d399", score: summary?.avgSpeakingScore  ?? 0, desc: "Oral production"     },
              { label: "Completion", icon: CheckCircle, color: "#818cf8", score: overallPercent,               desc: "Course completion"  },
              { label: "Consistency", icon: Calendar,   color: "#fbbf24", score: Math.min(100, streak * 10),    desc: "Daily practice"    },
            ].map(({ label, icon: Icon, color, score, desc }) => (
              <div key={label} style={{
                padding: "14px", borderRadius: 14,
                background: "var(--gl-fill)", border: "1px solid var(--gl-stroke)",
              }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <Icon style={{ width: 13, height: 13, color }} />
                    <span style={{ fontSize: 12, fontWeight: 700, color: "var(--txt)" }}>{label}</span>
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 900, color, fontVariantNumeric: "tabular-nums" }}>
                    {score > 0 ? `${score}%` : "—"}
                  </span>
                </div>
                <div style={{ height: 4, borderRadius: 99, background: "var(--gl-fill-md)", overflow: "hidden" }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${score}%` }}
                    transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                    style={{ height: "100%", borderRadius: 99, background: color, boxShadow: `0 0 6px ${color}66` }}
                  />
                </div>
                <p style={{ fontSize: 10, color: "var(--txt-4)", margin: "5px 0 0" }}>{desc}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Course breakdown */}
      <motion.div {...fadeUp(0.18)}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <h2 style={{ fontSize: 17, fontWeight: 800, color: "var(--txt)", fontFamily: "'Outfit', sans-serif", margin: 0 }}>
            Course Breakdown
          </h2>
          <button onClick={() => router.push("/dashboard/courses")}
            style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 600, color: "#818cf8", background: "none", border: "none", cursor: "pointer", padding: 0 }}>
            Browse more <ArrowRight style={{ width: 12, height: 12 }} />
          </button>
        </div>

        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[0,1,2].map(i => (
              <div key={i} style={{ height: 80, borderRadius: 16, background: "var(--gl-fill)", border: "1px solid var(--gl-stroke)", animation: "pulse 1.5s ease-in-out infinite" }} />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="glass-x" style={{ borderRadius: 20, padding: "40px 28px", textAlign: "center" }}>
            <BookOpen style={{ width: 32, height: 32, color: "var(--txt-4)", margin: "0 auto 12px" }} />
            <p style={{ color: "var(--txt-3)", fontSize: 14, margin: "0 0 16px" }}>No enrolled courses yet.</p>
            <button onClick={() => router.push("/dashboard/courses")} className="btn-primary" style={{ padding: "9px 24px", fontSize: 13 }}>
              Browse Courses
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {courses.map((course, i) => (
              <CourseProgressRow
                key={course.id} course={course} index={i}
                onClick={() => handleContinue(course)}
              />
            ))}
          </div>
        )}
      </motion.div>

      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
    </div>
  );
}