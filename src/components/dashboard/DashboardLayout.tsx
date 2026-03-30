// src/components/dashboard/DashboardLayout.tsx
"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  BookOpen,
  Trophy,
  Settings,
  Bell,
  Menu,
  LogOut,
  Sparkles,
  ChevronRight,
  Zap,
  X,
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

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);
  const pathname = usePathname();
  const router = useRouter();
  const { user, setUser, loading } = useUser();

  const isLessonPage = pathname?.includes("/lesson/");

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 1024);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg-base)" }}>
        <div className="w-10 h-10 rounded-full border-4 animate-spin"
          style={{ borderColor: "var(--gl-stroke)", borderTopColor: "#6366f1" }} />
      </div>
    );
  }

  if (!user) return null;

  // Lesson page: no chrome
  if (isLessonPage) {
    return (
      <>
        <GlassScene />
        <MagneticCursor />
        <ScrollProgress />
        <div className="relative z-10 min-h-screen">{children}</div>
        <AIChatbot />
      </>
    );
  }

  const navItems =
    user.role === UserRole.TEACHER
      ? [
          NAV_ITEMS[0],
          { icon: Sparkles, label: "Manage Courses", path: "/dashboard/teacher" },
          ...NAV_ITEMS.slice(1),
        ]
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

      <div className="min-h-screen flex flex-col">

        {/* ── TOP NAVBAR ── */}
        <header
          className="h-16 flex items-center justify-between px-4 lg:px-6 flex-shrink-0"
          style={{
            position: "sticky",
            top: 0,
            zIndex: 50,
            /* ✅ var(--gl-fill): dark=rgba(255,255,255,0.06) · light=rgba(255,255,255,0.38) */
            background: "var(--gl-fill)",
            backdropFilter: "blur(60px) saturate(160%)",
            WebkitBackdropFilter: "blur(60px) saturate(160%)",
            borderBottom: "1px solid var(--gl-stroke)",
          }}
        >
          {/* Left */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden w-10 h-10 rounded-xl flex items-center justify-center btn-glass"
            >
              {sidebarOpen
                ? <X    className="w-5 h-5" style={{ color: "var(--txt)" }} />
                : <Menu className="w-5 h-5" style={{ color: "var(--txt)" }} />}
            </button>

            <Link href="/dashboard" className="text-xl font-black flex items-center gap-0.5">
              <span className="text-grad-primary">Engi</span>
              <span style={{ color: "var(--txt)" }}>Dev</span>
            </Link>
          </div>

          {/* Right */}
          <div className="flex items-center gap-3">
            <ThemeToggle />

            <button
              className="btn-glass relative w-10 h-10 rounded-xl flex items-center justify-center"
            >
              <Bell className="w-5 h-5" style={{ color: "var(--txt)" }} />
              <span
                className="absolute top-2 right-2 w-2 h-2 rounded-full"
                style={{ background: "#f43f5e" }}
              />
            </button>

            <div
              className="hidden sm:flex items-center gap-3 pl-3"
              style={{ borderLeft: "1px solid var(--gl-stroke)" }}
            >
              <div className="text-right hidden md:block">
                <p className="text-xs" style={{ color: "var(--txt-3)" }}>
                  Level {user.level}
                </p>
                <p className="text-sm font-bold" style={{ color: "var(--txt)" }}>
                  {user.name}
                </p>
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

        {/* ── BODY ── */}
        <div className="flex-1 flex overflow-hidden relative">

          {/* Mobile overlay */}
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
            className="flex flex-col flex-shrink-0 fixed lg:static inset-y-0 left-0 z-40 transition-transform duration-300"
            style={{
              width: 280,
              top: 0,
              transform: isDesktop
                ? "translateX(0)"
                : sidebarOpen ? "translateX(0)" : "translateX(-100%)",
              /* ✅ var(--gl-fill): dark=rgba(255,255,255,0.06) · light=rgba(255,255,255,0.38) */
              background: "var(--gl-fill)",
              backdropFilter: "blur(60px) saturate(160%)",
              WebkitBackdropFilter: "blur(60px) saturate(160%)",
              borderRight: "1px solid var(--gl-stroke)",
            }}
          >
            {/* User card */}
            <div
              className="m-4 p-4 rounded-xl flex items-center gap-3"
              style={{
                background: "var(--gl-fill-md)",
                border: "1px solid var(--gl-stroke)",
              }}
            >
              <img
                src={user.avatar}
                alt=""
                className="w-11 h-11 rounded-full object-cover"
                style={{ border: "2px solid rgba(79,70,229,0.4)" }}
              />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm truncate" style={{ color: "var(--txt)" }}>
                  {user.name}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <Zap className="w-3.5 h-3.5" style={{ color: "#fbbf24" }} />
                  <span className="text-xs" style={{ color: "var(--txt-3)" }}>
                    {user.streak} day streak
                  </span>
                </div>
              </div>
            </div>

            {/* Nav */}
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
                        background: active ? "rgba(79,70,229,0.15)" : "transparent",
                        border: active
                          ? "1px solid rgba(79,70,229,0.25)"
                          : "1px solid transparent",
                        color: active ? "#818cf8" : "var(--txt-2)",
                        transition: "all 0.15s",
                      }}
                    >
                      <Icon className="w-5 h-5 flex-shrink-0" />
                      <span className="text-sm font-semibold">{label}</span>
                      {active && (
                        <ChevronRight className="w-4 h-4 ml-auto flex-shrink-0" />
                      )}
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
                style={{ color: "var(--txt-2)" }}
                onMouseEnter={e => (e.currentTarget.style.background = "var(--gl-fill-md)")}
                onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
              >
                <LogOut className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm font-semibold">Sign Out</span>
              </button>
            </div>
          </aside>

          {/* ── MAIN ── */}
          <main className="flex-1 overflow-y-auto min-w-0">
            <div className="p-6 lg:p-8 max-w-7xl">{children}</div>
          </main>
        </div>
      </div>

      <AIChatbot />
    </>
  );
}