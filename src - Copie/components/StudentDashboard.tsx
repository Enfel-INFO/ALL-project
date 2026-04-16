"use client";
// src/components/StudentDashboard.tsx
// Production-grade dashboard with REAL progress from DB

import { motion } from "framer-motion";
import Link from "next/link";
import { useState, useEffect, useCallback } from "react";
import {
  Flame, Star, BookOpen, ArrowRight,
  Trophy, Play, Headphones, CheckCircle,
  BarChart2, TrendingUp, Calendar, ChevronRight,
} from "lucide-react";
import { useUser } from "../context/UserContext";
import { useRouter } from "next/navigation";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] as any },
});

// ── Ring progress ──────────────────────────────────────────────────────────
function RingProgress({ percent, size = 48, stroke = 4, color = "#6366f1" }: {
  percent: number; size?: number; stroke?: number; color?: string;
}) {
  const r    = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const off  = circ - (Math.min(100, percent) / 100) * circ;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)", flexShrink: 0 }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--gl-fill-md)" strokeWidth={stroke} />
      <motion.circle
        cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeLinecap="round" strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }} animate={{ strokeDashoffset: off }}
        transition={{ duration: 1.2, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        style={{ filter: `drop-shadow(0 0 4px ${color}88)` }}
      />
    </svg>
  );
}

// ── Activity bar ───────────────────────────────────────────────────────────
function ActivityBar({ days }: { days: { day: string; cnt: number }[] }) {
  const max = Math.max(1, ...days.map(d => d.cnt));
  const dayLabels = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().split("T")[0];
    const found = days.find(x => x.day === key);
    return { label: dayLabels[d.getDay()], cnt: found?.cnt ?? 0 };
  });

  return (
    <div style={{ display: "flex", gap: 4, alignItems: "flex-end", height: 40 }}>
      {last7.map((d, i) => (
        <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3, flex: 1 }}>
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: d.cnt > 0 ? `${Math.max(20, (d.cnt / max) * 32)}px` : 4 }}
            transition={{ duration: 0.6, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
            style={{ width: "100%", borderRadius: 4, background: d.cnt > 0 ? "linear-gradient(180deg,#818cf8,#6366f1)" : "var(--gl-fill-md)", boxShadow: d.cnt > 0 ? "0 2px 8px rgba(99,102,241,0.4)" : "none" }}
          />
          <span style={{ fontSize: 9, color: "var(--txt-4)" }}>{d.label}</span>
        </div>
      ))}
    </div>
  );
}

