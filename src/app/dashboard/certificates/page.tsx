"use client";
// src/app/dashboard/certificates/page.tsx
//
// BUG FIX: Uses visibility+skeleton pattern (same as course-create page).
// Static sections (header, stats) are plain <div> — NO fadeUp.
// motion.div only on individual certificate cards.

import { motion } from "framer-motion";
import { useState, useEffect, useCallback } from "react";
import {
  GraduationCap, Download, ArrowLeft, Award, Star,
  ExternalLink, Calendar, User,
} from "lucide-react";
import { useUser } from "@/context/UserContext";
import Link from "next/link";

export default function CertificatesPage() {
  const { user, loading: userLoading } = useUser();
  const [certificates, setCertificates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const isReady = !userLoading && !!user;

  const loadData = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/certificates?user_id=${user.id}`);
      const data = await res.json();
      if (data.success) {
        setCertificates(data.certificates || []);
      }
    } catch (err) {
      console.error("Error loading certificates:", err);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => { loadData(); }, [loadData]);

  return (
    <div style={{ position: "relative" }}>
      {/* Skeleton placeholder while loading */}
      {!isReady && (
        <div className="animate-pulse" style={{ display: "flex", flexDirection: "column", gap: 24, paddingBottom: 60 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--gl-fill-md)" }} />
            <div>
              <div style={{ width: 100, height: 10, borderRadius: 4, background: "var(--gl-fill-md)", marginBottom: 6 }} />
              <div style={{ width: 150, height: 20, borderRadius: 6, background: "var(--gl-fill-md)" }} />
            </div>
          </div>
          <div style={{ height: 70, borderRadius: 18, background: "var(--gl-fill-md)" }} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 16 }}>
            {[0, 1].map(i => (
              <div key={i} style={{ height: 340, borderRadius: 22, background: "var(--gl-fill-md)" }} />
            ))}
          </div>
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
                <p style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--txt-3)", margin: 0, fontFamily: "'JetBrains Mono', monospace" }}>Your Credentials</p>
                <h1 style={{ fontSize: 26, fontWeight: 900, color: "var(--txt)", fontFamily: "'Outfit', sans-serif", margin: 0 }}>Certificates</h1>
              </div>
            </div>
          </div>

          {/* Stats — plain div */}
          <div className="glass-x" style={{ borderRadius: 18, padding: "20px 22px", display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 50, height: 50, borderRadius: 14, background: "rgba(129,140,248,0.12)", border: "1px solid rgba(129,140,248,0.2)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <GraduationCap style={{ width: 24, height: 24, color: "#818cf8" }} />
            </div>
            <div>
              <p style={{ fontSize: 28, fontWeight: 900, color: "var(--txt)", margin: 0, fontFamily: "'Outfit', sans-serif", lineHeight: 1 }}>{certificates.length}</p>
              <p style={{ fontSize: 12, color: "var(--txt-3)", margin: "2px 0 0" }}>Certificates Earned</p>
            </div>
          </div>

          {/* Certificate cards — plain div wrapper, motion.div only on individual cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 16 }}>
            {certificates.map((cert: any, i: number) => (
              <motion.div key={cert.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06, duration: 0.4 }}
                className="glass-x"
                style={{ borderRadius: 22, overflow: "hidden" }}>

                <div style={{
                  padding: "32px 24px 24px",
                  background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%)",
                  textAlign: "center", position: "relative",
                }}>
                  <div style={{ position: "absolute", top: -20, right: -20, width: 80, height: 80, borderRadius: "50%", background: "rgba(255,255,255,0.05)" }} />
                  <div style={{ position: "absolute", bottom: -30, left: -15, width: 60, height: 60, borderRadius: "50%", background: "rgba(255,255,255,0.03)" }} />
                  <Award style={{ width: 40, height: 40, color: "#ffd700", marginBottom: 8 }} />
                  <p style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.12em", color: "rgba(255,255,255,0.6)", margin: "0 0 6px" }}>Certificate of Completion</p>
                  <h3 style={{ fontSize: 18, fontWeight: 900, color: "#fff", fontFamily: "'Outfit', sans-serif", margin: "0 0 4px" }}>{cert.course_title}</h3>
                  {cert.course_level && (
                    <span style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", textTransform: "capitalize" }}>{cert.course_level}</span>
                  )}
                </div>

                <div style={{ padding: "20px 24px" }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <User style={{ width: 14, height: 14, color: "var(--txt-3)", flexShrink: 0 }} />
                      <div>
                        <p style={{ fontSize: 10, color: "var(--txt-4)", margin: 0 }}>Awarded to</p>
                        <p style={{ fontSize: 13, fontWeight: 700, color: "var(--txt)", margin: 0 }}>{user?.name}</p>
                      </div>
                    </div>
                    {cert.final_score !== null && cert.final_score !== undefined && (
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <Star style={{ width: 14, height: 14, color: "#fbbf24", flexShrink: 0 }} />
                        <div>
                          <p style={{ fontSize: 10, color: "var(--txt-4)", margin: 0 }}>Final Score</p>
                          <p style={{ fontSize: 13, fontWeight: 700, color: "var(--txt)", margin: 0 }}>{cert.final_score}%</p>
                        </div>
                      </div>
                    )}
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <Calendar style={{ width: 14, height: 14, color: "var(--txt-3)", flexShrink: 0 }} />
                      <div>
                        <p style={{ fontSize: 10, color: "var(--txt-4)", margin: 0 }}>Issued</p>
                        <p style={{ fontSize: 13, fontWeight: 700, color: "var(--txt)", margin: 0 }}>{new Date(cert.issued_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
                      </div>
                    </div>
                    <div style={{ padding: "10px 14px", borderRadius: 10, background: "var(--gl-fill)", border: "1px solid var(--gl-stroke)", marginTop: 4 }}>
                      <p style={{ fontSize: 9, color: "var(--txt-4)", margin: "0 0 2px", textTransform: "uppercase", letterSpacing: "0.08em" }}>Certificate ID</p>
                      <p style={{ fontSize: 12, fontWeight: 600, color: "var(--txt-2)", margin: 0, fontFamily: "'JetBrains Mono', monospace" }}>{cert.certificate_number}</p>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                    <button className="btn-primary" style={{ flex: 1, padding: "10px 0", fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                      <Download style={{ width: 13, height: 13 }} /> Download
                    </button>
                    <Link href={`/dashboard/course/${cert.course_id}/info`} style={{ flex: 1, textDecoration: "none" }}>
                      <button style={{ width: "100%", padding: "10px 0", fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 10, border: "1px solid var(--gl-stroke)", background: "var(--gl-fill-md)", cursor: "pointer", color: "var(--txt-2)", fontWeight: 600 }}>
                        <ExternalLink style={{ width: 13, height: 13 }} /> View Course
                      </button>
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Empty */}
          {!loading && certificates.length === 0 && (
            <div className="glass-x" style={{ padding: "48px 32px", borderRadius: 24, textAlign: "center" }}>
              <GraduationCap style={{ width: 40, height: 40, color: "var(--txt-4)", marginBottom: 12 }} />
              <p style={{ fontSize: 15, fontWeight: 700, color: "var(--txt)", margin: "0 0 4px" }}>No certificates yet</p>
              <p style={{ fontSize: 13, color: "var(--txt-3)", margin: 0 }}>Complete a course to earn your first certificate!</p>
            </div>
          )}

          {loading && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 16 }}>
              {[0, 1].map(i => (
                <div key={i} style={{ height: 340, borderRadius: 22, background: "var(--gl-fill)", border: "1px solid var(--gl-stroke)", animation: "pulse 1.5s ease-in-out infinite" }} />
              ))}
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
    </div>
  );
}