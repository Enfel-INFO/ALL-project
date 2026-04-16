// src/components/dashboard/DashboardLayout.tsx
// UPDATED:
//   - Sidebar is always fixed — never scrolls with page
//   - Toggle button always shows ☰
//   - Smooth transition: single DOM tree, labels collapse with max-width (no layout shift)
//   - Collapsed state: same Lucide icons, perfectly centered (avatar stays 40px)
//   - SIDEBAR_THIN (76px) sized to fit 40px avatar + small padding

"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  BookOpen,
  Settings,
  Bell,
  LogOut,
  Sparkles,
  Zap,
  BarChart2,
} from "lucide-react";
import { GlassScene } from "../glass/GlassScene";
import { MagneticCursor } from "../effects/MagneticCursor";
import { ScrollProgress } from "../effects/ScrollProgress";
import AIChatbot from "./AIChatbot";
import { useUser } from "../../context/UserContext";
import { UserRole } from "../../types/dashboard";
import { ThemeToggle } from "../ui/ThemeToggle";

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: "Dashboard",  path: "/dashboard" },
  { icon: BookOpen,        label: "Courses",    path: "/dashboard/courses" },
  { icon: BarChart2,       label: "Progress",   path: "/dashboard/progress" },
  { icon: Settings,        label: "Settings",   path: "/dashboard/settings" },
];

