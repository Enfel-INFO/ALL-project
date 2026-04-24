// src/components/dashboard/DashboardLayout.tsx
// UPDATED:
//   - Sidebar is always fixed — never scrolls with page
//   - Toggle button always shows ☰
//   - Smooth transition: single DOM tree, labels collapse with max-width (no layout shift)
//   - Collapsed state: same Lucide icons, perfectly centered (avatar stays 40px)
//   - SIDEBAR_THIN (76px) sized to fit 40px avatar + small padding
//   - BUG FIX: NO visibility:hidden — loading overlay covers content during load only
//   - BUG FIX: hasHadUserRef prevents login redirect during flicker
//   - BUG FIX: sessionStorage for independent tab sessions
//   - ADDED: Assessments, Leaderboard, Ratings, Students nav items with dropdowns

"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  BookOpen,
  Settings,
  LogOut,
  Sparkles,
  Zap,
  BarChart2,
  FileText,
  Users,
  Trophy,
  Star,
  ChevronDown,
    UserCircle, // 👈 زيديها هنا
  Plus,
  Flame,
  Award,
  GraduationCap,
  Bookmark,
  AlertTriangle,
} from "lucide-react";
import { GlassScene } from "../glass/GlassScene";
import { ChevronRight } from "lucide-react";
import { MagneticCursor } from "../effects/MagneticCursor";
import { ScrollProgress } from "../effects/ScrollProgress";
import AIChatbot from "./AIChatbot";
import { useUser } from "../../context/UserContext";
import { UserRole } from "../../types/dashboard";
import { ThemeToggle } from "../ui/ThemeToggle";
import NotificationBell from "../notifications/NotificationBell";

interface NavItem {
  icon: React.ComponentType<{
    style?: React.CSSProperties;
    className?: string;
  }>;
  label: string;
  path: string;
  children?: { label: string; path: string }[];
}

