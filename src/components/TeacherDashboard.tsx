// src/pages/TeacherDashboard.tsx
import { motion } from "framer-motion";
import { useUser } from "../context/UserContext";
import { BookOpen, LayoutDashboard, Trophy, Zap } from "lucide-react";
import { MOCK_COURSES } from "../dashboard/constants";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay },
});

export default function TeacherDashboard() {
  const { user } = useUser();

  if (!user) return <p>Loading...</p>;

  const inProgress = MOCK_COURSES.filter((c) => (c.progress ?? 0) > 0);
  const allCourses = MOCK_COURSES;

  return (
    <div className="space-y-8 pb-12">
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
            <span className="text-grad-primary">{user.name.split(" ")[0]}</span>{" "}
            👋
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--txt-2)" }}>
            You're on a {user.streak}-day streak. Keep it up!
          </p>
        </div>
      </motion.div>

      {/* Example stat cards */}
      <motion.div
        {...fadeUp(0.08)}
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        {[
          { icon: Zap, label: "Level", value: user.level },
          { icon: Trophy, label: "Courses", value: allCourses.length },
          { icon: BookOpen, label: "Active Lessons", value: inProgress.length },
        ].map(({ icon: Icon, label, value }, i) => (
          <motion.div
            key={i}
            whileHover={{ y: -4, scale: 1.02 }}
            className="glass-x p-5 flex flex-col gap-3"
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-grad-primary">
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

      {/* You can continue building your TeacherDashboard UI here */}
    </div>
  );
}