const SIDEBAR_FULL = 260;
const SIDEBAR_THIN = 76;

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const pathname = usePathname();
  const router   = useRouter();
  const { user, setUser, loading } = useUser();

  const isLessonPage = pathname?.includes("/lesson/");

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

      <header
        style={{
          position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
          height: 64,
          background: "var(--gl-fill)",
          backdropFilter: "blur(60px) saturate(160%)",
          WebkitBackdropFilter: "blur(60px) saturate(160%)",
          borderBottom: "1px solid var(--gl-stroke)",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          paddingLeft: 16, paddingRight: 24,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{
              width: 40, height: 40, borderRadius: 10,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: "var(--gl-fill-md)", border: "1px solid var(--gl-stroke)",
              cursor: "pointer", fontSize: 20, lineHeight: 1,
            }}
            title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          >
            ☰
          </button>
          <Link href="/dashboard" style={{ fontSize: 20, fontWeight: 900, display: "flex", alignItems: "center", gap: 2, textDecoration: "none" }}>
            <span className="text-grad-primary">Engi</span>
            <span style={{ color: "var(--txt)" }}>Dev</span>
          </Link>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <ThemeToggle />
          <button className="relative" style={{
            width: 40, height: 40, borderRadius: 10,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: "var(--gl-fill-md)", border: "1px solid var(--gl-stroke)",
            cursor: "pointer",
          }}>
            <Bell style={{ width: 20, height: 20, color: "var(--txt)" }} />
            <span style={{ position: "absolute", top: 8, right: 8, width: 8, height: 8, borderRadius: "50%", background: "#f43f5e" }} />
          </button>
          <div className="hidden sm:flex items-center gap-3" style={{ borderLeft: "1px solid var(--gl-stroke)", paddingLeft: 12 }}>
            <div className="hidden md:block" style={{ textAlign: "right" }}>
              <p style={{ fontSize: 12, color: "var(--txt-3)", margin: 0 }}>Level {user.level}</p>
              <p style={{ fontSize: 14, fontWeight: 700, color: "var(--txt)", margin: 0 }}>{user.name}</p>
            </div>
            <img src={user.avatar} alt="Avatar" style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover", border: "2px solid rgba(79,70,229,0.4)" }} />
          </div>
        </div>
      </header>

      <aside
        style={{
          position: "fixed",
          top: 64,
          left: 0,
          width: sidebarOpen ? SIDEBAR_FULL : SIDEBAR_THIN,
          height: "calc(100vh - 64px)",
          zIndex: 40,
          background: "var(--gl-fill)",
          backdropFilter: "blur(60px) saturate(160%)",
          WebkitBackdropFilter: "blur(60px) saturate(160%)",
          borderRight: "1px solid var(--gl-stroke)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          transition: "width 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        {/* User section */}
        <div
          style={{
            margin: sidebarOpen ? 12 : 8,
            padding: sidebarOpen ? 12 : 10,
            borderRadius: 12,
            display: "flex",
            alignItems: "center",
            gap: sidebarOpen ? 12 : 0,
            background: "var(--gl-fill-md)",
            border: "1px solid var(--gl-stroke)",
            flexShrink: 0,
            justifyContent: sidebarOpen ? "flex-start" : "center",
            overflow: "hidden",
            transition: "margin 0.3s cubic-bezier(0.4,0,0.2,1), padding 0.3s cubic-bezier(0.4,0,0.2,1), gap 0.3s cubic-bezier(0.4,0,0.2,1), justify-content 0.3s",
          }}
        >
          <img
            src={user.avatar}
            alt=""
            style={{
              width: 40,
              height: 40,
              borderRadius: "50%",
              objectFit: "cover",
              border: "2px solid rgba(79,70,229,0.4)",
              flexShrink: 0,
            }}
          />
          <div
            style={{
              maxWidth: sidebarOpen ? 160 : 0,
              opacity: sidebarOpen ? 1 : 0,
              whiteSpace: "nowrap",
              overflow: "hidden",
              transition: "max-width 0.3s cubic-bezier(0.4,0,0.2,1), opacity 0.15s ease",
            }}
          >
            <p style={{ fontWeight: 700, fontSize: 14, color: "var(--txt)", margin: 0, overflow: "hidden", textOverflow: "ellipsis" }}>
              {user.name}
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
              <Zap style={{ width: 14, height: 14, color: "#fbbf24", flexShrink: 0 }} />
              <span style={{ fontSize: 12, color: "var(--txt-3)" }}>{user.streak} day streak</span>
            </div>
          </div>
        </div>

        {/* Nav items */}
        <nav style={{ flex: 1, overflowY: "auto", overflowX: "hidden", padding: "0 12px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {navItems.map(({ icon: Icon, label, path }) => {
              const active = pathname === path || (path !== "/dashboard" && pathname.startsWith(path));
              return (
                <Link key={label} href={path} style={{ textDecoration: "none" }}>
                  <motion.div
                    whileHover={{ x: sidebarOpen ? 4 : 0, scale: sidebarOpen ? 1 : 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: sidebarOpen ? 12 : 0,
                      padding: sidebarOpen ? "12px 16px" : "12px 18px",
                      borderRadius: 12,
                      cursor: "pointer",
                      background: active ? "rgba(79,70,229,0.15)" : "transparent",
                      border: active ? "1px solid rgba(79,70,229,0.25)" : "1px solid transparent",
                      color: active ? "#818cf8" : "var(--txt-2)",
                      justifyContent: sidebarOpen ? "flex-start" : "center",
                      transition: "background 0.15s, border 0.15s, gap 0.3s cubic-bezier(0.4,0,0.2,1), padding 0.3s cubic-bezier(0.4,0,0.2,1), justify-content 0.3s",
                    }}
                  >
                    <Icon style={{ width: 20, height: 20, flexShrink: 0 }} />
                    <span
                      style={{
                        fontSize: 14, fontWeight: 600,
                        maxWidth: sidebarOpen ? 180 : 0,
                        opacity: sidebarOpen ? 1 : 0,
                        whiteSpace: "nowrap", overflow: "hidden",
                        transition: "max-width 0.3s cubic-bezier(0.4,0,0.2,1), opacity 0.15s ease",
                        pointerEvents: sidebarOpen ? "auto" : "none",
                      }}
                    >
                      {label}
                    </span>
                  </motion.div>
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Logout */}
        <div style={{ padding: 12, flexShrink: 0 }}>
          <button
            onClick={handleLogout}
            title="Sign Out"
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              gap: sidebarOpen ? 12 : 0,
              padding: sidebarOpen ? "12px 16px" : "12px 18px",
              borderRadius: 12,
              cursor: "pointer",
              color: "var(--txt-2)",
              background: "transparent",
              border: "none",
              justifyContent: sidebarOpen ? "flex-start" : "center",
              transition: "background 0.15s, gap 0.3s cubic-bezier(0.4,0,0.2,1), padding 0.3s cubic-bezier(0.4,0,0.2,1), justify-content 0.3s",
            }}
            onMouseEnter={e => (e.currentTarget.style.background = "var(--gl-fill-md)")}
            onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
          >
            <LogOut style={{ width: 20, height: 20, flexShrink: 0 }} />
            <span
              style={{
                fontSize: 14, fontWeight: 600,
                maxWidth: sidebarOpen ? 180 : 0,
                opacity: sidebarOpen ? 1 : 0,
                whiteSpace: "nowrap", overflow: "hidden",
                transition: "max-width 0.3s cubic-bezier(0.4,0,0.2,1), opacity 0.15s ease",
                pointerEvents: sidebarOpen ? "auto" : "none",
              }}
            >
              Sign Out
            </span>
          </button>
        </div>
      </aside>

      <main
        style={{
          marginTop: 64,
          marginLeft: sidebarOpen ? SIDEBAR_FULL : SIDEBAR_THIN,
          minHeight: "calc(100vh - 64px)",
          transition: "margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        <div style={{ padding: "24px 32px", maxWidth: 1280, margin: "0 auto" }}>
          {children}
        </div>
      </main>

      <AIChatbot />
    </>
  );
}