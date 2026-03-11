"use client";
// src/components/dashboard/DashboardLayout.tsx
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, BookOpen, Trophy, Settings,
  Bell, Menu, LogOut, Sparkles, ChevronRight, Zap,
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
  { icon: BookOpen,        label: "Courses",   path: "/dashboard/courses" },
  { icon: Trophy,          label: "Progress",  path: "/dashboard/progress" },
  { icon: Settings,        label: "Settings",  path: "/dashboard/settings" },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, setUser, loading } = useUser();

  // Detect desktop breakpoint on client only
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    setIsDesktop(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Wait for localStorage to be read before deciding to redirect
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-4 border-indigo-500/30 border-t-indigo-500 animate-spin" />
      </div>
    );
  }

  // Now safe to redirect — we know for sure there's no user
  if (!user) {
    router.push("/login");
    return null;
  }

  const navItems =
    user.role === UserRole.TEACHER
      ? [NAV_ITEMS[0], { icon: Sparkles, label: "Manage Courses", path: "/dashboard/teacher" }, ...NAV_ITEMS.slice(1)]
      : NAV_ITEMS;

  const handleLogout = () => {
    setUser(null);
    router.push("/login");
  };

  const sidebarVisible = isDesktop || sidebarOpen;

  return (
    <>
      <GlassScene />
      <MagneticCursor />
      <ScrollProgress />
      <div className="relative z-10 min-h-screen">

        {/* ── NAVBAR ── */}
        <header className="glass-x fixed top-0 left-0 right-0 h-16 z-50 flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="btn-glass lg:hidden"
              style={{ padding: "8px 10px" }}
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link href="/" className="text-xl font-black">
              <span className="text-grad-primary">Engi</span>
              <span style={{ color: "var(--txt)" }}>Dev</span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button className="relative btn-glass" style={{ padding: "8px 10px" }}>
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-pink-500" />
            </button>
            <div className="hidden sm:flex items-center gap-3 pl-3 border-l border-[var(--gl-stroke)]">
              <div className="text-right hidden md:block">
                <p className="text-xs text-[var(--txt-3)]">Level {user.level}</p>
                <p className="text-sm font-bold text-[var(--txt)]">{user.name}</p>
              </div>
              <img
                src={user.avatar}
                alt="Avatar"
                className="w-9 h-9 rounded-full object-cover border-2 border-indigo-500/40"
              />
            </div>
          </div>
        </header>

        {/* ── MOBILE OVERLAY ── */}
        <AnimatePresence>
          {sidebarOpen && !isDesktop && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
              onClick={() => setSidebarOpen(false)}
            />
          )}
        </AnimatePresence>

        {/* ── SIDEBAR ── */}
        <aside
          className="glass-x fixed top-16 left-0 bottom-0 w-64 z-40 flex flex-col p-5 transition-transform duration-300"
          style={{ transform: sidebarVisible ? "translateX(0)" : "translateX(-100%)" }}
        >
          {/* User card */}
          <div className="glass p-4 mb-6 flex items-center gap-3">
            <img
              src={user.avatar}
              alt=""
              className="w-10 h-10 rounded-full object-cover border-2 border-indigo-500/40"
            />
            <div>
              <p className="font-bold text-sm text-[var(--txt)]">{user.name}</p>
              <div className="flex items-center gap-1 mt-1">
                <Zap className="w-3 h-3 text-yellow-400" />
                <span className="text-xs text-[var(--txt-3)]">{user.streak} day streak</span>
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 space-y-1">
            {navItems.map(({ icon: Icon, label, path }) => {
              const active =
                pathname === path ||
                (path !== "/dashboard" && pathname.startsWith(path));
              return (
                <Link key={label} href={path} onClick={() => setSidebarOpen(false)}>
                  <motion.div
                    whileHover={{ x: 3 }}
                    className="flex items-center gap-3 px-4 py-3 rounded-2xl transition-all"
                    style={{
                      background: active ? "rgba(79,70,229,0.2)" : "transparent",
                      border: active ? "1px solid rgba(79,70,229,0.3)" : "1px solid transparent",
                      color: active ? "#818cf8" : "var(--txt-2)",
                    }}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-sm font-semibold">{label}</span>
                    {active && <ChevronRight className="w-4 h-4 ml-auto" />}
                  </motion.div>
                </Link>
              );
            })}
          </nav>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-2xl transition-all text-[var(--txt-2)] hover:text-rose-500"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm font-semibold">Sign Out</span>
          </button>
        </aside>

        {/* ── MAIN ── */}
        <main
          className="pt-16 min-h-screen transition-all duration-300"
          style={{ paddingLeft: isDesktop ? "16rem" : "0" }}
        >
          <div className="p-6 md:p-8 max-w-7xl mx-auto">
            {children}
          </div>
        </main>

        <AIChatbot />
      </div>
    </>
  );
}