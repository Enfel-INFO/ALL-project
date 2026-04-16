"use client";
// src/app/dashboard/remedial/page.tsx
// VAK Learning Style Remedial Page
//
// BUG FIX: Uses visibility+skeleton pattern (same as course-create page).
// Static sections (header, status banners, VAK section header) are plain <div> — NO fadeUp.
// motion.div only on individual VAK content cards.

import { motion } from "framer-motion";
import { useState, useEffect, useCallback } from "react";
import {
  AlertTriangle, Eye, Headphones, Hand, BookOpen,
  ArrowLeft, CheckCircle, Play, ChevronRight,
} from "lucide-react";
import { useUser } from "@/context/UserContext";
import Link from "next/link";

const VAK_STYLES = [
  { key: "visual", label: "Visual", icon: Eye, color: "#6366f1", bg: "rgba(99,102,241,0.12)", desc: "Learn through images, diagrams, and charts" },
  { key: "auditory", label: "Auditory", icon: Headphones, color: "#06b6d4", bg: "rgba(6,182,212,0.12)", desc: "Learn through listening and discussion" },
  { key: "kinesthetic", label: "Kinesthetic", icon: Hand, color: "#f97316", bg: "rgba(249,115,22,0.12)", desc: "Learn through hands-on practice" },
] as const;

