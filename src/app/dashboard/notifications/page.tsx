"use client";
// src/app/dashboard/notifications/page.tsx
//
// BUG FIX: Uses visibility+skeleton pattern (same as course-create page).
// Static sections (header) are plain <div> — NO fadeUp.
// motion.div only on individual notification items.

import { motion } from "framer-motion";
import { useState, useEffect, useCallback, useRef } from "react";
import {
  Bell, CheckCircle, Trophy, Flame, GraduationCap,
  BookOpen, FileText, AlertTriangle, Trash2, ArrowLeft, CheckCheck,
} from "lucide-react";
import { useUser } from "@/context/UserContext";
import Link from "next/link";

const TYPE_CONFIG: Record<string, { icon: any; color: string; bg: string }> = {
  achievement:  { icon: Trophy, color: "#ffd700", bg: "rgba(255,215,0,0.12)" },
  streak:       { icon: Flame, color: "#f97316", bg: "rgba(249,115,22,0.12)" },
  certificate:  { icon: GraduationCap, color: "#818cf8", bg: "rgba(129,140,248,0.12)" },
  remedial:     { icon: AlertTriangle, color: "#f43f5e", bg: "rgba(244,63,94,0.12)" },
  course:       { icon: BookOpen, color: "#06b6d4", bg: "rgba(6,182,212,0.12)" },
  assessment:   { icon: FileText, color: "#a855f7", bg: "rgba(168,85,247,0.12)" },
  system:       { icon: Bell, color: "#94a3b8", bg: "rgba(148,163,184,0.12)" },
};

