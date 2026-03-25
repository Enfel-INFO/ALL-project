"use client";
// src/components/dashboard/DashboardLayout.tsx
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, BookOpen, Trophy, Settings,
  Bell, Menu, LogOut, Sparkles, ChevronRight, Zap, X,
} from "lucide-react";
import { GlassScene } from "../glass/GlassScene";
import { MagneticCursor } from "../effects/MagneticCursor";
import { ScrollProgress } from "../effects/ScrollProgress";
import AIChatbot from "./AIChatbot";
import { useUser } from "../../context/UserContext";
import { UserRole } from "../../types/dashboard";
import { ThemeToggle } from "../ui/ThemeToggle";

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
  { icon: BookOpen, label: "Courses", path: "/dashboard/courses" },
  { icon: Trophy, label: "Progress", path: "/dashboard/progress" },
  { icon: Settings, label: "Settings", path: "/dashboard/settings" },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);
  const pathname = usePathname();
  const router = useRouter();
  const { user, setUser, loading } = useUser();

  // Detect if we're on a lesson page
  const isLessonPage = pathname?.includes("/lesson/");

  // Detect desktop breakpoint
  useEffect(() => {
    const checkDesktop = () => setIsDesktop(window.innerWidth >= 1024);
    checkDesktop();
    window.addEventListener("resize", checkDesktop);
    return () => window.removeEventListener("resize", checkDesktop);
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }}>
        <div className="w-10 h-10 rounded-full border-4 border-indigo-500/30 border-t-indigo-500 animate-spin" />
      </div>
    );
  }

  // Redirect if no user
  if (!user) {
    router.push("/login");
    return null;
  }

  // ── LESSON VIEW: Skip dashboard chrome entirely ──
  if (isLessonPage) {
    return (
      <>
        <GlassScene />
        <MagneticCursor />
        <ScrollProgress />
        <div className="relative z-10 min-h-screen">
          {children}
        </div>
        <AIChatbot />
      </>
    );
  }

  // ── DASHBOARD VIEW ──
  const navItems =
    user.role === UserRole.TEACHER
      ? [NAV_ITEMS[0], { icon: Sparkles, label: "Manage Courses", path: "/dashboard/teacher" }, ...NAV_ITEMS.slice(1)]
      : NAV_ITEMS;

  const handleLogout = () => {
    setUser(null);
    router.push("/login");
  };

  return (
    <>
      <GlassScene />
      <MagneticCursor />
      <ScrollProgress />

      {/* Full container with flexbox */}
      <div className="min-h-screen flex flex-col">
        
        {/* ── TOP NAVBAR (fixed at top) ── */}
        <header
          className="h-16 flex items-center justify-between px-4 lg:px-6 flex-shrink-0"
          style={{
            position: "sticky",
            top: 0,
            zIndex: 50,
            background: "rgba(255,255,255,0.06)",
            backdropFilter: "blur(30px)",
            borderBottom: "1px solid var(--stroke)",
          }}>
          
          {/* Left side */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "rgba(255,255,255,0.08)", border: "1px solid var(--stroke)" }}>
              {sidebarOpen ? (
                <X className="w-5 h-5" style={{ color: "var(--txt)" }} />
              ) : (
                <Menu className="w-5 h-5" style={{ color: "var(--txt)" }} />
              )}
            </button>
            
            <Link href="/dashboard" className="text-xl font-black flex items-center gap-0.5">
              <span style={{ background: "var(--grad-p)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                Engi
              </span>
              <span style={{ color: "var(--txt)" }}>Dev</span>
            </Link>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            <ThemeToggle />
            
            <button className="relative w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "rgba(255,255,255,0.08)", border: "1px solid var(--stroke)" }}>
              <Bell className="w-5 h-5" style={{ color: "var(--txt)" }} />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full" style={{ background: "#f43f5e" }} />
            </button>
            
            <div className="hidden sm:flex items-center gap-3 pl-3" style={{ borderLeft: "1px solid var(--stroke)" }}>
              <div className="text-right hidden md:block">
                <p className="text-xs" style={{ color: "var(--txt3)" }}>Level {user.level}</p>
                <p className="text-sm font-bold" style={{ color: "var(--txt)" }}>{user.name}</p>
              </div>
              <img
                src={user.avatar}
                alt="Avatar"
                className="w-10 h-10 rounded-full object-cover"
                style={{ border: "2px solid rgba(79,70,229,0.4)" }}
              />
            </div>
          </div>
        </header>

        {/* ── BODY: Sidebar + Main ── */}
        <div className="flex-1 flex overflow-hidden relative">
          
          {/* Mobile Overlay */}
          <AnimatePresence>
            {sidebarOpen && !isDesktop && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-30 lg:hidden"
                style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}
                onClick={() => setSidebarOpen(false)}
              />
            )}
          </AnimatePresence>

          {/* ── SIDEBAR ── */}
          <aside
            className={`
              flex flex-col flex-shrink-0
              fixed lg:static inset-y-0 left-0 z-40
              transition-transform duration-300
            `}
            style={{
              width: 280,
              top: 0,
              transform: isDesktop ? "translateX(0)" : sidebarOpen ? "translateX(0)" : "translateX(-100%)",
              background: "rgba(0,0,0,0.3)",
              borderRight: "1px solid var(--stroke)",
            }}>
            
            {/* User Card */}
            <div
              className="m-4 p-4 rounded-xl flex items-center gap-3"
              style={{ background: "rgba(255,255,255,0.06)", border: "1px solid var(--stroke)" }}>
              <img
                src={user.avatar}
                alt=""
                className="w-11 h-11 rounded-full object-cover"
                style={{ border: "2px solid rgba(79,70,229,0.4)" }}
              />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm truncate" style={{ color: "var(--txt)" }}>{user.name}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <Zap className="w-3.5 h-3.5" style={{ color: "#fbbf24" }} />
                  <span className="text-xs" style={{ color: "var(--txt3)" }}>{user.streak} day streak</span>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto px-3 space-y-1">
              {navItems.map(({ icon: Icon, label, path }) => {
                const active =
                  pathname === path ||
                  (path !== "/dashboard" && pathname.startsWith(path));
                return (
                  <Link key={label} href={path} onClick={() => setSidebarOpen(false)}>
                    <motion.div
                      whileHover={{ x: 4 }}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer"
                      style={{
                        background: active ? "rgba(79,70,229,0.2)" : "transparent",
                        border: active ? "1px solid rgba(79,70,229,0.3)" : "1px solid transparent",
                        color: active ? "#818cf8" : "var(--txt2)",
                        transition: "all 0.15s",
                      }}>
                      <Icon className="w-5 h-5 flex-shrink-0" />
                      <span className="text-sm font-semibold">{label}</span>
                      {active && <ChevronRight className="w-4 h-4 ml-auto flex-shrink-0" />}
                    </motion.div>
                  </Link>
                );
              })}
            </nav>

            {/* Logout */}
            <div className="p-3">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors"
                style={{ color: "var(--txt2)" }}>
                <LogOut className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm font-semibold">Sign Out</span>
              </button>
            </div>
          </aside>

          {/* ── MAIN CONTENT ── */}
          <main className="flex-1 overflow-y-auto min-w-0">
            <div className="p-6 lg:p-8 max-w-7xl">
              {children}
            </div>
          </main>
        </div>
      </div>

      <AIChatbot />
    </>
  );
}