// ── Course progress card ───────────────────────────────────────────────────
function CourseProgressCard({ course, onClick }: { course: any; onClick: () => void }) {
  const percent    = Math.min(100, Math.max(0, course.percent ?? 0));
  const isComplete = percent >= 100;
  const color      = isComplete ? "#34d399" : "#6366f1";

  return (
    <motion.div
      whileHover={{ y: -3, boxShadow: "0 12px 40px rgba(0,0,0,0.15)" }}
      onClick={onClick}
      style={{
        display: "flex", alignItems: "center", gap: 14,
        padding: "14px 16px", borderRadius: 16, cursor: "pointer",
        background: "var(--gl-fill)", border: "1px solid var(--gl-stroke)",
        backdropFilter: "blur(20px)", transition: "box-shadow 0.2s",
      }}>

      {/* Ring */}
      <div style={{ position: "relative", flexShrink: 0 }}>
        <RingProgress percent={percent} size={44} stroke={3.5} color={color} />
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 800, color: isComplete ? "#34d399" : "var(--txt-2)" }}>
          {isComplete ? <CheckCircle style={{ width: 12, height: 12, color: "#34d399" }} /> : `${percent}%`}
        </div>
      </div>

      {/* Thumbnail */}
      <div style={{ width: 42, height: 42, borderRadius: 10, overflow: "hidden", flexShrink: 0 }}>
        {course.thumbnail_url ? (
          <img src={course.thumbnail_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div style={{ width: "100%", height: "100%", background: course.color_hex || "linear-gradient(135deg,#1e1b4b,#312e81)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Headphones style={{ width: 16, height: 16, color: "rgba(255,255,255,0.4)" }} />
          </div>
        )}
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 13, fontWeight: 700, color: "var(--txt)", margin: "0 0 3px", fontFamily: "'Outfit', sans-serif", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {course.title}
        </p>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div style={{ flex: 1, height: 4, borderRadius: 99, background: "var(--gl-fill-md)", overflow: "hidden" }}>
            <motion.div
              initial={{ width: 0 }} animate={{ width: `${percent}%` }}
              transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
              style={{ height: "100%", borderRadius: 99, background: isComplete ? "linear-gradient(90deg,#059669,#34d399)" : "linear-gradient(90deg,#4f46e5,#818cf8)" }}
            />
          </div>
          <span style={{ fontSize: 10, color: "var(--txt-3)", flexShrink: 0, fontVariantNumeric: "tabular-nums" }}>
            {course.lessons_completed ?? 0}/{course.lessons_total ?? 0}
          </span>
        </div>
      </div>

      <motion.div whileHover={{ x: 3 }}>
        <ChevronRight style={{ width: 14, height: 14, color: "var(--txt-4)", flexShrink: 0 }} />
      </motion.div>
    </motion.div>
  );
}

// ── Main ───────────────────────────────────────────────────────────────────
export default function StudentDashboard() {
  const { user }  = useUser();
  const router    = useRouter();

  const [courses,      setCourses]   = useState<any[]>([]);
  const [summary,      setSummary]   = useState<any>(null);
  const [recentAct,    setActivity]  = useState<any[]>([]);
  const [loading,      setLoading]   = useState(true);

  const loadData = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const [coursesRes, summaryRes] = await Promise.all([
        fetch(`/api/courses?status=published&student_id=${user.id}`),
        fetch(`/api/progress/summary?student_id=${user.id}`),
      ]);
      const [coursesData, summaryData] = await Promise.all([coursesRes.json(), summaryRes.json()]);

      if (coursesData.success) {
        const progMap: Record<string, any> = {};
        if (summaryData.success) {
          summaryData.courses.forEach((p: any) => { progMap[String(p.course_id)] = p; });
          setSummary(summaryData.summary);
          setActivity(summaryData.recentActivity ?? []);
        }
        const merged = (coursesData.courses ?? []).map((c: any) => {
          const prog = progMap[String(c.id)];
          return { ...c, percent: prog?.percent ?? c.progress ?? 0, lessons_completed: prog?.lessons_completed ?? 0, lessons_total: prog?.lessons_total ?? 0, last_lesson_id: prog?.last_lesson_id ?? c.last_lesson_id ?? null };
        });
        setCourses(merged);
      }
    } finally { setLoading(false); }
  }, [user?.id]);

  useEffect(() => { loadData(); }, [loadData]);

  if (!user) return null;

  const enrolled   = courses.filter(c => c.is_enrolled);
  const inProgress = enrolled.filter(c => (c.percent ?? 0) > 0 && (c.percent ?? 0) < 100);
  const notStarted = enrolled.filter(c => (c.percent ?? 0) === 0);
  const completed  = enrolled.filter(c => (c.percent ?? 0) >= 100);
  const overallPct = enrolled.length > 0 ? Math.round(enrolled.reduce((s, c) => s + (c.percent ?? 0), 0) / enrolled.length) : 0;

  const handleContinue = (course: any) => {
    if (course.last_lesson_id) router.push(`/dashboard/course/${course.id}/lesson/${course.last_lesson_id}`);
    else router.push(`/dashboard/course/${course.id}/info`);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28, paddingBottom: 60 }}>

      {/* Welcome */}
      <motion.div {...fadeUp(0)}>
        <p style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--txt-3)", marginBottom: 4, fontFamily: "'JetBrains Mono', monospace" }}>
          Welcome back
        </p>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
          <h1 style={{ fontSize: 30, fontWeight: 900, color: "var(--txt)", fontFamily: "'Outfit', sans-serif", letterSpacing: "-0.03em", margin: 0 }}>
            Hey, <span className="text-grad-primary">{user.name.split(" ")[0]}</span> 👋
          </h1>
          <Link href="/dashboard/courses">
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
              className="btn-primary" style={{ padding: "9px 20px", fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}>
              Browse Courses <ArrowRight style={{ width: 14, height: 14 }} />
            </motion.button>
          </Link>
        </div>
      </motion.div>

      {/* Stat cards */}
      <motion.div {...fadeUp(0.06)} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(155px,1fr))", gap: 12 }}>
        {[
          { icon: Flame,    label: "Day Streak",   value: user.streak,        color: "#f97316", grad: "var(--grad-accent)",     sub: "Keep it going!" },
          { icon: Star,     label: "XP Points",    value: user.points,        color: "#818cf8", grad: "var(--grad-primary)",    sub: `Level ${user.level}` },
          { icon: BookOpen, label: "Enrolled",     value: enrolled.length,    color: "#06b6d4", grad: "var(--grad-secondary)",  sub: `${inProgress.length} active` },
          { icon: Trophy,   label: "Completed",    value: completed.length,   color: "#a855f7", grad: "var(--grad-violet)",     sub: enrolled.length > 0 ? `${overallPct}% avg` : "Start learning" },
        ].map(({ icon: Icon, label, value, color, grad, sub }, i) => (
          <motion.div key={i} whileHover={{ y: -4, scale: 1.02 }}
            className="glass-x" style={{ padding: "18px 16px", borderRadius: 18, display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: 11, background: grad, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 6px 20px ${color}44` }}>
              <Icon style={{ width: 18, height: 18, color: "#fff" }} />
            </div>
            <div>
              <p style={{ fontSize: 26, fontWeight: 900, color: "var(--txt)", margin: "0 0 1px", fontFamily: "'Outfit', sans-serif", lineHeight: 1 }}>
                {loading ? "—" : value}
              </p>
              <p style={{ fontSize: 11, color: "var(--txt-3)", margin: 0 }}>{label}</p>
              <p style={{ fontSize: 10, color: "var(--txt-4)", margin: "2px 0 0" }}>{sub}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Main grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 296px", gap: 20, alignItems: "start" }}>

        {/* Left */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

          {/* In progress */}
          {!loading && inProgress.length > 0 && (
            <motion.div {...fadeUp(0.12)}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <h2 style={{ fontSize: 17, fontWeight: 800, color: "var(--txt)", fontFamily: "'Outfit', sans-serif", margin: 0 }}>Continue Learning</h2>
                <Link href="/dashboard/courses"><span style={{ fontSize: 12, fontWeight: 600, color: "#818cf8", cursor: "pointer" }}>View all →</span></Link>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {inProgress.slice(0, 4).map(course => (
                  <CourseProgressCard key={course.id} course={course} onClick={() => handleContinue(course)} />
                ))}
              </div>
            </motion.div>
          )}

          {/* Not started */}
          {!loading && notStarted.length > 0 && (
            <motion.div {...fadeUp(0.16)}>
              <h2 style={{ fontSize: 17, fontWeight: 800, color: "var(--txt)", fontFamily: "'Outfit', sans-serif", margin: "0 0 14px" }}>Ready to Start</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 12 }}>
                {notStarted.slice(0, 3).map((course, i) => (
                  <motion.div key={course.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                    whileHover={{ y: -4 }} className="glass-x" style={{ borderRadius: 18, overflow: "hidden", cursor: "pointer" }}
                    onClick={() => router.push(`/dashboard/course/${course.id}/info`)}>
                    <div style={{ height: 96, overflow: "hidden" }}>
                      {course.thumbnail_url ? (
                        <img src={course.thumbnail_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      ) : (
                        <div style={{ width: "100%", height: "100%", background: course.color_hex || "linear-gradient(135deg,#1e1b4b,#312e81)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <Headphones style={{ width: 28, height: 28, color: "rgba(255,255,255,0.3)" }} />
                        </div>
                      )}
                    </div>
                    <div style={{ padding: "12px 14px" }}>
                      <p style={{ fontSize: 13, fontWeight: 700, color: "var(--txt)", margin: "0 0 4px", lineHeight: 1.3, fontFamily: "'Outfit', sans-serif" }}>{course.title}</p>
                      <p style={{ fontSize: 11, color: "var(--txt-3)", margin: "0 0 10px" }}>{course.level}</p>
                      <button className="btn-primary" style={{ width: "100%", padding: "8px 0", fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                        <Play style={{ width: 11, height: 11, fill: "white" }} /> Start
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Completed */}
          {!loading && completed.length > 0 && (
            <motion.div {...fadeUp(0.20)}>
              <h2 style={{ fontSize: 17, fontWeight: 800, color: "var(--txt)", fontFamily: "'Outfit', sans-serif", margin: "0 0 14px" }}>Completed 🎉</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {completed.slice(0, 3).map(course => (
                  <CourseProgressCard key={course.id} course={course} onClick={() => handleContinue(course)} />
                ))}
              </div>
            </motion.div>
          )}

          {/* Empty */}
          {!loading && enrolled.length === 0 && (
            <motion.div {...fadeUp(0.12)} className="glass-x"
              style={{ padding: "48px 32px", borderRadius: 24, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
              <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <BookOpen style={{ width: 28, height: 28, color: "#818cf8" }} />
              </div>
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 900, color: "var(--txt)", fontFamily: "'Outfit', sans-serif", margin: "0 0 6px" }}>No courses yet</h3>
                <p style={{ fontSize: 13, color: "var(--txt-2)", margin: 0 }}>Browse the catalogue and enroll to get started.</p>
              </div>
              <Link href="/dashboard/courses">
                <button className="btn-primary" style={{ padding: "11px 28px", fontSize: 13 }}>Browse Courses →</button>
              </Link>
            </motion.div>
          )}

          {/* Skeleton */}
          {loading && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[0,1,2].map(i => (
                <div key={i} style={{ height: 72, borderRadius: 16, background: "var(--gl-fill)", border: "1px solid var(--gl-stroke)", animation: "pulse 1.5s ease-in-out infinite" }} />
              ))}
            </div>
          )}
        </div>

        {/* Right sidebar */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* Overall ring */}
          <motion.div {...fadeUp(0.10)} className="glass-x" style={{ borderRadius: 22, padding: "22px 20px" }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: "var(--txt-3)", marginBottom: 16, textTransform: "uppercase", letterSpacing: "0.06em" }}>Overall Progress</p>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16 }}>
              <div style={{ position: "relative", flexShrink: 0 }}>
                <RingProgress percent={overallPct} size={68} stroke={5} color="#6366f1" />
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
                  <span style={{ fontSize: 16, fontWeight: 900, color: "var(--txt)", lineHeight: 1 }}>{loading ? "—" : `${overallPct}%`}</span>
                  <span style={{ fontSize: 8, color: "var(--txt-4)" }}>avg</span>
                </div>
              </div>
              <div>
                <p style={{ fontSize: 14, fontWeight: 800, color: "var(--txt)", margin: "0 0 4px", fontFamily: "'Outfit', sans-serif" }}>
                  {loading ? "Loading…" : enrolled.length === 0 ? "No courses" : `${enrolled.length} course${enrolled.length !== 1 ? "s" : ""}`}
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                  {[
                    { label: "Completed",   value: completed.length,  color: "#34d399" },
                    { label: "In Progress", value: inProgress.length, color: "#818cf8" },
                    { label: "Not Started", value: notStarted.length, color: "var(--txt-4)" },
                  ].map(({ label, value, color }) => (
                    <div key={label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <div style={{ width: 7, height: 7, borderRadius: "50%", background: color, flexShrink: 0 }} />
                      <span style={{ fontSize: 11, color: "var(--txt-3)" }}>{value} {label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Score pills */}
            {summary && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {[
                  { icon: Headphones, label: "Listening", value: summary.avgListeningScore ? `${summary.avgListeningScore}%` : "—", color: "#60a5fa" },
                  { icon: BarChart2,  label: "Lessons",   value: summary.totalLessonsDone,   color: "#818cf8" },
                ].map(({ icon: Icon, label, value, color }) => (
                  <div key={label} style={{ padding: "10px 12px", borderRadius: 12, background: "var(--gl-fill)", border: "1px solid var(--gl-stroke)", display: "flex", alignItems: "center", gap: 8 }}>
                    <Icon style={{ width: 14, height: 14, color, flexShrink: 0 }} />
                    <div>
                      <p style={{ fontSize: 14, fontWeight: 800, color: "var(--txt)", margin: 0, lineHeight: 1 }}>{value}</p>
                      <p style={{ fontSize: 10, color: "var(--txt-3)", margin: 0 }}>{label}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Activity */}
          <motion.div {...fadeUp(0.14)} className="glass-x" style={{ borderRadius: 22, padding: "20px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: "var(--txt-3)", margin: 0, textTransform: "uppercase", letterSpacing: "0.06em" }}>This Week</p>
              <Calendar style={{ width: 13, height: 13, color: "var(--txt-4)" }} />
            </div>
            <ActivityBar days={recentAct} />
          </motion.div>

          {/* Quick actions */}
          <motion.div {...fadeUp(0.18)} className="glass-x" style={{ borderRadius: 22, padding: "20px" }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: "var(--txt-3)", margin: "0 0 12px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Quick Actions</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { icon: Play,      label: "Continue",       sub: inProgress.length > 0 ? `${inProgress.length} in progress` : "Pick up where you left off", action: () => inProgress.length > 0 ? handleContinue(inProgress[0]) : router.push("/dashboard/courses"), color: "#818cf8" },
                { icon: BookOpen,  label: "Browse courses", sub: `${courses.filter(c => !c.is_enrolled).length} available`, action: () => router.push("/dashboard/courses"), color: "#60a5fa" },
                { icon: TrendingUp, label: "View progress", sub: `${overallPct}% overall`, action: () => router.push("/dashboard/progress"), color: "#34d399" },
              ].map(({ icon: Icon, label, sub, action, color }) => (
                <motion.button key={label} whileHover={{ x: 3 }} onClick={action}
                  style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 12, border: "none", background: "var(--gl-fill)", cursor: "pointer", textAlign: "left", transition: "background 0.15s" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "var(--gl-fill-md)")}
                  onMouseLeave={e => (e.currentTarget.style.background = "var(--gl-fill)")}>
                  <div style={{ width: 30, height: 30, borderRadius: 9, flexShrink: 0, background: `${color}18`, border: `1px solid ${color}28`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Icon style={{ width: 14, height: 14, color }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 12, fontWeight: 700, color: "var(--txt)", margin: 0 }}>{label}</p>
                    <p style={{ fontSize: 10, color: "var(--txt-3)", margin: 0 }}>{sub}</p>
                  </div>
                  <ChevronRight style={{ width: 12, height: 12, color: "var(--txt-4)", flexShrink: 0 }} />
                </motion.button>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Journey strip */}
      {!loading && enrolled.length > 0 && (
        <motion.div {...fadeUp(0.26)} className="glass-xx" style={{ borderRadius: 24, padding: "24px 28px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <div>
              <h3 style={{ fontSize: 17, fontWeight: 900, color: "var(--txt)", fontFamily: "'Outfit', sans-serif", margin: "0 0 3px" }}>
                Your Learning <span className="text-grad-primary">Journey</span>
              </h3>
              <p style={{ fontSize: 12, color: "var(--txt-3)", margin: 0 }}>All enrolled courses at a glance</p>
            </div>
            <Link href="/dashboard/courses">
              <span style={{ fontSize: 12, fontWeight: 600, color: "#818cf8", cursor: "pointer", display: "flex", alignItems: "center", gap: 3 }}>
                View all <ArrowRight style={{ width: 12, height: 12 }} />
              </span>
            </Link>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {enrolled.slice(0, 5).map(course => {
              const pct = Math.min(100, Math.max(0, course.percent ?? 0));
              const isComplete = pct >= 100;
              return (
                <div key={course.id} onClick={() => handleContinue(course)}
                  style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, overflow: "hidden", flexShrink: 0 }}>
                    {course.thumbnail_url ? (
                      <img src={course.thumbnail_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      <div style={{ width: "100%", height: "100%", background: course.color_hex || "#312e81", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Headphones style={{ width: 12, height: 12, color: "rgba(255,255,255,0.5)" }} />
                      </div>
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 12, fontWeight: 600, color: "var(--txt)", margin: "0 0 4px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {course.title}
                    </p>
                    <div style={{ height: 4, borderRadius: 99, background: "var(--gl-fill-md)", overflow: "hidden" }}>
                      <motion.div
                        initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                        style={{ height: "100%", borderRadius: 99, background: isComplete ? "linear-gradient(90deg,#059669,#34d399)" : "linear-gradient(90deg,#4f46e5,#818cf8)" }}
                      />
                    </div>
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 800, color: isComplete ? "#34d399" : "#818cf8", flexShrink: 0, minWidth: 34, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                    {pct}%
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
    </div>
  );
}