export default function RemedialPage() {
  const { user, loading: userLoading } = useUser();
  const [remedialStatus, setRemedialStatus] = useState<any[]>([]);
  const [vakContent, setVakContent] = useState<any[]>([]);
  const [vakResponses, setVakResponses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedContent, setSelectedContent] = useState<any>(null);
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isReady = !userLoading && !!user;

  const loadData = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/remedial/vak?user_id=${user.id}`);
      const data = await res.json();
      if (data.success) {
        setRemedialStatus(data.remedial_status || []);
        setVakContent(data.vak_content || []);
        setVakResponses(data.vak_responses || []);
      }
    } catch (err) {
      console.error("Error loading remedial data:", err);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => { loadData(); }, [loadData]);

  const submitVAKResponse = async () => {
    if (!selectedContent || !selectedStyle || !user?.id) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/remedial/vak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content_id: selectedContent.id,
          preferred_style: selectedStyle,
          score: 100,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setVakResponses(prev => [...prev, { content_id: selectedContent.id, preferred_style: selectedStyle, score: 100 }]);
        setSelectedStyle(null);
        setSelectedContent(null);
      }
    } catch (err) {
      console.error("Error submitting VAK:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const hasRemedial = remedialStatus.length > 0;
  const getResponse = (contentId: number) => vakResponses.find((r: any) => r.content_id === contentId);

  return (
    <div style={{ position: "relative" }}>
      {/* Skeleton placeholder while loading */}
      {!isReady && (
        <div className="animate-pulse" style={{ display: "flex", flexDirection: "column", gap: 24, paddingBottom: 60 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--gl-fill-md)" }} />
            <div>
              <div style={{ width: 120, height: 10, borderRadius: 4, background: "var(--gl-fill-md)", marginBottom: 6 }} />
              <div style={{ width: 170, height: 20, borderRadius: 6, background: "var(--gl-fill-md)" }} />
            </div>
          </div>
          <div style={{ height: 60, borderRadius: 18, background: "var(--gl-fill-md)" }} />
          {[0, 1, 2].map(i => (
            <div key={i} style={{ height: 100, borderRadius: 18, background: "var(--gl-fill-md)" }} />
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
                <p style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--txt-3)", margin: 0, fontFamily: "'JetBrains Mono', monospace" }}>Personalized Learning</p>
                <h1 style={{ fontSize: 26, fontWeight: 900, color: "var(--txt)", fontFamily: "'Outfit', sans-serif", margin: 0 }}>Remedial Center</h1>
              </div>
            </div>
          </div>

          {/* Status banners — plain divs */}
          {hasRemedial && (
            <div style={{ padding: "18px 22px", borderRadius: 18, background: "rgba(244,63,94,0.08)", border: "1px solid rgba(244,63,94,0.2)", display: "flex", alignItems: "center", gap: 14 }}>
              <AlertTriangle style={{ width: 22, height: 22, color: "#f43f5e", flexShrink: 0 }} />
              <div>
                <p style={{ fontSize: 14, fontWeight: 700, color: "#f43f5e", margin: "0 0 2px" }}>Remedial Required</p>
                <p style={{ fontSize: 12, color: "var(--txt-2)", margin: 0 }}>You have {remedialStatus.length} course(s) that need attention. Use VAK-style content below to improve your understanding.</p>
              </div>
            </div>
          )}

          {!hasRemedial && !loading && (
            <div style={{ padding: "18px 22px", borderRadius: 18, background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.2)", display: "flex", alignItems: "center", gap: 14 }}>
              <CheckCircle style={{ width: 22, height: 22, color: "#34d399", flexShrink: 0 }} />
              <div>
                <p style={{ fontSize: 14, fontWeight: 700, color: "#34d399", margin: "0 0 2px" }}>All Clear!</p>
                <p style={{ fontSize: 12, color: "var(--txt-2)", margin: 0 }}>No remedial courses right now. Keep up the great work!</p>
              </div>
            </div>
          )}

          {/* VAK Content Cards — plain div wrapper, motion.div only on individual cards */}
          <div>
            <h2 style={{ fontSize: 17, fontWeight: 800, color: "var(--txt)", fontFamily: "'Outfit', sans-serif", margin: "0 0 14px" }}>VAK Learning Content</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 14 }}>
              {vakContent.map((content: any, i: number) => {
                const response = getResponse(content.id);
                const isComplete = !!response;
                const isExpanded = selectedContent?.id === content.id;

                return (
                  <motion.div key={content.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="glass-x"
                    style={{ borderRadius: 18, overflow: "hidden", border: isComplete ? "1px solid rgba(52,211,153,0.3)" : "1px solid var(--gl-stroke)" }}>

                    <div style={{ padding: "18px 20px", cursor: "pointer" }} onClick={() => setSelectedContent(isExpanded ? null : content)}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{ width: 36, height: 36, borderRadius: 10, background: isComplete ? "rgba(52,211,153,0.12)" : "var(--gl-fill-md)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            {isComplete ? <CheckCircle style={{ width: 18, height: 18, color: "#34d399" }} /> : <BookOpen style={{ width: 18, height: 18, color: "#818cf8" }} />}
                          </div>
                          <div>
                            <p style={{ fontSize: 14, fontWeight: 700, color: "var(--txt)", margin: 0, fontFamily: "'Outfit', sans-serif" }}>{content.title}</p>
                            {content.difficulty && (
                              <span style={{ fontSize: 10, color: "var(--txt-4)", textTransform: "capitalize" }}>{content.difficulty}</span>
                            )}
                          </div>
                        </div>
                        <ChevronRight style={{ width: 16, height: 16, color: "var(--txt-4)", transform: isExpanded ? "rotate(90deg)" : "rotate(0)", transition: "transform 0.2s" }} />
                      </div>
                      {content.description && (
                        <p style={{ fontSize: 12, color: "var(--txt-2)", margin: 0, lineHeight: 1.4 }}>{content.description}</p>
                      )}
                      {isComplete && (
                        <p style={{ fontSize: 11, color: "#34d399", margin: "6px 0 0", fontWeight: 600 }}>
                          Completed — Style: {response.preferred_style}
                        </p>
                      )}
                    </div>

                    {isExpanded && !isComplete && (
                      <div style={{ padding: "0 20px 18px", borderTop: "1px solid var(--gl-stroke)" }}>
                        <p style={{ fontSize: 12, fontWeight: 600, color: "var(--txt-2)", margin: "14px 0 10px" }}>Choose your preferred learning style:</p>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                          {VAK_STYLES.map(({ key, label, icon: Icon, color, bg, desc }) => (
                            <button key={key} onClick={() => setSelectedStyle(key)}
                              style={{
                                display: "flex", alignItems: "center", gap: 12, padding: "12px 14px",
                                borderRadius: 12, border: `1px solid ${selectedStyle === key ? color : "var(--gl-stroke)"}`,
                                background: selectedStyle === key ? bg : "var(--gl-fill)",
                                cursor: "pointer", textAlign: "left", transition: "all 0.15s",
                              }}>
                              <div style={{ width: 34, height: 34, borderRadius: 9, background: bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                <Icon style={{ width: 16, height: 16, color }} />
                              </div>
                              <div>
                                <p style={{ fontSize: 13, fontWeight: 700, color: selectedStyle === key ? color : "var(--txt)", margin: 0 }}>{label}</p>
                                <p style={{ fontSize: 11, color: "var(--txt-3)", margin: "1px 0 0" }}>{desc}</p>
                              </div>
                            </button>
                          ))}
                        </div>

                        {selectedStyle && (
                          <motion.button
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            onClick={submitVAKResponse}
                            disabled={submitting}
                            className="btn-primary"
                            style={{ width: "100%", marginTop: 14, padding: "12px 0", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, opacity: submitting ? 0.6 : 1 }}>
                            <Play style={{ width: 14, height: 14, fill: "white" }} />
                            {submitting ? "Saving..." : "Start Learning"}
                          </motion.button>
                        )}
                      </div>
                    )}

                    {isExpanded && isComplete && content[`${response.preferred_style}_content`] && (
                      <div style={{ padding: "0 20px 18px", borderTop: "1px solid var(--gl-stroke)" }}>
                        <div style={{ padding: "14px 16px", borderRadius: 12, background: "var(--gl-fill)", border: "1px solid var(--gl-stroke)", marginTop: 12 }}>
                          <p style={{ fontSize: 12, color: "var(--txt-2)", margin: 0, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
                            {content[`${response.preferred_style}_content`]}
                          </p>
                        </div>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Empty */}
          {!loading && vakContent.length === 0 && (
            <div className="glass-x" style={{ padding: "48px 32px", borderRadius: 24, textAlign: "center" }}>
              <BookOpen style={{ width: 40, height: 40, color: "var(--txt-4)", marginBottom: 12 }} />
              <p style={{ fontSize: 15, fontWeight: 700, color: "var(--txt)", margin: "0 0 4px" }}>No VAK content available</p>
              <p style={{ fontSize: 13, color: "var(--txt-3)", margin: 0 }}>Your teacher hasn't added remedial content yet.</p>
            </div>
          )}

          {loading && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{ height: 100, borderRadius: 18, background: "var(--gl-fill)", border: "1px solid var(--gl-stroke)", animation: "pulse 1.5s ease-in-out infinite" }} />
              ))}
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
    </div>
  );
}