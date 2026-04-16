"use client";
// src/app/dashboard/achievements/page.tsx
// Full achievements page with earned/locked grid
//
// BUG FIX: Uses visibility+skeleton pattern (same as course-create page).
// Static sections (header, stats, tabs, grid wrapper) are plain <div> —
// NO fadeUp on them. fadeUp only on individual achievement cards that
// mount after data loads. This prevents content from disappearing.

import { motion } from "framer-motion";
import { useState, useEffect, useCallback } from "react";
import {
  Trophy,
  Star,
  BookOpen,
  Flame,
  Zap,
  FileText,
  GraduationCap,
  Lock,
  CheckCircle,
  ArrowLeft,
} from "lucide-react";
import { useUser } from "@/context/UserContext";
import Link from "next/link";

const ICON_MAP: Record<string, any> = {
  Trophy,
  Star,
  BookOpen,
  Flame,
  Zap,
  FileText,
  GraduationCap,
};

const TIER_COLORS: Record<
  string,
  { bg: string; border: string; text: string; glow: string }
> = {
  bronze: {
    bg: "rgba(205,127,50,0.12)",
    border: "rgba(205,127,50,0.3)",
    text: "#cd7f32",
    glow: "rgba(205,127,50,0.2)",
  },
  silver: {
    bg: "rgba(192,192,192,0.12)",
    border: "rgba(192,192,192,0.3)",
    text: "#c0c0c0",
    glow: "rgba(192,192,192,0.2)",
  },
  gold: {
    bg: "rgba(255,215,0,0.12)",
    border: "rgba(255,215,0,0.3)",
    text: "#ffd700",
    glow: "rgba(255,215,0,0.2)",
  },
  platinum: {
    bg: "rgba(168,230,255,0.12)",
    border: "rgba(168,230,255,0.3)",
    text: "#a8e6ff",
    glow: "rgba(168,230,255,0.2)",
  },
};

const CATEGORY_LABELS: Record<string, string> = {
  streak: "Streak",
  points: "Points",
  courses: "Courses",
  assessments: "Assessments",
  special: "Special",
};

