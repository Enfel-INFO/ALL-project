"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useUser } from "../context/UserContext";
import { BookOpen, Users, BarChart3, Trophy, Mail, Clock, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { MOCK_COURSES } from "../dashboard/constants";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay },
});

// ==========================================
// مكوّن زر إرسال إشعار
// ==========================================
function NotificationButton({ type, label, desc }: { type: string; label: string; desc: string }) {
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ text: string; success: boolean } | null>(null);

  const handleSend = async () => {
    setSending(true);
    setResult(null);
    try {
      const res = await fetch("/api/notifications/send", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          data: {
            courseName: "DevOps Fundamentals",
            lessonTitle: "Introduction to Docker",
            courseDesc: "Learn DevOps from scratch",
            streakDays: 7,
            lessonsCompleted: 5,
            streak: 7,
            points: 150,
          },
        }),
      });
      const data = await res.json();
      if (data.success) {
        setResult({ text: `Sent to ${data.sent}/${data.total} users`, success: true });
      } else {
        setResult({ text: data.error || "Failed", success: false });
      }
    } catch {
      setResult({ text: "Network error", success: false });
    } finally {
      setSending(false);
    }
  };

  return (
    <motion.button
      whileHover={{ y: -2, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={handleSend}
      disabled={sending}
      className="glass p-4 text-left transition-all"
      style={{ opacity: sending ? 0.5 : 1 }}
    >
      <p className="font-bold text-sm" style={{ color: "var(--txt)" }}>{label}</p>
      <p className="text-xs mt-1" style={{ color: "var(--txt-3)" }}>{desc}</p>
      {sending && (
        <div className="flex items-center gap-2 mt-2">
          <Loader2 className="w-3 h-3 animate-spin" style={{ color: "#818cf8" }} />
          <span className="text-xs" style={{ color: "#818cf8" }}>Sending...</span>
        </div>
      )}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-1.5 mt-2"
        >
          {result.success ? (
            <CheckCircle2 className="w-3.5 h-3.5" style={{ color: "#10b981" }} />
          ) : (
            <AlertCircle className="w-3.5 h-3.5" style={{ color: "#f43f5e" }} />
          )}
          <span
            className="text-xs font-semibold"
            style={{ color: result.success ? "#10b981" : "#f43f5e" }}
          >
            {result.text}
          </span>
        </motion.div>
      )}
    </motion.button>
  );
}

