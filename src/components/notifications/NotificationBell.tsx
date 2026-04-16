"use client";
// src/components/notifications/NotificationBell.tsx
// Bell icon with unread count badge + dropdown panel

import { useState, useEffect, useRef, useCallback } from "react";
import { Bell, CheckCircle, Trophy, Flame, GraduationCap, BookOpen, FileText, AlertTriangle } from "lucide-react";
import { useUser } from "@/context/UserContext";
import Link from "next/link";

const TYPE_ICON: Record<string, any> = {
  achievement: Trophy, streak: Flame, certificate: GraduationCap,
  course: BookOpen, assessment: FileText, remedial: AlertTriangle, system: Bell,
};
const TYPE_COLOR: Record<string, string> = {
  achievement: "#ffd700", streak: "#f97316", certificate: "#818cf8",
  course: "#06b6d4", assessment: "#a855f7", remedial: "#f43f5e", system: "#94a3b8",
};

export default function NotificationBell() {
  const { user } = useUser();
  const [unreadCount, setUnreadCount] = useState(0);
  const [recent, setRecent] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const fetchUnread = useCallback(async () => {
    if (!user?.id) return;
    try {
      const res = await fetch(`/api/notifications?user_id=${user.id}&limit=5`);
      const data = await res.json();
      if (data.success) {
        setUnreadCount(data.unread_count || 0);
        setRecent(data.notifications || []);
      }
    } catch {}
  }, [user?.id]);

  useEffect(() => { fetchUnread(); const interval = setInterval(fetchUnread, 30000); return () => clearInterval(interval); }, [fetchUnread]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) setOpen(false);
    };
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  const markAllRead = async () => {
    if (!user?.id) return;
    await fetch("/api/notifications", {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: user.id }),
    });
    setUnreadCount(0);
    setRecent(prev => prev.map(n => ({ ...n, is_read: 1 })));
  };

  const formatTime = (d: string) => {
    const diff = Date.now() - new Date(d).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return "now";
    if (m < 60) return `${m}m`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h`;
    return `${Math.floor(h / 24)}d`;
  };

  return (
    <div ref={panelRef} style={{ position: "relative" }}>
      <button onClick={() => setOpen(!open)} className="relative" style={{
        width: 40, height: 40, borderRadius: 10,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: open ? "var(--gl-fill-md)" : "transparent",
        border: open ? "1px solid var(--gl-stroke)" : "1px solid transparent",
        cursor: "pointer", transition: "all 0.15s",
      }}>
        <Bell style={{ width: 20, height: 20, color: "var(--txt)" }} />
        {unreadCount > 0 && (
          <span style={{
            position: "absolute", top: 6, right: 6,
            minWidth: 16, height: 16, borderRadius: 8,
            background: "#f43f5e", color: "#fff",
            fontSize: 9, fontWeight: 700, lineHeight: "16px",
            textAlign: "center", padding: "0 4px",
          }}>
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div style={{
          position: "absolute", top: 48, right: 0, width: 360,
          borderRadius: 18, background: "var(--gl-fill)",
          border: "1px solid var(--gl-stroke)",
          backdropFilter: "blur(40px)", boxShadow: "0 16px 48px rgba(0,0,0,0.25)",
          zIndex: 100, overflow: "hidden",
        }}>
          <div style={{ padding: "14px 18px", borderBottom: "1px solid var(--gl-stroke)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <p style={{ fontSize: 13, fontWeight: 700, color: "var(--txt)", margin: 0 }}>Notifications</p>
            {unreadCount > 0 && (
              <button onClick={markAllRead} style={{ fontSize: 11, color: "#818cf8", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>Mark all read</button>
            )}
          </div>
          <div style={{ maxHeight: 320, overflowY: "auto" }}>
            {recent.length === 0 ? (
              <div style={{ padding: "28px 18px", textAlign: "center" }}>
                <p style={{ fontSize: 13, color: "var(--txt-3)", margin: 0 }}>No notifications</p>
              </div>
            ) : (
              recent.map((n: any) => {
                const Icon = TYPE_ICON[n.type] || Bell;
                const color = TYPE_COLOR[n.type] || "#94a3b8";
                return (
                  <div key={n.id} style={{
                    padding: "12px 18px", display: "flex", alignItems: "flex-start", gap: 10,
                    background: n.is_read ? "transparent" : "rgba(99,102,241,0.04)",
                    borderBottom: "1px solid var(--gl-stroke)",
                  }}>
                    <div style={{ width: 28, height: 28, borderRadius: 8, background: `${color}18`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 2 }}>
                      <Icon style={{ width: 14, height: 14, color }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 12, fontWeight: 600, color: "var(--txt)", margin: 0, lineHeight: 1.3 }}>{n.title}</p>
                      {n.message && <p style={{ fontSize: 11, color: "var(--txt-3)", margin: "2px 0 0", lineHeight: 1.3 }}>{n.message}</p>}
                    </div>
                    <span style={{ fontSize: 10, color: "var(--txt-4)", flexShrink: 0, whiteSpace: "nowrap" }}>{formatTime(n.created_at)}</span>
                  </div>
                );
              })
            )}
          </div>
          <Link href="/dashboard/notifications" onClick={() => setOpen(false)} style={{ display: "block", textDecoration: "none" }}>
            <div style={{ padding: "12px 18px", borderTop: "1px solid var(--gl-stroke)", textAlign: "center" }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: "#818cf8" }}>View all notifications</span>
            </div>
          </Link>
        </div>
      )}
    </div>
  );
}