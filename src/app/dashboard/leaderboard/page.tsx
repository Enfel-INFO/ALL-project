"use client";
// src/app/dashboard/leaderboard/page.tsx
// FIX: Uses visibility+skeleton pattern.
// Removed internal Navbar to match DashboardLayout architecture.
// Removed solid background to allow transparency.

import { useState, useEffect } from "react";
import { useUser } from "@/context/UserContext";
import { Trophy, Medal, Crown, Flame } from "lucide-react";
import { useLeaderboard, usePoints } from "@/hooks/useAssessments";
import Link from "next/link";

const levelColor = (level: string) => {
  switch (level) {
    case "expert": return "text-yellow-400";
    case "advanced": return "text-purple-400";
    case "intermediate": return "text-blue-400";
    default: return "text-green-400";
  }
};

const levelBg = (level: string) => {
  switch (level) {
    case "expert": return "bg-yellow-400/10";
    case "advanced": return "bg-purple-400/10";
    case "intermediate": return "bg-blue-400/10";
    default: return "bg-green-400/10";
  }
};

const rankIcon = (rank: number) => {
  if (rank === 1) return <Crown className="w-5 h-5 text-yellow-400" />;
  if (rank === 2) return <Medal className="w-5 h-5 text-gray-300" />;
  if (rank === 3) return <Medal className="w-5 h-5 text-amber-600" />;
  return <span className="text-white/40 text-sm font-mono w-5 text-center">{rank}</span>;
};

export default function LeaderboardPage() {
  const { user, loading: userLoading } = useUser();
  const [tab, setTab] = useState<"all_time" | "weekly">("all_time");
  const { leaderboard, userRank, loading: leaderboardLoading } = useLeaderboard(tab);
  const { pointsData, levelProgress } = usePoints();

  const isReady = !userLoading && !!user;
  const isLoadingData = leaderboardLoading || !pointsData;

  return (
    <div style={{ position: "relative" }}>
      {/* ─── Skeleton Placeholder ─── */}
      {!isReady && (
        <div className="animate-pulse flex flex-col" style={{ gap: 24, paddingBottom: 60 }}>
          <div>
            <div style={{ width: 90, height: 10, borderRadius: 4, background: "var(--gl-fill-md)", marginBottom: 8 }} />
            <div style={{ width: 160, height: 26, borderRadius: 6, background: "var(--gl-fill-md)" }} />
          </div>
          
          {/* Stats Skeleton */}
          <div className="glass-x" style={{ padding: 20, borderRadius: 18, display: "flex", gap: 16 }}>
            <div style={{ width: 80, height: 40, borderRadius: 10, background: "var(--gl-fill-md)" }} />
            <div style={{ flex: 1, height: 40, borderRadius: 10, background: "var(--gl-fill-md)" }} />
          </div>

          {/* Tabs Skeleton */}
          <div style={{ display: "flex", gap: 8 }}>
            <div style={{ width: 90, height: 36, borderRadius: 10, background: "var(--gl-fill-md)" }} />
            <div style={{ width: 110, height: 36, borderRadius: 10, background: "var(--gl-fill-md)" }} />
          </div>

          {/* List Skeleton */}
          {[0, 1, 2, 3, 4].map(i => (
            <div key={i} style={{ height: 64, borderRadius: 14, background: "var(--gl-fill-md)" }} />
          ))}
        </div>
      )}

      {/* ─── Actual Content ─── */}
      <div style={{ visibility: isReady ? "visible" : "hidden", display: "flex", flexDirection: "column", gap: 24, paddingBottom: 60 }}>

        {/* Header */}
        <div>
          <p style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--txt-3)", marginBottom: 4, fontFamily: "'JetBrains Mono', monospace" }}>
            Rankings
          </p>
          <h1 style={{ fontSize: 26, fontWeight: 900, color: "var(--txt)", fontFamily: "'Outfit', sans-serif", margin: 0 }}>
            Leaderboard
          </h1>
        </div>

        {/* User Stats Card */}
        {pointsData && (
          <div className="glass-x" style={{ padding: "20px 22px", borderRadius: 18, display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 50, height: 50, borderRadius: 14, background: "rgba(129,140,248,0.12)", border: "1px solid rgba(129,140,248,0.2)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Trophy style={{ width: 22, height: 22, color: "#818cf8" }} />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 11, color: "var(--txt-3)" }}>Your Points</p>
              <p style={{ fontSize: 28, fontWeight: 900, color: "var(--txt)", margin: 0, fontFamily: "'Outfit', sans-serif", lineHeight: 1 }}>
                {pointsData.total_points}
              </p>
            </div>
            <div className={`px-4 py-2 rounded-xl ${levelBg(pointsData.level)}`}>
              <span className={`text-sm font-semibold capitalize ${levelColor(pointsData.level)}`}>{pointsData.level}</span>
            </div>
          </div>
        )}

        {/* Progress Bar */}
        {levelProgress && levelProgress.next_level && (
          <div className="glass-x" style={{ padding: "16px 20px", borderRadius: 16 }}>
            <div className="flex justify-between text-xs text-white/40 mb-1">
              <span>{levelProgress.current_level}</span>
              <span>{levelProgress.points_to_next} pts to {levelProgress.next_level}</span>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all"
                style={{ width: `${levelProgress.progress_percentage}%` }}
              />
            </div>
            {userRank && (
              <div className="mt-4 pt-4 border-t border-white/5 flex items-center gap-2 text-sm">
                <span className="text-white/40">Your rank:</span>
                <span className="text-white font-bold">#{userRank.rank}</span>
                <span className="text-white/40">· {userRank.total_points} points</span>
              </div>
            )}
          </div>
        )}

        {/* Tabs */}
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={() => setTab("all_time")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${tab === "all_time" ? "btn-primary" : "glass text-white/60 hover:text-white"}`}
          >
            All Time
          </button>
          <button
            onClick={() => setTab("weekly")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${tab === "weekly" ? "btn-primary" : "glass text-white/60 hover:text-white"}`}
          >
            <Flame className="w-4 h-4 inline mr-1" /> This Week
          </button>
        </div>

        {/* Leaderboard List */}
        {isLoadingData ? (
          <div className="text-center text-white/40 py-12">
            <div className="w-6 h-6 border-2 border-white/20 border-t-indigo-400 rounded-full animate-spin mx-auto mb-4" />
            Loading rankings...
          </div>
        ) : leaderboard.length === 0 ? (
          <div className="text-center py-12">
            <Trophy className="w-12 h-12 text-white/20 mx-auto mb-3" />
            <p className="text-white/40">No one has earned points yet. Be the first!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {leaderboard.map((entry, i) => {
              const isMe = entry.student_id === Number(user?.id);
              return (
                <div
                  key={entry.student_id}
                  className={`glass-card p-4 rounded-xl flex items-center gap-4 ${isMe ? "border border-blue-400/20 bg-blue-400/5" : ""}`}
                >
                  <div className="w-8 flex justify-center">{rankIcon(entry.rank)}</div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-medium truncate ${isMe ? "text-blue-300" : "text-white"}`}>
                      {entry.student_name}{isMe ? " (You)" : ""}
                    </p>
                    <span className={`text-xs capitalize ${levelColor(entry.level)}`}>{entry.level}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-bold">{entry.total_points}</p>
                    <p className="text-white/40 text-xs">points</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}