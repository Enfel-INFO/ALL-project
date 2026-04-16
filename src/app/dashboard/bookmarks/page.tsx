"use client";
// src/app/dashboard/bookmarks/page.tsx
//
// BUG FIX: Uses visibility+skeleton pattern (same as course-create page).
// Static sections (header, tabs) are plain <div> — NO fadeUp.
// motion.div only on individual bookmark items that mount after data loads.

import { motion } from "framer-motion";
import { useState, useEffect, useCallback } from "react";
import {
  Bookmark, BookOpen, FileText, Trash2, ArrowLeft,
  ExternalLink, FolderOpen,
} from "lucide-react";
import { useUser } from "@/context/UserContext";
import Link from "next/link";

const TYPE_CONFIG: Record<string, { icon: any; color: string; path: string }> = {
  course:     { icon: BookOpen, color: "#818cf8", path: "/dashboard/course" },
  assessment: { icon: FileText, color: "#a855f7", path: "/dashboard/quiz" },
  lesson:     { icon: BookOpen, color: "#06b6d4", path: "/dashboard/course" },
};

export default function BookmarksPage() {
  const { user, loading: userLoading } = useUser();
  const [courseBookmarks, setCourseBookmarks] = useState<any[]>([]);
  const [assessmentBookmarks, setAssessmentBookmarks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"course" | "assessment">("course");

  const isReady = !userLoading && !!user;

  const loadData = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const [courseRes, assessmentRes] = await Promise.all([
        fetch(`/api/bookmarks?user_id=${user.id}&target_type=course`),
        fetch(`/api/bookmarks?user_id=${user.id}&target_type=assessment`),
      ]);
      const [courseData, assessmentData] = await Promise.all([courseRes.json(), assessmentRes.json()]);
      if (courseData.success) setCourseBookmarks(courseData.bookmarks || []);
      if (assessmentData.success) setAssessmentBookmarks(assessmentData.bookmarks || []);
    } catch (err) {
      console.error("Error loading bookmarks:", err);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => { loadData(); }, [loadData]);

  const removeBookmark = async (targetType: string, targetId: number) => {
    if (!user?.id) return;
    try {
      await fetch("/api/bookmarks", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target_type: targetType, target_id: targetId }),
      });
      if (targetType === "course") setCourseBookmarks(prev => prev.filter(b => b.target_id !== targetId));
      else setAssessmentBookmarks(prev => prev.filter(b => b.target_id !== targetId));
    } catch (err) {
      console.error("Error removing bookmark:", err);
    }
  };

  const activeBookmarks = activeTab === "course" ? courseBookmarks : assessmentBookmarks;

  return (
    <div style={{ position: "relative" }}>
      {/* Skeleton placeholder while loading */}
      {!isReady && (
        <div className="animate-pulse" style={{ display: "flex", flexDirection: "column", gap: 24, paddingBottom: 60 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--gl-fill-md)" }} />
            <div>
              <div style={{ width: 80, height: 10, borderRadius: 4, background: "var(--gl-fill-md)", marginBottom: 6 }} />
              <div style={{ width: 130, height: 20, borderRadius: 6, background: "var(--gl-fill-md)" }} />
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <div style={{ width: 100, height: 36, borderRadius: 12, background: "var(--gl-fill-md)" }} />
            <div style={{ width: 120, height: 36, borderRadius: 12, background: "var(--gl-fill-md)" }} />
          </div>
          {[0, 1, 2].map(i => (
            <div key={i} style={{ height: 72, borderRadius: 16, background: "var(--gl-fill-md)" }} />
          ))}
        </div>
      )}

      {/* Actual content */}
      <div style={{ visibility: isReady ? "visible" : "hidden" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 24, paddingBottom: 60 }}>

          {/* Header — plain div, NO fadeUp */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
              <Link href="/dashboard" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 36, height: 36, borderRadius: 10, background: "var(--gl-fill-md)", border: "1px solid var(--gl-stroke)" }}>
                <ArrowLeft style={{ width: 16, height: 16, color: "var(--txt-2)" }} />
              </Link>
              <div>
                <p style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--txt-3)", margin: 0, fontFamily: "'JetBrains Mono', monospace" }}>Saved Items</p>
                <h1 style={{ fontSize: 26, fontWeight: 900, color: "var(--txt)", fontFamily: "'Outfit', sans-serif", margin: 0 }}>Bookmarks</h1>
              </div>
            </div>
          </div>

          {/* Tabs — plain div */}
          <div style={{ display: "flex", gap: 8 }}>
            {(["course", "assessment"] as const).map(tab => {
              const count = tab === "course" ? courseBookmarks.length : assessmentBookmarks.length;
              return (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  style={{
                    padding: "9px 18px", borderRadius: 12, fontSize: 13, fontWeight: 600,
                    border: "1px solid", cursor: "pointer", transition: "all 0.15s",
                    background: activeTab === tab ? "rgba(99,102,241,0.15)" : "transparent",
                    borderColor: activeTab === tab ? "rgba(99,102,241,0.3)" : "var(--gl-stroke)",
                    color: activeTab === tab ? "#818cf8" : "var(--txt-3)",
                    display: "flex", alignItems: "center", gap: 6,
                  }}>
                  {tab === "course" ? <BookOpen style={{ width: 14, height: 14 }} /> : <FileText style={{ width: 14, height: 14 }} />}
                  {tab === "course" ? "Courses" : "Assessments"}
                  <span style={{ fontSize: 11, opacity: 0.7 }}>({count})</span>
                </button>
              );
            })}
          </div>

          {/* Bookmarks list */}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {activeBookmarks.map((bm: any, i: number) => {
              const config = TYPE_CONFIG[bm.target_type] || TYPE_CONFIG.course;
              const Icon = config.icon;

              return (
                <motion.div key={bm.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04, duration: 0.3 }}
                  className="glass-x"
                  style={{ padding: "16px 18px", borderRadius: 16, display: "flex", alignItems: "center", gap: 14 }}>
                  
                  <div style={{ width: 44, height: 44, borderRadius: 11, overflow: "hidden", flexShrink: 0 }}>
                    {bm.thumbnail_url ? (
                      <img src={bm.thumbnail_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      <div style={{ width: "100%", height: "100%", background: "var(--gl-fill-md)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Icon style={{ width: 18, height: 18, color: config.color }} />
                      </div>
                    )}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 14, fontWeight: 700, color: "var(--txt)", margin: 0, fontFamily: "'Outfit', sans-serif", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {bm.title || `${bm.target_type} #${bm.target_id}`}
                    </p>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 2 }}>
                      <span style={{ fontSize: 11, color: config.color, fontWeight: 600, textTransform: "capitalize" }}>{bm.target_type}</span>
                      {bm.level && <span style={{ fontSize: 11, color: "var(--txt-4)" }}>{bm.level}</span>}
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                    <Link href={`${config.path}/${bm.target_id}`} style={{ textDecoration: "none" }}>
                      <button style={{ width: 34, height: 34, borderRadius: 9, border: "1px solid var(--gl-stroke)", background: "var(--gl-fill-md)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <ExternalLink style={{ width: 14, height: 14, color: "var(--txt-2)" }} />
                      </button>
                    </Link>
                    <button onClick={() => removeBookmark(bm.target_type, bm.target_id)} style={{ width: 34, height: 34, borderRadius: 9, border: "1px solid var(--gl-stroke)", background: "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Trash2 style={{ width: 14, height: 14, color: "#f43f5e" }} />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Empty */}
          {!loading && activeBookmarks.length === 0 && (
            <div className="glass-x" style={{ padding: "48px 32px", borderRadius: 24, textAlign: "center" }}>
              <FolderOpen style={{ width: 40, height: 40, color: "var(--txt-4)", marginBottom: 12 }} />
              <p style={{ fontSize: 15, fontWeight: 700, color: "var(--txt)", margin: "0 0 4px" }}>No {activeTab} bookmarks</p>
              <p style={{ fontSize: 13, color: "var(--txt-3)", margin: 0 }}>Save courses and assessments for quick access.</p>
            </div>
          )}

          {loading && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[0, 1, 2, 3].map(i => (
                <div key={i} style={{ height: 72, borderRadius: 16, background: "var(--gl-fill)", border: "1px solid var(--gl-stroke)", animation: "pulse 1.5s ease-in-out infinite" }} />
              ))}
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
    </div>
  );
}