// ==========================================
// مكوّن سجل الإشعارات
// ==========================================
function NotificationLogs() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/notifications/logs");
      const data = await res.json();
      if (data.success) {
        setLogs(data.logs);
        setExpanded(!expanded);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <motion.button
        {...fadeUp(0.24)}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.98 }}
        onClick={fetchLogs}
        className="glass-x p-5 flex items-center justify-between w-full"
      >
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{
              background: "var(--grad-violet)",
              boxShadow: "0 6px 20px rgba(168,85,247,0.3)",
            }}
          >
            <Mail className="w-5 h-5 text-white" />
          </div>
          <div className="text-left">
            <p className="font-bold text-sm" style={{ color: "var(--txt)" }}>
              Notification History
            </p>
            <p className="text-xs" style={{ color: "var(--txt-3)" }}>
              View sent notifications log
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {loading && <Loader2 className="w-4 h-4 animate-spin" style={{ color: "#818cf8" }} />}
          <motion.span
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={{ duration: 0.3 }}
            style={{ color: "var(--txt-3)", fontSize: "1.2rem" }}
          >
            ▼
          </motion.span>
        </div>
      </motion.button>

      <AnimatePresence>
        {expanded && logs.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="glass overflow-hidden"
            style={{ borderRadius: 20 }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left" style={{ minWidth: 500 }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--gl-stroke)" }}>
                    {["Type", "To", "Status", "Date"].map((h) => (
                      <th
                        key={h}
                        className="px-4 py-3 text-xs font-bold uppercase tracking-wider"
                        style={{
                          color: "var(--txt-3)",
                          fontFamily: "'JetBrains Mono', monospace",
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {logs.slice(0, 10).map((log, i) => (
                    <tr
                      key={i}
                      style={{ borderBottom: "1px solid var(--gl-stroke)" }}
                    >
                      <td className="px-4 py-3">
                        <span
                          className="text-xs font-bold px-2 py-0.5 rounded"
                          style={{
                            background:
                              log.type === "new_lesson"
                                ? "rgba(6,182,212,0.15)"
                                : log.type === "new_content"
                                  ? "rgba(79,70,229,0.15)"
                                  : log.type === "platform_updates"
                                    ? "rgba(244,63,94,0.15)"
                                    : "rgba(251,191,36,0.15)",
                            color:
                              log.type === "new_lesson"
                                ? "#06b6d4"
                                : log.type === "new_content"
                                  ? "#818cf8"
                                  : log.type === "platform_updates"
                                    ? "#f43f5e"
                                    : "#fbbf24",
                            fontFamily: "'JetBrains Mono', monospace",
                          }}
                        >
                          {log.type}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs" style={{ color: "var(--txt-2)" }}>
                          {log.full_name || "Unknown"}
                        </p>
                        <p className="text-xs" style={{ color: "var(--txt-4)" }}>
                          {log.email || ""}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="text-xs font-bold px-2 py-0.5 rounded-full"
                          style={{
                            background:
                              log.status === "sent"
                                ? "rgba(16,185,129,0.15)"
                                : "rgba(244,63,94,0.15)",
                            color: log.status === "sent" ? "#10b981" : "#f43f5e",
                          }}
                        >
                          {log.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="text-xs flex items-center gap-1"
                          style={{ color: "var(--txt-4)", fontFamily: "'JetBrains Mono', monospace" }}
                        >
                          <Clock className="w-3 h-3" />
                          {log.sent_at ? new Date(log.sent_at).toLocaleDateString() : "—"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
        {expanded && logs.length === 0 && !loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass p-8 text-center"
            style={{ borderRadius: 20 }}
          >
            <p className="text-sm" style={{ color: "var(--txt-3)" }}>
              No notifications sent yet.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ==========================================
// الصفحة الرئيسية
// ==========================================
export default function TeacherDashboard() {
  const { user } = useUser();
  if (!user) return null;

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <motion.div {...fadeUp(0)}>
        <p
          className="text-xs uppercase tracking-widest mb-1"
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            color: "var(--txt-3)",
          }}
        >
          Teacher Panel
        </p>
        <h1
          className="text-3xl font-black"
          style={{
            fontFamily: "'Outfit', sans-serif",
            color: "var(--txt)",
            letterSpacing: "-0.03em",
          }}
        >
          Hey, <span className="text-grad-primary">{user.name.split(" ")[0]}</span>{" "}
          👩‍🏫
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--txt-2)" }}>
          Manage your courses and track student progress.
        </p>
      </motion.div>

      {/* Stats */}
      <motion.div {...fadeUp(0.08)} className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: BookOpen, label: "My Courses", value: MOCK_COURSES.length, grad: "var(--grad-primary)" },
          { icon: Users, label: "Total Students", value: "248", grad: "var(--grad-secondary)" },
          { icon: BarChart3, label: "Avg. Score", value: "78%", grad: "var(--grad-violet)" },
          { icon: Trophy, label: "Level", value: user.level, grad: "var(--grad-accent)" },
        ].map(({ icon: Icon, label, value, grad }, i) => (
          <motion.div
            key={i}
            whileHover={{ y: -4, scale: 1.02 }}
            className="glass-x p-5 flex flex-col gap-3"
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                background: grad,
                boxShadow: "0 6px 20px rgba(79,70,229,0.3)",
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

      {/* Courses */}
      <motion.div {...fadeUp(0.14)}>
        <h2
          className="text-lg font-black mb-4"
          style={{
            color: "var(--txt)",
            fontFamily: "'Outfit', sans-serif",
          }}
        >
          Your Courses
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {MOCK_COURSES.map((course) => (
            <motion.div
              key={course.id}
              whileHover={{ y: -3 }}
              className="glass-x p-4 flex gap-4 items-start"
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
                <p className="text-xs mt-0.5" style={{ color: "var(--txt-3)" }}>
                  {course.enrollmentCount.toLocaleString()} students • {course.rating}★
                </p>
                <div className="progress-track mt-2">
                  <div
                    className="progress-fill"
                    style={{ width: "65%", background: "var(--grad-primary)" }}
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Send Notifications */}
      <motion.div {...fadeUp(0.2)}>
        <h2
          className="text-lg font-black mb-4"
          style={{
            color: "var(--txt)",
            fontFamily: "'Outfit', sans-serif",
          }}
        >
          Send Notification
        </h2>
        <p
          className="text-sm mb-4"
          style={{ color: "var(--txt-3)" }}
        >
          Send email notifications to all students
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { type: "new_lesson", label: "📚 New Lesson", desc: "New lesson added" },
            { type: "new_content", label: "🆕 New Content", desc: "New content published" },
            { type: "platform_updates", label: "🔧 Update", desc: "Platform update" },
            { type: "weekly_summary", label: "📊 Summary", desc: "Weekly progress" },
          ].map(({ type, label, desc }) => (
            <NotificationButton key={type} type={type} label={label} desc={desc} />
          ))}
        </div>
      </motion.div>

      {/* Notification Logs */}
      <NotificationLogs />
    </div>
  );
}