export default function AchievementsPage() {
  const { user, loading: userLoading } = useUser();
  const [achievements, setAchievements] = useState<any[]>([]);
  const [earned, setEarned] = useState<any[]>([]);
  const [totalPoints, setTotalPoints] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");

  const isReady = !userLoading && !!user;

  const loadData = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/streaks/achievements?user_id=${user.id}`);
      const data = await res.json();
      if (data.success) {
        setAchievements(data.all || []);
        setEarned(data.earned || []);
        setTotalPoints(data.total_points || 0);
      }
    } catch (err) {
      console.error("Error loading achievements:", err);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered =
    filter === "all"
      ? achievements
      : achievements.filter((a: any) => a.category === filter);
  const earnedCount = earned.length;
  const totalCount = achievements.length;

  return (
    <div style={{ position: "relative" }}>
      {/* Skeleton placeholder while loading */}
      {!isReady && (
        <div
          className="animate-pulse"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 24,
            paddingBottom: 60,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 8,
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: "var(--gl-fill-md)",
              }}
            />
            <div>
              <div
                style={{
                  width: 80,
                  height: 10,
                  borderRadius: 4,
                  background: "var(--gl-fill-md)",
                  marginBottom: 6,
                }}
              />
              <div
                style={{
                  width: 140,
                  height: 20,
                  borderRadius: 6,
                  background: "var(--gl-fill-md)",
                }}
              />
            </div>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 12,
            }}
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  height: 70,
                  borderRadius: 16,
                  background: "var(--gl-fill-md)",
                }}
              />
            ))}
          </div>
          <div
            style={{
              height: 60,
              borderRadius: 16,
              background: "var(--gl-fill-md)",
            }}
          />
          <div style={{ display: "flex", gap: 6 }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                style={{
                  width: 80,
                  height: 32,
                  borderRadius: 10,
                  background: "var(--gl-fill-md)",
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Actual content — always mounted, visibility controls show/hide */}
      <div style={{ visibility: isReady ? "visible" : "hidden" }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 24,
            paddingBottom: 60,
          }}
        >
          {/* Header — plain div, NO motion.div fadeUp */}
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                marginBottom: 8,
              }}
            >
              <Link
                href="/dashboard"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: "var(--gl-fill-md)",
                  border: "1px solid var(--gl-stroke)",
                }}
              >
                <ArrowLeft
                  style={{ width: 16, height: 16, color: "var(--txt-2)" }}
                />
              </Link>
              <div>
                <p
                  style={{
                    fontSize: 11,
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    color: "var(--txt-3)",
                    margin: 0,
                    fontFamily: "'JetBrains Mono', monospace",
                  }}
                >
                  Your Rewards
                </p>
                <h1
                  style={{
                    fontSize: 26,
                    fontWeight: 900,
                    color: "var(--txt)",
                    fontFamily: "'Outfit', sans-serif",
                    margin: 0,
                  }}
                >
                  Achievements
                </h1>
              </div>
            </div>
          </div>

          {/* Stats bar — plain div */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 12,
            }}
          >
            {[
              {
                icon: Trophy,
                label: "Earned",
                value: `${earnedCount}/${totalCount}`,
                color: "#ffd700",
              },
              {
                icon: Zap,
                label: "Bonus Points",
                value: totalPoints,
                color: "#818cf8",
              },
              {
                icon: Star,
                label: "Progress",
                value: `${totalCount > 0 ? Math.round((earnedCount / totalCount) * 100) : 0}%`,
                color: "#34d399",
              },
            ].map(({ icon: Icon, label, value, color }, i) => (
              <div
                key={i}
                className="glass-x"
                style={{
                  padding: "16px 18px",
                  borderRadius: 16,
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 11,
                    background: `${color}18`,
                    border: `1px solid ${color}30`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Icon style={{ width: 18, height: 18, color }} />
                </div>
                <div>
                  <p
                    style={{
                      fontSize: 20,
                      fontWeight: 900,
                      color: "var(--txt)",
                      margin: 0,
                      lineHeight: 1,
                      fontFamily: "'Outfit', sans-serif",
                    }}
                  >
                    {value}
                  </p>
                  <p
                    style={{
                      fontSize: 11,
                      color: "var(--txt-3)",
                      margin: "2px 0 0",
                    }}
                  >
                    {label}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Overall progress bar — plain div wrapper, motion.div only for the bar fill */}
          <div
            className="glass-x"
            style={{ borderRadius: 16, padding: "16px 20px" }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 8,
              }}
            >
              <span
                style={{ fontSize: 12, fontWeight: 600, color: "var(--txt-2)" }}
              >
                Completion
              </span>
              <span
                style={{ fontSize: 12, fontWeight: 700, color: "var(--txt)" }}
              >
                {earnedCount}/{totalCount}
              </span>
            </div>
            <div
              style={{
                height: 8,
                borderRadius: 99,
                background: "var(--gl-fill-md)",
                overflow: "hidden",
              }}
            >
              <motion.div
                initial={{ width: 0 }}
                animate={{
                  width: `${totalCount > 0 ? (earnedCount / totalCount) * 100 : 0}%`,
                }}
                transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  height: "100%",
                  borderRadius: 99,
                  background:
                    "linear-gradient(90deg, #4f46e5, #818cf8, #ffd700)",
                }}
              />
            </div>
          </div>

          {/* Filter tabs — plain div */}
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {[
              { key: "all", label: "All" },
              { key: "streak", label: "Streak" },
              { key: "points", label: "Points" },
              { key: "courses", label: "Courses" },
              { key: "assessments", label: "Assessments" },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                style={{
                  padding: "7px 16px",
                  borderRadius: 10,
                  fontSize: 12,
                  fontWeight: 600,
                  border: "1px solid",
                  cursor: "pointer",
                  transition: "all 0.15s",
                  background:
                    filter === key ? "rgba(99,102,241,0.15)" : "transparent",
                  borderColor:
                    filter === key
                      ? "rgba(99,102,241,0.3)"
                      : "var(--gl-stroke)",
                  color: filter === key ? "#818cf8" : "var(--txt-3)",
                }}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Achievement grid — plain div wrapper, motion.div ONLY on individual cards */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
              gap: 14,
            }}
          >
            {filtered.map((ach: any, i: number) => {
              const tierStyle = TIER_COLORS[ach.tier] || TIER_COLORS.bronze;
              const IconComp = ICON_MAP[ach.icon] || Trophy;
              const isEarned = ach.earned;

              return (
                <motion.div
                  key={ach.id || i}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03, duration: 0.35 }}
                  whileHover={{ y: -4, scale: 1.01 }}
                  style={{
                    padding: "20px 18px",
                    borderRadius: 18,
                    position: "relative",
                    overflow: "hidden",
                    background: isEarned ? tierStyle.bg : "var(--gl-fill)",
                    border: `1px solid ${isEarned ? tierStyle.border : "var(--gl-stroke)"}`,
                    boxShadow: isEarned
                      ? `0 4px 20px ${tierStyle.glow}`
                      : "none",
                    opacity: isEarned ? 1 : 0.55,
                    transition: "box-shadow 0.2s, opacity 0.3s",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      top: 10,
                      right: 10,
                      padding: "2px 8px",
                      borderRadius: 6,
                      fontSize: 9,
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      background: tierStyle.bg,
                      border: `1px solid ${tierStyle.border}`,
                      color: tierStyle.text,
                    }}
                  >
                    {ach.tier}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      marginBottom: 10,
                    }}
                  >
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 12,
                        background: isEarned
                          ? tierStyle.bg
                          : "var(--gl-fill-md)",
                        border: `1px solid ${isEarned ? tierStyle.border : "var(--gl-stroke)"}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      {isEarned ? (
                        <IconComp
                          style={{
                            width: 20,
                            height: 20,
                            color: tierStyle.text,
                          }}
                        />
                      ) : (
                        <Lock
                          style={{
                            width: 18,
                            height: 18,
                            color: "var(--txt-4)",
                          }}
                        />
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p
                        style={{
                          fontSize: 14,
                          fontWeight: 700,
                          color: isEarned ? "var(--txt)" : "var(--txt-3)",
                          margin: 0,
                          fontFamily: "'Outfit', sans-serif",
                        }}
                      >
                        {ach.title}
                      </p>
                      <p
                        style={{
                          fontSize: 11,
                          color: "var(--txt-3)",
                          margin: "2px 0 0",
                        }}
                      >
                        {CATEGORY_LABELS[ach.category] || ach.category}
                      </p>
                    </div>
                  </div>
                  <p
                    style={{
                      fontSize: 12,
                      color: "var(--txt-2)",
                      margin: "0 0 10px",
                      lineHeight: 1.4,
                    }}
                  >
                    {ach.description}
                  </p>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 4 }}
                    >
                      {isEarned ? (
                        <>
                          <CheckCircle
                            style={{ width: 13, height: 13, color: "#34d399" }}
                          />
                          <span
                            style={{
                              fontSize: 11,
                              color: "#34d399",
                              fontWeight: 600,
                            }}
                          >
                            Earned
                          </span>
                        </>
                      ) : (
                        <span style={{ fontSize: 11, color: "var(--txt-4)" }}>
                          Threshold: {ach.threshold}
                        </span>
                      )}
                    </div>
                    {ach.points_reward > 0 && (
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 3,
                        }}
                      >
                        <Zap
                          style={{ width: 11, height: 11, color: "#fbbf24" }}
                        />
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: "#fbbf24",
                          }}
                        >
                          +{ach.points_reward}
                        </span>
                      </div>
                    )}
                  </div>
                  {isEarned && ach.earned_at && (
                    <p
                      style={{
                        fontSize: 10,
                        color: "var(--txt-4)",
                        margin: "8px 0 0",
                      }}
                    >
                      {new Date(ach.earned_at).toLocaleDateString()}
                    </p>
                  )}
                </motion.div>
              );
            })}
          </div>

          {/* Empty */}
          {!loading && filtered.length === 0 && (
            <div
              className="glass-x"
              style={{
                padding: "48px 32px",
                borderRadius: 24,
                textAlign: "center",
              }}
            >
              <Trophy
                style={{
                  width: 40,
                  height: 40,
                  color: "var(--txt-4)",
                  marginBottom: 12,
                }}
              />
              <p
                style={{
                  fontSize: 15,
                  fontWeight: 700,
                  color: "var(--txt)",
                  margin: "0 0 4px",
                }}
              >
                No achievements yet
              </p>
              <p style={{ fontSize: 13, color: "var(--txt-3)", margin: 0 }}>
                Complete lessons and quizzes to start earning!
              </p>
            </div>
          )}

          {loading && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
                gap: 14,
              }}
            >
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  style={{
                    height: 140,
                    borderRadius: 18,
                    background: "var(--gl-fill)",
                    border: "1px solid var(--gl-stroke)",
                    animation: "pulse 1.5s ease-in-out infinite",
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
    </div>
  );
}