const SIDEBAR_FULL = 260;
const SIDEBAR_THIN = 76;

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
 
  const [sidebarOpen, setSidebarOpen] = useState(
  typeof window !== "undefined" ? window.innerWidth >= 1024 : true
);
  const [isDesktop, setIsDesktop] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const pathname = usePathname();
  const router = useRouter();
  const { user, setUser, loading } = useUser();

  const isLessonPage = pathname?.includes("/lesson/");

  // ============================================
  // BUG FIX: hasBeenReadyRef prevents the loading
  // overlay from EVER re-appearing once dismissed.
  // No "visibility:hidden" is used on content —
  // the overlay covers content during load, then
  // goes away forever. Content is ALWAYS visible.
  // ============================================
  const isReady = !loading && !!user;

  // Once the user has been ready, lock the overlay off forever
  // (prevents spinner from re-appearing on useUser flicker)
  const hasBeenReadyRef = useRef(false);
  if (isReady) hasBeenReadyRef.current = true;
  const hideOverlay = isReady || hasBeenReadyRef.current;

  // Track if we've EVER had a valid user (prevents redirect during flicker)
  const hasHadUserRef = useRef(false);
  useEffect(() => {
    if (user) {
      hasHadUserRef.current = true;
    }
  }, [user]);

  // Only redirect to login if we finished loading AND never had a user
 useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    setIsDesktop(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  

  // Build nav items based on role
  const navItems: NavItem[] =
    user?.role === UserRole.TEACHER
      ? [
        {
  icon: UserCircle,
  label: "My Profile",
  path: "/teacher-profile",
},
          {
            icon: LayoutDashboard,
            label: "Dashboard",
            path: "/dashboard/teacher",
          },
          {
            icon: BookOpen,
            label: "Courses",
            path: "/dashboard/teacher/courses",
            children: [
              { label: "My Courses", path: "/dashboard/teacher/courses" },
              {
                label: "Create Course",
                path: "/dashboard/teacher/courses/create",
              },
            ],
          },
          {
            icon: FileText,
            label: "Assessments",
            path: "/dashboard/teacher/assessments",
            children: [
              {
                label: "My Assessments",
                path: "/dashboard/teacher/assessments",
              },
              {
                label: "Create Assessment",
                path: "/dashboard/teacher/assessments/create",
              },
            ],
          },
          {
            icon: Users,
            label: "Students",
            path: "/dashboard/teacher/students",
          },
          {
            icon: Trophy,
            label: "Leaderboard",
            path: "/dashboard/teacher/leaderboard",
          },
          {
            icon: BarChart2,
            label: "Analytics",
            path: "/dashboard/teacher/analytics",
          },
          { icon: Star, label: "Ratings", path: "/dashboard/teacher/ratings" },
          {
            icon: GraduationCap,
            label: "Certificates",
            path: "/dashboard/certificates",
          },
          {
            icon: AlertTriangle,
            label: "Remedial",
            path: "/dashboard/remedial",
          },
          {
            icon: Settings,
            label: "Settings",
            path: "/dashboard/teacher/settings",
          },
        ]
      : [
        { icon: UserCircle, label: "My Profile", path: "/profile" },

          { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
          { icon: BookOpen, label: "My Courses", path: "/dashboard/courses" },
          { icon: FileText, label: "Assessments", path: "/dashboard/quiz" },
          { icon: Flame, label: "Streaks", path: "/dashboard/achievements" },
          {
            icon: Award,
            label: "Achievements",
            path: "/dashboard/achievements",
          },
          {
            icon: GraduationCap,
            label: "Certificates",
            path: "/dashboard/certificates",
          },
          { icon: Bookmark, label: "Bookmarks", path: "/dashboard/bookmarks" },
          {
            icon: AlertTriangle,
            label: "Remedial",
            path: "/dashboard/remedial",
          },
          {
            icon: Trophy,
            label: "Leaderboard",
            path: "/dashboard/leaderboard",
          },
          { icon: Star, label: "Ratings", path: "/dashboard/leaderboard" },
          { icon: Settings, label: "Settings", path: "/dashboard/settings" },
        ];

  // Lesson page: separate layout, only when user is ready
  if (isReady && isLessonPage) {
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

  const handleLogout = () => {
    sessionStorage.removeItem("user");
    setUser(null);
    router.push("/login");
  };

  const isActive = (item: NavItem) =>
    item.children
      ? item.children.some((child) => pathname === child.path)
      : pathname === item.path;

  const isChildActive = (childPath: string) => pathname === childPath;

  return (
    <>
      <GlassScene />
      <MagneticCursor />
      <ScrollProgress />
      {sidebarOpen && isMobile && (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm"
    onClick={() => setSidebarOpen(false)}
  />
)}

      {/* ============================================ */}
      {/* LOADING OVERLAY — only shows BEFORE first    */}
      {/* ready. Never re-appears after content shown. */}
      {/* ============================================ */}
      {!hideOverlay && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center"
          style={{ background: "var(--bg-base, var(--gl-fill, #0a0a1a))" }}
        >
          <div
            className="w-10 h-10 rounded-full border-4 animate-spin"
            style={{
              borderColor: "var(--gl-stroke)",
              borderTopColor: "#6366f1",
            }}
          />
        </div>
      )}

      {/* ============================================ */}
      {/* ACTUAL CONTENT — always mounted & visible.   */}
      {/* NO visibility:hidden ever used.              */}
      {/* The loading overlay above covers content     */}
      {/* during load — that's all we need.            */}
      {/* ============================================ */}
      <div>
        <header
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            zIndex: 50,
            height: 64,
            background: "var(--gl-fill)",
            backdropFilter: "blur(60px) saturate(160%)",
            WebkitBackdropFilter: "blur(60px) saturate(160%)",
            borderBottom: "1px solid var(--gl-stroke)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingLeft: 16,
            paddingRight: 24,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "var(--gl-fill-md)",
                border: "1px solid var(--gl-stroke)",
                cursor: "pointer",
                fontSize: 20,
                lineHeight: 1,
              }}
              title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            >
              ☰
            </button>
            <Link
              href="/dashboard"
              style={{
                fontSize: 20,
                fontWeight: 900,
                display: "flex",
                alignItems: "center",
                gap: 2,
                textDecoration: "none",
              }}
            >
              <span className="text-grad-primary">Engi</span>
              <span style={{ color: "var(--txt)" }}>Dev</span>
            </Link>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <ThemeToggle />
           <div style={{ position: "relative" }}>
  <NotificationBell />
  <span style={{
    position: "absolute",
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: "50%",
    background: "#ec4899"
  }} />
</div>
            <div
              className="hidden sm:flex items-center gap-3"
              style={{
                borderLeft: "1px solid var(--gl-stroke)",
                paddingLeft: 12,
              }}
            >
              <div className="hidden md:block" style={{ textAlign: "right" }}>
                <p style={{ fontSize: 12, color: "var(--txt-3)", margin: 0 }}>
                  Level {user?.level}
                </p>
                <p
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: "var(--txt)",
                    margin: 0,
                  }}
                >
                  {user?.name}
                </p>
              </div>
              <img
                src={user?.avatar}
                alt="Avatar"
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "2px solid rgba(79,70,229,0.4)",
                }}
              />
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
              transition:
                "margin 0.3s cubic-bezier(0.4,0,0.2,1), padding 0.3s cubic-bezier(0.4,0,0.2,1), gap 0.3s cubic-bezier(0.4,0,0.2,1), justify-content 0.3s",
            }}
          >
            <img
              src={user?.avatar}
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
                transition:
                  "max-width 0.3s cubic-bezier(0.4,0,0.2,1), opacity 0.15s ease",
              }}
            >
              <p
                style={{
                  fontWeight: 700,
                  fontSize: 14,
                  color: "var(--txt)",
                  margin: 0,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {user?.name}
              </p>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  marginTop: 2,
                }}
              >
                <Zap
                  style={{
                    width: 14,
                    height: 14,
                    color: "#fbbf24",
                    flexShrink: 0,
                  }}
                />
                <span style={{ fontSize: 12, color: "var(--txt-3)" }}>
                  {user?.streak} day streak
                </span>
              </div>
            </div>
          </div>

          {/* Nav items */}
          <nav
            style={{
              flex: 1,
              overflowY: "auto",
              overflowX: "hidden",
              padding: "0 12px",
            }}
            
          >
            
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item);
                const hasChildren = item.children && item.children.length > 0;
                const isDropdownOpen = openDropdown === item.label;

                // If item has children, render a dropdown toggle
                if (hasChildren && sidebarOpen) {
                  return (
                    <div key={item.label}>
                      <motion.div
                        whileHover={{ x: 4 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() =>
                          setOpenDropdown(isDropdownOpen ? null : item.label)
                        }
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                          padding: "12px 16px",
                          borderRadius: 12,
                          cursor: "pointer",
                          background: active
                            ? "rgba(79,70,229,0.15)"
                            : "transparent",
                          border: active
                            ? "1px solid rgba(79,70,229,0.25)"
                            : "1px solid transparent",
                          color: active ? "#818cf8" : "var(--txt-2)",
                          justifyContent: "flex-start",
                          transition: "background 0.15s, border 0.15s",
                        }}
                      >
                        <Icon
                          style={{ width: 20, height: 20, flexShrink: 0 }}
                        

                        />
                        <span
                          style={{ fontSize: 14, fontWeight: 600, flex: 1 }}
                        >
                          {item.label}
                        </span>
                        <ChevronDown
                          style={{
                            width: 16,
                            height: 16,
                            transition: "transform 0.2s",
                            transform: isDropdownOpen
                              ? "rotate(180deg)"
                              : "rotate(0)",
                          }}
                        />
                      </motion.div>

                      {/* Dropdown children */}
                      {isDropdownOpen && (
                        <div
                          style={{
                            paddingLeft: 32,
                            marginTop: 4,
                            display: "flex",
                            flexDirection: "column",
                            gap: 2,
                          }}
                        >
                          {item.children!.map((child) => (
                            <Link
                              key={child.path}
                              href={child.path}
                              style={{
                                padding: "8px 12px",
                                borderRadius: 8,
                                fontSize: 13,
                                textDecoration: "none",
                                fontWeight: 500,
                                background: isChildActive(child.path)
                                  ? "rgba(79,70,229,0.1)"
                                  : "transparent",
                                color: isChildActive(child.path)
                                  ? "#818cf8"
                                  : "var(--txt-3)",
                                transition: "all 0.15s",
                                display: "block",
                              }}
                            >
                              {child.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                // If sidebar is collapsed and item has children, just link to parent path
                // If no children, normal link
                return (
                  <Link
                    key={item.label}
                    href={item.path}
                    style={{ textDecoration: "none" }}
                  >
                    <motion.div
                      whileHover={{
                        x: sidebarOpen ? 4 : 0,
                        scale: sidebarOpen ? 1 : 1.05,
                      }}
                      whileTap={{ scale: 0.95 }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: sidebarOpen ? 12 : 0,
                        padding: sidebarOpen ? "12px 16px" : "12px 18px",
                        borderRadius: 12,
                        cursor: "pointer",
                        background: active
                          ? "rgba(79,70,229,0.15)"
                          : "transparent",
                        border: active
                          ? "1px solid rgba(79,70,229,0.25)"
                          : "1px solid transparent",
                        color: active ? "#818cf8" : "var(--txt-2)",
                        justifyContent: sidebarOpen ? "flex-start" : "center",
                        transition:
                          "background 0.15s, border 0.15s, gap 0.3s cubic-bezier(0.4,0,0.2,1), padding 0.3s cubic-bezier(0.4,0,0.2,1), justify-content 0.3s",
                      }}
                    >
                      <Icon style={{ width: 20, height: 20, flexShrink: 0 }} />
                        {active && sidebarOpen && (
  <ChevronRight
    style={{
      width: 16,
      height: 16,
      marginLeft: "auto",
      opacity: 0.8,
    }}
  />
)}
                      <span
                        style={{
                          fontSize: 14,
                          fontWeight: 600,
                          maxWidth: sidebarOpen ? 180 : 0,
                          opacity: sidebarOpen ? 1 : 0,
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          transition:
                            "max-width 0.3s cubic-bezier(0.4,0,0.2,1), opacity 0.15s ease",
                          pointerEvents: sidebarOpen ? "auto" : "none",
                        }}
                      >
                        {item.label}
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
                transition:
                  "background 0.15s, gap 0.3s cubic-bezier(0.4,0,0.2,1), padding 0.3s cubic-bezier(0.4,0,0.2,1), justify-content 0.3s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "var(--gl-fill-md)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "transparent")
              }
            >
              <LogOut style={{ width: 20, height: 20, flexShrink: 0 }} />
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  maxWidth: sidebarOpen ? 180 : 0,
                  opacity: sidebarOpen ? 1 : 0,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  transition:
                    "max-width 0.3s cubic-bezier(0.4,0,0.2,1), opacity 0.15s ease",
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
          <div
            style={{ padding: "24px 32px", maxWidth: 1280, margin: "0 auto" }}
          >
            {children}
          </div>
        </main>

        <AIChatbot />
      </div>
    </>
  );
}
