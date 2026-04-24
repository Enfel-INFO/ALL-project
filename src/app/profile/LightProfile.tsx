'use client';

import styles from './_group.module.css';
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  Bell,
  Camera,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Moon,
  Pencil,
  Save,
  Shield,
  Sparkles,
  Star,
  Sun,
  Trophy,
  User,
  Volume2,
  X,
  Zap,
} from "lucide-react";
import { useUser } from "@/context/UserContext";
import { UserRole } from "@/types/dashboard";

const TABS = [
  { id: "profile", icon: User, label: "Profile" },
  { id: "security", icon: Shield, label: "Security" },
  { id: "notifications", icon: Bell, label: "Notifications" },
] as const;

type Tab = (typeof TABS)[number]["id"];
type Level = "beginner" | "intermediate" | "advanced";

type StudentStats = {
  streak: number;
  points: number;
  level: Level;
};

type NotificationSettings = {
  new_lessons: boolean;
  new_content: boolean;
  platform_updates: boolean;
  weekly_summary: boolean;
  streakReminder: boolean;
  newCourse: boolean;
  soundEnabled: boolean;
};

const NOTIFS: Array<{
  key: keyof NotificationSettings;
  icon: typeof Mail;
  label: string;
  color: string;
}> = [
  { key: "new_lessons", icon: Mail, label: "Email Updates", color: "#3b82f6" },
  { key: "new_content", icon: Bell, label: "Push Notifications", color: "#6366f1" },
  { key: "streakReminder", icon: Zap, label: "Streak Reminder", color: "#f97316" },
  { key: "newCourse", icon: Sparkles, label: "New Courses", color: "#7c3aed" },
  { key: "weekly_summary", icon: Trophy, label: "Weekly Report", color: "#d97706" },
  { key: "soundEnabled", icon: Volume2, label: "Sound Effects", color: "#059669" },
];

function DefaultAvatar({ size = 80 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="80" height="80" fill="#b0bec5" />
      <ellipse cx="40" cy="32" rx="14" ry="14" fill="#fff" />
      <ellipse cx="40" cy="72" rx="26" ry="20" fill="#fff" />
    </svg>
  );
}

function Toggle({ on, set, dark }: { on: boolean; set: () => void; dark: boolean }) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        set();
      }}
      style={{
        width: 44,
        height: 24,
        borderRadius: 12,
        border: "none",
        flexShrink: 0,
        background: on
          ? dark
            ? "linear-gradient(135deg,#6366f1,#818cf8)"
            : "linear-gradient(135deg,#4f46e5,#6366f1)"
          : dark
            ? "rgba(255,255,255,0.1)"
            : "rgba(0,0,0,0.1)",
        cursor: "pointer",
        position: "relative",
        boxShadow: on ? "0 2px 10px rgba(99,102,241,0.4)" : "none",
        transition: "all 0.3s",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 4,
          left: on ? 22 : 4,
          width: 16,
          height: 16,
          borderRadius: "50%",
          background: "white",
          boxShadow: "0 2px 6px rgba(0,0,0,0.25)",
          transition: "left 0.3s cubic-bezier(0.34,1.2,0.64,1)",
        }}
      />
    </button>
  );
}