export default function NotificationsPage() {
  const { user, loading: userLoading } = useUser();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const hasLoaded = useRef(false);

  const isReady = !userLoading && !!user;

  const loadNotifications = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/notifications?user_id=${user.id}&page=${page}&limit=20`);
      const data = await res.json();
      if (data.success) {
        setNotifications(data.notifications || []);
        setUnreadCount(data.unread_count || 0);
        setTotalPages(data.pagination?.pages || 1);
        hasLoaded.current = true;
      }
    } catch (err) {
      console.error("Error loading notifications:", err);
    } finally {
      setLoading(false);
    }
  }, [user?.id, page]);

  useEffect(() => { loadNotifications(); }, [loadNotifications]);

  const markAllRead = async () => {
    if (!user?.id) return;
    try {
      await fetch("/api/notifications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: user.id }),
      });
      setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
      setUnreadCount(0);
    } catch (err) {
      console.error("Error marking all read:", err);
    }
  };

  const markOneRead = async (notifId: number) => {
    if (!user?.id) return;
    try {
      await fetch("/api/notifications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: user.id, notification_id: notifId }),
      });
      setNotifications(prev => prev.map(n => n.id === notifId ? { ...n, is_read: 1 } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error("Error marking read:", err);
    }
  };

  const deleteOne = async (notifId: number) => {
    if (!user?.id) return;
    try {
      await fetch("/api/notifications", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: user.id, notification_id: notifId }),
      });
      setNotifications(prev => prev.filter(n => n.id !== notifId));
    } catch (err) {
      console.error("Error deleting notification:", err);
    }
  };

  const formatTime = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return d.toLocaleDateString();
  };

  return (
    <div style={{ position: "relative" }}>
      {/* Skeleton placeholder while loading */}
      {!isReady && (
        <div className="animate-pulse" style={{ display: "flex", flexDirection: "column", gap: 20, paddingBottom: 60 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--gl-fill-md)" }} />
            <div>
              <div style={{ width: 60, height: 10, borderRadius: 4, background: "var(--gl-fill-md)", marginBottom: 6 }} />
              <div style={{ width: 150, height: 20, borderRadius: 6, background: "var(--gl-fill-md)" }} />
            </div>
          </div>
          {[0, 1, 2, 3, 4].map(i => (
            <div key={i} style={{ height: 72, borderRadius: 16, background: "var(--gl-fill-md)" }} />
          ))}
        </div>
      )}

      {/* Actual content */}
      <div style={{ visibility: isReady ? "visible" : "hidden" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 20, paddingBottom: 60 }}>

          {/* Header — plain div, NO fadeUp */}
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <Link href="/dashboard" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 36, height: 36, borderRadius: 10, background: "var(--gl-fill-md)", border: "1px solid var(--gl-stroke)" }}>
                  <ArrowLeft style={{ width: 16, height: 16, color: "var(--txt-2)" }} />
                </Link>
                <div>
                  <p style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--txt-3)", margin: 0, fontFamily: "'JetBrains Mono', monospace" }}>Updates</p>
                  <h1 style={{ fontSize: 26, fontWeight: 900, color: "var(--txt)", fontFamily: "'Outfit', sans-serif", margin: 0 }}>Notifications</h1>
                </div>
                {unreadCount > 0 && (
                  <span style={{ padding: "3px 10px", borderRadius: 99, fontSize: 11, fontWeight: 700, background: "#f43f5e", color: "#fff" }}>{unreadCount}</span>
                )}
              </div>
              {unreadCount > 0 && (
                <button onClick={markAllRead} style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 10, border: "1px solid var(--gl-stroke)", background: "var(--gl-fill-md)", cursor: "pointer", fontSize: 12, fontWeight: 600, color: "var(--txt-2)" }}>
                  <CheckCheck style={{ width: 14, height: 14 }} /> Mark all read
                </button>
              )}
            </div>
          </div>

          {/* Notification list */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {notifications.map((notif: any, i: number) => {
              const config = TYPE_CONFIG[notif.type] || TYPE_CONFIG.system;
              const Icon = config.icon;
              const isRead = notif.is_read === 1;

              return (
                <motion.div key={notif.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03, duration: 0.3 }}
                  className="glass-x"
                  style={{
                    padding: "16px 18px", borderRadius: 16,
                    display: "flex", alignItems: "flex-start", gap: 14,
                    opacity: isRead ? 0.65 : 1,
                    borderLeft: isRead ? "none" : `3px solid ${config.color}`,
                    transition: "opacity 0.2s",
                  }}>
                  <div style={{ width: 38, height: 38, borderRadius: 11, background: config.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Icon style={{ width: 18, height: 18, color: config.color }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 3 }}>
                      <p style={{ fontSize: 13, fontWeight: 700, color: "var(--txt)", margin: 0, fontFamily: "'Outfit', sans-serif" }}>{notif.title}</p>
                      <span style={{ fontSize: 10, color: "var(--txt-4)", flexShrink: 0, whiteSpace: "nowrap" }}>{formatTime(notif.created_at)}</span>
                    </div>
                    {notif.message && (
                      <p style={{ fontSize: 12, color: "var(--txt-2)", margin: 0, lineHeight: 1.4 }}>{notif.message}</p>
                    )}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                    {!isRead && (
                      <button onClick={() => markOneRead(notif.id)} title="Mark read" style={{ width: 28, height: 28, borderRadius: 8, border: "none", background: "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <CheckCircle style={{ width: 15, height: 15, color: "#34d399" }} />
                      </button>
                    )}
                    <button onClick={() => deleteOne(notif.id)} title="Delete" style={{ width: 28, height: 28, borderRadius: 8, border: "none", background: "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Trash2 style={{ width: 14, height: 14, color: "var(--txt-4)" }} />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Empty */}
          {!loading && notifications.length === 0 && (
            <div className="glass-x" style={{ padding: "48px 32px", borderRadius: 24, textAlign: "center" }}>
              <Bell style={{ width: 40, height: 40, color: "var(--txt-4)", marginBottom: 12 }} />
              <p style={{ fontSize: 15, fontWeight: 700, color: "var(--txt)", margin: "0 0 4px" }}>No notifications</p>
              <p style={{ fontSize: 13, color: "var(--txt-3)", margin: 0 }}>You're all caught up!</p>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: "flex", justifyContent: "center", gap: 8 }}>
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                style={{ padding: "8px 16px", borderRadius: 10, border: "1px solid var(--gl-stroke)", background: "var(--gl-fill-md)", cursor: page === 1 ? "default" : "pointer", opacity: page === 1 ? 0.5 : 1, color: "var(--txt-2)", fontSize: 12 }}>
                Previous
              </button>
              <span style={{ padding: "8px 16px", fontSize: 12, color: "var(--txt-2)" }}>Page {page} of {totalPages}</span>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                style={{ padding: "8px 16px", borderRadius: 10, border: "1px solid var(--gl-stroke)", background: "var(--gl-fill-md)", cursor: page === totalPages ? "default" : "pointer", opacity: page === totalPages ? 0.5 : 1, color: "var(--txt-2)", fontSize: 12 }}>
                Next
              </button>
            </div>
          )}

          {loading && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[0, 1, 2, 3, 4].map(i => (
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