function ProfileView({ onToggle, dark }: { onToggle: () => void; dark: boolean }) {
  const router = useRouter();
  const { user, setUser } = useUser();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [tab, setTab] = useState<Tab>("profile");
  const [editMode, setEditMode] = useState(false);
  const [showPw, setShowPw] = useState({ cur: false, nw: false, cf: false });
  const [fullName, setFullName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [curPw, setCurPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [cfPw, setCfPw] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [savingNotifs, setSavingNotifs] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [pwMsg, setPwMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [notifMsg, setNotifMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [studentStats, setStudentStats] = useState<StudentStats>({ streak: 0, points: 0, level: "beginner" });
  const [notifs, setNotifs] = useState<NotificationSettings>({
    new_lessons: true,
    new_content: true,
    platform_updates: true,
    weekly_summary: true,
    streakReminder: true,
    newCourse: true,
    soundEnabled: true,
  });

  const accent = dark ? "#818cf8" : "#6366f1";
  const background = dark
    ? "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(79,70,229,0.18) 0%, transparent 60%), linear-gradient(180deg,#050814 0%,#080d1a 100%)"
    : "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(99,102,241,0.12) 0%, transparent 60%), linear-gradient(180deg,#eef2ff 0%,#f8fafc 100%)";
  const text = dark ? "#fff" : "#0f172a";
  const muted = dark ? "rgba(255,255,255,0.45)" : "rgba(15,23,42,0.55)";
  const soft = dark ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.8)";
  const border = dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)";

  useEffect(() => {
    if (user) {
      setFullName(user.name);
      setAvatarUrl(user.avatar || "");
    }
  }, [user]);

  useEffect(() => {
    if (!user?.id) return;
    fetch(`/api/students/stats?userId=${user.id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setStudentStats({
            streak: Number(data.streak ?? 0),
            points: Number(data.points ?? 0),
            level: data.level ?? "beginner",
          });
        }
      })
      .catch(() => {});
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) return;
    fetch(`/api/users/notifications?userId=${user.id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.settings) setNotifs(data.settings);
      })
      .catch(() => {});
  }, [user?.id]);

  const getLevelLabel = (level: string) => {
    if (level === "beginner") return "A · Beginner";
    if (level === "intermediate") return "B · Intermediate";
    return "C · Advanced";
  };

  const stats = [
    { label: "Streak", val: `${studentStats.streak}d`, icon: Zap, color: "#f97316" },
    { label: "Points", val: `${studentStats.points}`, icon: Star, color: "#6366f1" },
    { label: "Level", val: getLevelLabel(studentStats.level), icon: Trophy, color: "#a855f7" },
  ];

  const card = (children: React.ReactNode, cardAccent = accent) => (
    <div
      style={{
        position: "relative",
        borderRadius: 22,
        overflow: "hidden",
        background: dark ? "linear-gradient(145deg,rgba(255,255,255,0.07),rgba(255,255,255,0.02))" : "rgba(255,255,255,0.86)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        border: dark ? "1px solid rgba(255,255,255,0.09)" : "1px solid rgba(255,255,255,0.9)",
        boxShadow: dark
          ? `inset 0 1px 0 rgba(255,255,255,0.1), 0 24px 60px rgba(0,0,0,0.5), 0 0 80px ${cardAccent}12`
          : `0 8px 32px rgba(0,0,0,0.08), 0 0 0 1px rgba(255,255,255,0.6), 0 0 60px ${cardAccent}10`,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: "15%",
          right: "15%",
          height: 1,
          background: `linear-gradient(90deg,transparent,${cardAccent}70,transparent)`,
          pointerEvents: "none",
        }}
      />
      {children}
    </div>
  );

  const inputStyle = (active = false): React.CSSProperties => ({
    width: "100%",
    padding: "10px 14px",
    borderRadius: 13,
    border: `1px solid ${active ? accent : border}`,
    background: active ? (dark ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.95)") : dark ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.75)",
    color: active ? text : muted,
    fontSize: 14,
    outline: "none",
    boxSizing: "border-box",
    fontFamily: "inherit",
  });

  const labelStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 5,
    marginBottom: 6,
    fontSize: 10,
    fontWeight: 800,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    color: muted,
  };

  const saveProfile = async () => {
    if (!user?.id) return;
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      const res = await fetch("/api/users/update", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, fullName, avatar: avatarUrl }),
      });
      const data = await res.json();
      if (data.success) {
        setUser({ ...user, name: fullName, avatar: avatarUrl });
        setProfileMsg({ text: "Profile updated!", ok: true });
        setEditMode(false);
      } else {
        setProfileMsg({ text: "Failed to update", ok: false });
      }
    } catch {
      setProfileMsg({ text: "Network error", ok: false });
    } finally {
      setSavingProfile(false);
      setTimeout(() => setProfileMsg(null), 3000);
    }
  };

  const changePassword = async () => {
    if (!user?.id || !curPw || !newPw || !cfPw) {
      setPwMsg({ text: "All fields required", ok: false });
      return;
    }
    if (newPw !== cfPw) {
      setPwMsg({ text: "Passwords don't match", ok: false });
      return;
    }
    if (newPw.length < 6) {
      setPwMsg({ text: "Min 6 characters", ok: false });
      return;
    }
    setSavingPw(true);
    setPwMsg(null);
    try {
      const res = await fetch("/api/users/change-password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, currentPass: curPw, newPass: newPw }),
      });
      const data = await res.json();
      if (data.success) {
        setPwMsg({ text: "Password changed!", ok: true });
        setCurPw("");
        setNewPw("");
        setCfPw("");
      } else {
        setPwMsg({ text: data.message || "Failed", ok: false });
      }
    } catch {
      setPwMsg({ text: "Network error", ok: false });
    } finally {
      setSavingPw(false);
      setTimeout(() => setPwMsg(null), 3000);
    }
  };

  const saveNotifs = async () => {
    if (!user?.id) return;
    setSavingNotifs(true);
    setNotifMsg(null);
    try {
      const res = await fetch("/api/users/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, settings: notifs }),
      });
      const data = await res.json();
      setNotifMsg(data.success ? { text: "Saved!", ok: true } : { text: "Failed", ok: false });
    } catch {
      setNotifMsg({ text: "Network error", ok: false });
    } finally {
      setSavingNotifs(false);
      setTimeout(() => setNotifMsg(null), 3000);
    }
  };

 
  const handleAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file || !user?.id) return;
  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("userId", user.id);
    const res = await fetch("/api/upload-avatar", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    if (data.success && data.url) {
      setAvatarUrl(data.url);
    } else {
      alert("Upload failed: " + (data.message || "unknown"));
    }
  } catch (err) {
    console.error(err);
    alert("Network error");
  }
};

  const pwStr = (pw: string) => {
    if (!pw) return 0;
    let s = 0;
    if (pw.length >= 6) s++;
    if (pw.length >= 10) s++;
    if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) s++;
    if (/[^A-Za-z0-9]/.test(pw)) s++;
    return s;
  };

  const strMeta = [
    { label: "", color: "transparent" },
    { label: "Weak", color: "#f43f5e" },
    { label: "Fair", color: "#f97316" },
    { label: "Good", color: "#eab308" },
    { label: "Strong", color: "#10b981" },
  ];

  const Msg = ({ msg }: { msg: { text: string; ok: boolean } | null }) => {
    if (!msg) return null;
    return (
      <motion.div
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "10px 14px",
          borderRadius: 12,
          marginBottom: 16,
          background: msg.ok ? "rgba(16,185,129,0.1)" : "rgba(244,63,94,0.1)",
          border: `1px solid ${msg.ok ? "rgba(16,185,129,0.3)" : "rgba(244,63,94,0.3)"}`,
        }}
      >
        {msg.ok ? <CheckCircle2 size={16} color="#10b981" /> : <AlertCircle size={16} color="#f43f5e" />}
        <span style={{ fontSize: 13, fontWeight: 700, color: msg.ok ? "#10b981" : "#f43f5e" }}>{msg.text}</span>
      </motion.div>
    );
  };

  const PwInput = ({ val, set, placeholder, show, toggleShow }: { val: string; set: (v: string) => void; placeholder: string; show: boolean; toggleShow: () => void }) => (
    <div style={{ position: "relative" }}>
      <input
        type={show ? "text" : "password"}
        placeholder={placeholder}
        value={val}
        onChange={(e) => set(e.target.value)}
        style={{ ...inputStyle(true), paddingRight: 42 }}
      />
      <button
        onClick={toggleShow}
        style={{
          position: "absolute",
          right: 12,
          top: "50%",
          transform: "translateY(-50%)",
          background: "none",
          border: "none",
          cursor: "pointer",
          color: muted,
          display: "flex",
        }}
      >
        {show ? <EyeOff size={14} /> : <Eye size={14} />}
      </button>
    </div>
  );

  if (!user) return null;

  return (
    <div style={{ minHeight: "100vh", background, padding: "24px 28px", fontFamily: "'Outfit',sans-serif", color: text }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <button
          onClick={() => router.back()}
          style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 13, border: `1px solid ${border}`, background: soft, cursor: "pointer", color: muted, fontSize: 13, fontWeight: 700 }}
        >
          <ArrowLeft size={15} /> Back
        </button>
        <span style={{ fontSize: 13, fontWeight: 800, color: muted, letterSpacing: "0.05em" }}>MY PROFILE</span>
        <button
          onClick={onToggle}
          style={{ width: 38, height: 38, borderRadius: 12, border: `1px solid ${border}`, background: soft, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
        >
          {dark ? <Sun size={16} color="#fbbf24" /> : <Moon size={16} color="#6366f1" />}
        </button>
      </div>

      <div style={{ marginBottom: 14 }}>
        {card(
          <div style={{ padding: "22px 26px", display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
            <div style={{ position: "relative", flexShrink: 0 }}>
              <div style={{ width: 80, height: 80, borderRadius: "50%", overflow: "hidden", border: `3px solid ${accent}80`, boxShadow: dark ? "0 8px 24px rgba(0,0,0,0.4)" : "0 4px 16px rgba(0,0,0,0.1)" }}>
                {avatarUrl ? <img src={avatarUrl} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <DefaultAvatar size={80} />}
              </div>
              <div style={{ position: "absolute", bottom: 2, right: 2, width: 13, height: 13, borderRadius: "50%", background: "#10b981", border: `2px solid ${dark ? "#050814" : "#fff"}`, boxShadow: "0 0 8px rgba(16,185,129,0.8)" }} />
            </div>
            <div style={{ flex: 1, minWidth: 160 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900, color: text }}>{user.name}</h2>
                <span style={{ padding: "2px 10px", borderRadius: 20, background: `${accent}22`, border: `1px solid ${accent}50`, fontSize: 11, fontWeight: 800, color: accent }}>
                  {user.role === UserRole.TEACHER ? "Teacher" : "Student"}
                </span>
                <span style={{ padding: "2px 10px", borderRadius: 20, background: `${accent}18`, border: `1px solid ${accent}35`, fontSize: 11, fontWeight: 800, color: accent }}>
                  {getLevelLabel(studentStats.level)}
                </span>
              </div>
              <p style={{ margin: "0 0 12px", fontSize: 13, color: muted }}>{user.email}</p>
              <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
                {stats.map((s) => {
                  const Icon = s.icon;
                  return (
                    <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 12px", borderRadius: 10, background: `${s.color}12`, border: `1px solid ${s.color}28` }}>
                      <div style={{ width: 18, height: 18, borderRadius: 5, background: s.color, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 2px 6px ${s.color}50`, flexShrink: 0 }}>
                        <Icon size={10} color="white" />
                      </div>
                      <span style={{ fontFamily: "monospace", fontSize: 13, fontWeight: 900, color: text }}>{s.val}</span>
                      <span style={{ fontSize: 11, color: muted }}>{s.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>,
        )}
      </div>

      <div style={{ marginBottom: 12 }}>
        {card(
          <div style={{ padding: 7, display: "flex", gap: 4 }}>
            {TABS.map((t) => {
              const active = tab === t.id;
              const Icon = t.icon;
              return (
                <button key={t.id} onClick={() => setTab(t.id)} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "11px 14px", borderRadius: 16, border: "none", cursor: "pointer", background: active ? `${accent}18` : "transparent", color: active ? accent : muted, fontFamily: "inherit", fontWeight: 800, fontSize: 13 }}>
                  <Icon size={14} /> <span>{t.label}</span>
                </button>
              );
            })}
          </div>,
        )}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
          {card(
            <div style={{ padding: "26px 28px" }}>
              {tab === "profile" && (
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22, gap: 12, flexWrap: "wrap" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 34, height: 34, borderRadius: 10, background: `${accent}18`, border: `1px solid ${accent}35`, display: "flex", alignItems: "center", justifyContent: "center" }}><User size={16} color={accent} /></div>
                      <div><p style={{ margin: 0, fontWeight: 900, fontSize: 15, color: text }}>Personal Information</p><p style={{ margin: 0, fontSize: 12, color: muted }}>Manage your profile details</p></div>
                    </div>
                    {!editMode ? (
                      <button onClick={() => setEditMode(true)} style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", borderRadius: 12, border: `1px solid ${accent}55`, background: `${accent}18`, color: accent, cursor: "pointer", fontSize: 13, fontWeight: 800 }}><Pencil size={13} /> Edit Profile</button>
                    ) : (
                      <div style={{ display: "flex", gap: 8 }}>
                        <button onClick={() => { setEditMode(false); setFullName(user.name); setAvatarUrl(user.avatar || ""); }} style={{ display: "flex", alignItems: "center", gap: 5, padding: "8px 14px", borderRadius: 12, border: `1px solid ${border}`, background: soft, color: muted, cursor: "pointer", fontSize: 13 }}><X size={13} /> Cancel</button>
                        <button onClick={saveProfile} disabled={savingProfile} style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", borderRadius: 12, border: "none", background: "linear-gradient(135deg,#4f46e5,#6366f1)", color: "white", cursor: savingProfile ? "not-allowed" : "pointer", fontSize: 13, fontWeight: 800, opacity: savingProfile ? 0.7 : 1 }}>
                          {savingProfile ? <Save size={13} /> : <Check size={13} />} {savingProfile ? "Saving..." : "Save Changes"}
                        </button>
                      </div>
                    )}
                  </div>
                  <Msg msg={profileMsg} />
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                    <div style={{ gridColumn: "1/-1" }}>
                      <label style={labelStyle}><Camera size={10} /> Profile Photo</label>
                      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: 14, borderRadius: 16, border: `1px solid ${border}`, background: soft }}>
                        <div onClick={() => editMode && fileInputRef.current?.click()} style={{ width: 66, height: 66, borderRadius: "50%", overflow: "hidden", border: `2px solid ${accent}80`, cursor: editMode ? "pointer" : "default" }}>
                          {avatarUrl ? <img src={avatarUrl} alt="avatar preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <DefaultAvatar size={66} />}
                        </div>
<input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarFile} style={{ display: "none" }} />                        <button disabled={!editMode} onClick={() => fileInputRef.current?.click()} style={{ padding: "9px 14px", borderRadius: 12, border: `1px solid ${accent}55`, background: editMode ? `${accent}18` : soft, color: editMode ? accent : muted, cursor: editMode ? "pointer" : "not-allowed", fontSize: 13, fontWeight: 800 }}>Choose Photo</button>
                      </div>
                    </div>
                    <div>
                      <label style={labelStyle}><User size={10} /> Full Name</label>
                      <input value={fullName} readOnly={!editMode} onChange={(e) => setFullName(e.target.value)} style={inputStyle(editMode)} />
                    </div>
                    <div>
                      <label style={labelStyle}><Mail size={10} /> Email Address</label>
                      <input value={user.email} readOnly style={inputStyle(false)} />
                    </div>
                  </div>
                </div>
              )}

              {tab === "security" && (
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 10, background: `${accent}18`, border: `1px solid ${accent}35`, display: "flex", alignItems: "center", justifyContent: "center" }}><Shield size={16} color={accent} /></div>
                    <div><p style={{ margin: 0, fontWeight: 900, fontSize: 15, color: text }}>Security Settings</p><p style={{ margin: 0, fontSize: 12, color: muted }}>Update your password</p></div>
                  </div>
                  <Msg msg={pwMsg} />
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                    <div style={{ gridColumn: "1/-1" }}><label style={labelStyle}><Lock size={10} /> Current Password</label><PwInput val={curPw} set={setCurPw} placeholder="Current password" show={showPw.cur} toggleShow={() => setShowPw((p) => ({ ...p, cur: !p.cur }))} /></div>
                    <div><label style={labelStyle}><Lock size={10} /> New Password</label><PwInput val={newPw} set={setNewPw} placeholder="New password" show={showPw.nw} toggleShow={() => setShowPw((p) => ({ ...p, nw: !p.nw }))} /></div>
                    <div><label style={labelStyle}><Lock size={10} /> Confirm Password</label><PwInput val={cfPw} set={setCfPw} placeholder="Confirm password" show={showPw.cf} toggleShow={() => setShowPw((p) => ({ ...p, cf: !p.cf }))} /></div>
                    <div style={{ gridColumn: "1/-1", display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ flex: 1, height: 8, borderRadius: 8, background: dark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.08)", overflow: "hidden" }}>
                        <div style={{ width: `${(pwStr(newPw) / 4) * 100}%`, height: "100%", background: strMeta[pwStr(newPw)].color, transition: "all 0.3s" }} />
                      </div>
                      <span style={{ minWidth: 55, fontSize: 12, fontWeight: 800, color: strMeta[pwStr(newPw)].color }}>{strMeta[pwStr(newPw)].label}</span>
                    </div>
                    <button onClick={changePassword} disabled={savingPw} style={{ gridColumn: "1/-1", padding: "11px 16px", borderRadius: 13, border: "none", background: "linear-gradient(135deg,#4f46e5,#6366f1)", color: "white", cursor: savingPw ? "not-allowed" : "pointer", fontSize: 14, fontWeight: 900, opacity: savingPw ? 0.7 : 1 }}>{savingPw ? "Updating..." : "Update Password"}</button>
                  </div>
                </div>
              )}

              {tab === "notifications" && (
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22, gap: 12, flexWrap: "wrap" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 34, height: 34, borderRadius: 10, background: `${accent}18`, border: `1px solid ${accent}35`, display: "flex", alignItems: "center", justifyContent: "center" }}><Bell size={16} color={accent} /></div>
                      <div><p style={{ margin: 0, fontWeight: 900, fontSize: 15, color: text }}>Notifications</p><p style={{ margin: 0, fontSize: 12, color: muted }}>Choose what you want to receive</p></div>
                    </div>
                    <button onClick={saveNotifs} disabled={savingNotifs} style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", borderRadius: 12, border: "none", background: "linear-gradient(135deg,#4f46e5,#6366f1)", color: "white", cursor: savingNotifs ? "not-allowed" : "pointer", fontSize: 13, fontWeight: 900, opacity: savingNotifs ? 0.7 : 1 }}><Save size={13} /> {savingNotifs ? "Saving..." : "Save"}</button>
                  </div>
                  <Msg msg={notifMsg} />
                  <div style={{ display: "grid", gap: 10 }}>
                    {NOTIFS.map((item) => {
                      const Icon = item.icon;
                      const on = notifs[item.key];
                      return (
                        <div key={item.key} onClick={() => setNotifs((p) => ({ ...p, [item.key]: !p[item.key] }))} style={{ display: "flex", alignItems: "center", gap: 12, padding: 14, borderRadius: 16, border: `1px solid ${on ? `${item.color}55` : border}`, background: on ? `${item.color}14` : soft, cursor: "pointer" }}>
                          <div style={{ width: 34, height: 34, borderRadius: 10, background: item.color, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon size={16} color="white" /></div>
                          <span style={{ flex: 1, fontSize: 14, fontWeight: 800, color: text }}>{item.label}</span>
                          <Toggle on={on} set={() => setNotifs((p) => ({ ...p, [item.key]: !p[item.key] }))} dark={dark} />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>,
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
export function Light({ onToggle }: { onToggle: () => void }) {
  return <ProfileView onToggle={onToggle} dark={false} />;
}