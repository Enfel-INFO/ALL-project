'use client';
import './_group.css';
import '../../styles/glass.css';
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, User, Mail, Lock, Eye, EyeOff,
  Bell, Shield, Check, X, Pencil,
  Volume2, Save, Fingerprint, Sparkles, Sun, Loader2, CheckCircle2, AlertCircle,
  Users, BookOpen, KeyRound, Copy, CheckCheck, Camera, Trash2,
} from "lucide-react";
import { useUser } from "@/context/UserContext";

const TABS = [
  { id: "profile",       icon: User,   label: "Profile",       accent: "#06b6d4" },
  { id: "security",      icon: Shield, label: "Security",      accent: "#06b6d4" },
  { id: "notifications", icon: Bell,   label: "Notifications", accent: "#818cf8" },
] as const;

type Tab = (typeof TABS)[number]["id"];

const NOTIFS = [
  { key: "new_lessons",    icon: Mail,     label: "Email Updates",      color: "#3b82f6" },
  { key: "new_content",    icon: Bell,     label: "Push Notifications", color: "#6366f1" },
  { key: "newCourse",      icon: Sparkles, label: "New Courses",        color: "#7c3aed" },
  { key: "weekly_summary", icon: BookOpen, label: "Weekly Report",      color: "#d97706" },
  { key: "soundEnabled",   icon: Volume2,  label: "Sound Effects",      color: "#059669" },
] as const;

function Toggle({ on, set }: { on: boolean; set: () => void }) {
  return (
    <button onClick={e => { e.stopPropagation(); set(); }} style={{
      width: 44, height: 24, borderRadius: 12, border: "none", flexShrink: 0,
      background: on ? "linear-gradient(135deg,#0891b2,#06b6d4)" : "rgba(255,255,255,0.1)",
      cursor: "pointer", position: "relative",
      boxShadow: on ? "0 2px 10px rgba(8,145,178,0.5)" : "none",
      transition: "all 0.3s",
    }}>
      <div style={{
        position: "absolute", top: 4, left: on ? 22 : 4,
        width: 16, height: 16, borderRadius: "50%",
        background: "white", boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
        transition: "left 0.3s cubic-bezier(0.34,1.2,0.64,1)",
      }} />
    </button>
  );
}

export function TeacherDark({ onToggle }: { onToggle: () => void }) {
  const router = useRouter();
  const { user, setUser } = useUser();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [tab, setTab] = useState<Tab>("profile");
  const [editMode, setEditMode] = useState(false);
  const [showPw, setShowPw] = useState({ cur: false, nw: false, cf: false });
  const [copied, setCopied] = useState(false);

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

  const [teacherCode, setTeacherCode] = useState("—");
  const [studentsCount, setStudentsCount] = useState(0);
  const [coursesCount, setCoursesCount] = useState(0);

  const [notifs, setNotifs] = useState({
    new_lessons: true,
    new_content: true,
    platform_updates: true,
    weekly_summary: true,
    streakReminder: false,
    newCourse: true,
    soundEnabled: true,
  });

  const activeTab = TABS.find(t => t.id === tab)!;
  const hasAvatar = avatarUrl && avatarUrl.trim() !== "";

  useEffect(() => {
    if (user) {
      setFullName(user.name);
      setAvatarUrl(user.avatar || "");
    }
  }, [user]);

  useEffect(() => {
    if (!user?.id) return;
    fetch(`/api/teachers/stats?user_id=${user.id}`)
      .then(r => r.json())
      .then(data => {
        if (data.success) {
          setTeacherCode(data.teacherCode ?? "—");
          setCoursesCount(data.coursesCount ?? 0);
          setStudentsCount(data.studentsCount ?? 0);
        }
      })
      .catch(() => {});
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) return;
    fetch(`/api/users/notifications?userId=${user.id}`)
      .then(r => r.json())
      .then(data => { if (data.success && data.settings) setNotifs(data.settings); })
      .catch(() => {});
  }, [user?.id]);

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

  const DefaultAvatar = () => (
    <div style={{
      width: "100%",
      height: "100%",
      background: "linear-gradient(135deg, rgba(8,145,178,0.35), rgba(124,58,237,0.22))",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      position: "relative",
      overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", top: "17%", left: "50%", transform: "translateX(-50%)",
        width: "28%", height: "28%", borderRadius: "50%",
        background: "rgba(255,255,255,0.92)", boxShadow: "0 4px 12px rgba(0,0,0,0.12)", zIndex: 2,
      }} />
      <div style={{
        position: "absolute", top: "62%", left: "50%", transform: "translateX(-50%)",
        width: "58%", height: "30%", borderRadius: "999px 999px 28px 28px",
        background: "rgba(255,255,255,0.92)", boxShadow: "0 -2px 12px rgba(0,0,0,0.08)", zIndex: 1,
      }} />
    </div>
  );

 const saveProfile = async () => {
  if (!user?.id) return;
  setSavingProfile(true); 
  setProfileMsg(null);
  try {
    const res = await fetch("/api/users/update", {
      method: "PATCH", 
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        userId: user.id, 
        fullName, 
        avatar: avatarUrl 
      }),
    });
    const data = await res.json();
    
    if (data.success) {
      // هاد السطر هو الأهم: كنحدثو الـ Context بالبيانات الجديدة
      setUser({ 
        ...user, 
        name: fullName, 
        avatar: avatarUrl 
      });
      setProfileMsg({ text: "Profile updated!", ok: true }); 
      setEditMode(false);
    } else { 
      setProfileMsg({ text: "Failed", ok: false }); 
    }
  } catch { 
    setProfileMsg({ text: "Network error", ok: false }); 
  } 
  
};

  const changePassword = async () => {
    if (!user?.id || !curPw || !newPw || !cfPw) { setPwMsg({ text: "All fields required", ok: false }); return; }
    if (newPw !== cfPw) { setPwMsg({ text: "Passwords don't match", ok: false }); return; }
    if (newPw.length < 6) { setPwMsg({ text: "Min 6 characters", ok: false }); return; }
    setSavingPw(true); setPwMsg(null);
    try {
      const res = await fetch("/api/users/change-password", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, currentPass: curPw, newPass: newPw }),
      });
      const data = await res.json();
      if (data.success) { setPwMsg({ text: "Password changed!", ok: true }); setCurPw(""); setNewPw(""); setCfPw(""); }
      else { setPwMsg({ text: data.message || "Failed", ok: false }); }
    } catch { setPwMsg({ text: "Network error", ok: false }); }
    finally { setSavingPw(false); setTimeout(() => setPwMsg(null), 3000); }
  };

  const saveNotifs = async () => {
    if (!user?.id) return;
    setSavingNotifs(true); setNotifMsg(null);
    try {
      const res = await fetch("/api/users/notifications", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, settings: notifs }),
      });
      const data = await res.json();
      if (data.success) setNotifMsg({ text: "Saved!", ok: true });
      else setNotifMsg({ text: "Failed", ok: false });
    } catch { setNotifMsg({ text: "Network error", ok: false }); }
    finally { setSavingNotifs(false); setTimeout(() => setNotifMsg(null), 3000); }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(teacherCode).then(() => {
      setCopied(true); setTimeout(() => setCopied(false), 2000);
    });
  };

  const pwStr = (pw: string) => {
    if (!pw) return 0; let s = 0;
    if (pw.length >= 6) s++; if (pw.length >= 10) s++;
    if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) s++; if (/[^A-Za-z0-9]/.test(pw)) s++; return s;
  };

  const strMeta = [
    { label: "", color: "transparent" }, { label: "Weak", color: "#f43f5e" },
    { label: "Fair", color: "#f97316" }, { label: "Good", color: "#eab308" },
    { label: "Strong", color: "#10b981" },
  ];

  const card = (children: React.ReactNode, accent = "#06b6d4") => (
    <div className="glass-x" style={{ position: "relative", borderRadius: 22, overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 0, left: "15%", right: "15%", height: 1, background: `linear-gradient(90deg,transparent,${accent}40,transparent)`, pointerEvents: "none" }} />
      {children}
    </div>
  );

  const stats = [
    { label: "Students", val: `${studentsCount}`, icon: Users,    color: "#06b6d4" },
    { label: "Courses",  val: `${coursesCount}`,  icon: BookOpen, color: "#818cf8" },
    { label: "Code",     val: teacherCode,         icon: KeyRound, color: "#a78bfa" },
  ];

  if (!user) return null;

  const Msg = ({ msg }: { msg: { text: string; ok: boolean } | null }) => {
    if (!msg) return null;
    return (
      <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", borderRadius: 12, marginBottom: 16, background: msg.ok ? "rgba(16,185,129,0.1)" : "rgba(244,63,94,0.1)", border: `1px solid ${msg.ok ? "rgba(16,185,129,0.3)" : "rgba(244,63,94,0.3)"}` }}>
        {msg.ok ? <CheckCircle2 size={16} color="#10b981" /> : <AlertCircle size={16} color="#f43f5e" />}
        <span style={{ fontSize: 13, fontWeight: 600, color: msg.ok ? "#10b981" : "#f43f5e" }}>{msg.text}</span>
      </motion.div>
    );
  };

  const PwInput = ({ val, set, placeholder, show, toggleShow }: { val: string; set: (v: string) => void; placeholder: string; show: boolean; toggleShow: () => void }) => (
    <div style={{ position: "relative" }}>
      <input type={show ? "text" : "password"} placeholder={placeholder} value={val} onChange={e => set(e.target.value)}
        style={{ width: "100%", padding: "10px 40px 10px 14px", borderRadius: 13, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.07)", color: "#fff", fontSize: 14, outline: "none", boxSizing: "border-box" as const, fontFamily: "inherit" }} />
      <button onClick={toggleShow} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.35)", display: "flex" }}>
        {show ? <EyeOff size={14} /> : <Eye size={14} />}
      </button>
    </div>
  );

  return (
    <div style={{
      minHeight: "100vh",
      background: "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(8,145,178,0.15) 0%, transparent 60%), linear-gradient(180deg,#050814 0%,#080d1a 100%)",
      padding: "24px 28px", fontFamily: "'Outfit',sans-serif", color: "#fff",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <button onClick={() => router.back()} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 13, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.06)", cursor: "pointer", color: "rgba(255,255,255,0.6)", fontSize: 13, fontWeight: 600 }}>
          <ArrowLeft size={15} /> Back
        </button>
        <span style={{ fontSize: 13, fontWeight: 700, color: "rgba(255,255,255,0.3)", letterSpacing: "0.05em" }}>TEACHER PROFILE</span>
        <button onClick={onToggle} style={{ width: 38, height: 38, borderRadius: 12, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.06)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Sun size={16} color="#fbbf24" />
        </button>
      </div>

      <div style={{ marginBottom: 14 }}>
        {card(
          <div style={{ padding: "22px 26px", display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
            <div style={{ position: "relative", flexShrink: 0 }}>
              <div style={{ width: 80, height: 80, borderRadius: "50%", overflow: "hidden", border: "3px solid rgba(6,182,212,0.4)", boxShadow: "0 4px 20px rgba(6,182,212,0.2)" }}>
                {user.avatar && user.avatar.trim() !== "" ? (
                  <img src={user.avatar} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <DefaultAvatar />
                )}
              </div>
              <div style={{ position: "absolute", bottom: 2, right: 2, width: 13, height: 13, borderRadius: "50%", background: "#10b981", border: "2px solid #050814", boxShadow: "0 0 8px rgba(16,185,129,0.6)" }} />
            </div>
            <div style={{ flex: 1, minWidth: 150 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900, color: "#fff", letterSpacing: "-0.02em" }}>{user.name}</h2>
                <span style={{ padding: "2px 10px", borderRadius: 20, background: "rgba(6,182,212,0.15)", border: "1px solid rgba(6,182,212,0.35)", fontSize: 11, fontWeight: 700, color: "#06b6d4" }}>Teacher</span>
                <span style={{ padding: "2px 10px", borderRadius: 20, background: "rgba(129,140,248,0.12)", border: "1px solid rgba(129,140,248,0.25)", fontSize: 11, fontWeight: 700, color: "#818cf8" }}>Instructor</span>
              </div>
              <p style={{ margin: "0 0 12px", fontSize: 13, color: "rgba(255,255,255,0.4)" }}>{user.email}</p>
              <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
                {stats.map(s => {
                  const Icon = s.icon;
                  return (
                    <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 12px", borderRadius: 10, background: `${s.color}12`, border: `1px solid ${s.color}28` }}>
                      <div style={{ width: 18, height: 18, borderRadius: 5, background: s.color, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 2px 6px ${s.color}50`, flexShrink: 0 }}><Icon size={10} color="white" /></div>
                      <span style={{ fontFamily: "monospace", fontSize: 13, fontWeight: 800, color: "#fff" }}>{s.val}</span>
                      <span style={{ fontSize: 11, color: "rgba(255,255,255,0.4)" }}>{s.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>, "#06b6d4"
        )}
      </div>

      <div style={{ marginBottom: 12 }}>
        {card(
          <div style={{ padding: 7, display: "flex", gap: 4 }}>
            {TABS.map(t => {
              const active = tab === t.id; const Icon = t.icon;
              return (
                <button key={t.id} onClick={() => setTab(t.id)} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "11px 14px", borderRadius: 16, border: "none", cursor: "pointer", background: active ? `${t.accent}18` : "transparent", color: active ? t.accent : "rgba(255,255,255,0.3)", fontFamily: "inherit", fontWeight: 700, fontSize: 13, boxShadow: active ? `inset 0 0 0 1px ${t.accent}30` : "none", transition: "all 0.25s", position: "relative" }}>
                  <Icon size={14} /><span>{t.label}</span>
                  {active && <div style={{ position: "absolute", bottom: 6, left: "50%", transform: "translateX(-50%)", width: 20, height: 2, borderRadius: 2, background: t.accent }} />}
                </button>
              );
            })}
          </div>, activeTab.accent
        )}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
          {card(
            <div style={{ padding: "26px 28px" }}>
              {tab === "profile" && (
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 34, height: 34, borderRadius: 10, background: "rgba(6,182,212,0.12)", border: "1px solid rgba(6,182,212,0.25)", display: "flex", alignItems: "center", justifyContent: "center" }}><User size={16} color="#06b6d4" /></div>
                      <div><p style={{ margin: 0, fontWeight: 800, fontSize: 15, color: "#fff" }}>Teacher Information</p><p style={{ margin: 0, fontSize: 12, color: "rgba(255,255,255,0.35)" }}>Manage your profile details</p></div>
                    </div>
                    {!editMode ? (
                      <button onClick={() => setEditMode(true)} style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", borderRadius: 12, border: "1px solid rgba(6,182,212,0.3)", background: "rgba(6,182,212,0.1)", color: "#06b6d4", cursor: "pointer", fontSize: 13, fontWeight: 600 }}><Pencil size={13} /> Edit Profile</button>
                    ) : (
                      <div style={{ display: "flex", gap: 8 }}>
                        <button onClick={() => { setEditMode(false); setFullName(user.name); setAvatarUrl(user.avatar || ""); }} style={{ display: "flex", alignItems: "center", gap: 5, padding: "8px 14px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.5)", cursor: "pointer", fontSize: 13 }}>
                          <X size={13} /> Cancel
                        </button>
                        <button onClick={saveProfile} disabled={savingProfile} style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", borderRadius: 12, border: "none", background: profileMsg?.ok ? "linear-gradient(135deg,#10b981,#059669)" : "linear-gradient(135deg,#0891b2,#06b6d4)", color: "white", cursor: savingProfile ? "not-allowed" : "pointer", fontSize: 13, fontWeight: 700, boxShadow: "0 4px 14px rgba(6,182,212,0.35)", opacity: savingProfile ? 0.7 : 1, transition: "all 0.3s" }}>
                          {savingProfile ? <Loader2 size={13} style={{ animation: "spin 1s linear infinite" }} /> : profileMsg?.ok ? <CheckCircle2 size={13} /> : <Check size={13} />}
                          {savingProfile ? "Saving..." : profileMsg?.ok ? "Saved!" : "Save Changes"}
                        </button>
                      </div>
                    )}
                  </div>
                  <Msg msg={profileMsg} />

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                    <div>
                      <label style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 6, fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" as const, color: "rgba(255,255,255,0.3)" }}><User size={9} /> Full Name</label>
                      {/* الإصلاح هنا: إضافة onChange للتحديث المباشر */}
                      <input 
                        value={fullName} 
                        readOnly={!editMode} 
                        onChange={e => setFullName(e.target.value)} 
                        type="text" 
                        style={{ width: "100%", padding: "10px 14px", borderRadius: 13, border: `1px solid rgba(255,255,255,${editMode ? "0.15" : "0.07"})`, background: editMode ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.04)", color: editMode ? "#fff" : "rgba(255,255,255,0.4)", fontSize: 14, outline: "none", boxSizing: "border-box" as const, fontFamily: "inherit" }} 
                      />
                    </div>
                    <div>
                      <label style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 6, fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" as const, color: "rgba(255,255,255,0.3)" }}><Mail size={9} /> Email Address</label>
                      <input value={user.email} readOnly type="email" style={{ width: "100%", padding: "10px 14px", borderRadius: 13, border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.04)", color: "rgba(255,255,255,0.4)", fontSize: 14, outline: "none", boxSizing: "border-box" as const, fontFamily: "inherit" }} />
                    </div>

                    <div style={{ gridColumn: "1/-1" }}>
                      <label style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 8, fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" as const, color: "rgba(255,255,255,0.3)" }}><User size={9} /> Profile Picture</label>
                      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: 14, borderRadius: 16, border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)" }}>
                        <div 
                          onClick={() => editMode && fileInputRef.current?.click()} 
                          style={{ width: 66, height: 66, borderRadius: "50%", overflow: "hidden", border: "2px solid rgba(6,182,212,0.45)", cursor: editMode ? "pointer" : "default", flexShrink: 0, background: "rgba(255,255,255,0.05)" }}
                        >
                          {hasAvatar ? (
                            <img src={avatarUrl} alt="avatar preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          ) : (
                            <DefaultAvatar />
                          )}
                        </div>
                        
                        {/* الـ Input File المخفي */}
                        <input 
                          ref={fileInputRef} 
                          type="file" 
                          accept="image/*" 
                          onChange={handleAvatarFile} 
                          style={{ display: "none" }} 
                        />

                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                          {/* زر اختيار الصورة - الإصلاح هنا: استدعاء click() على الـ ref */}
                          <button 
                            type="button" 
                            disabled={!editMode} 
                            onClick={() => fileInputRef.current?.click()} 
                            style={{ display: "flex", alignItems: "center", gap: 6, padding: "9px 14px", borderRadius: 12, border: "1px solid rgba(6,182,212,0.35)", background: editMode ? "rgba(6,182,212,0.12)" : "rgba(255,255,255,0.04)", color: editMode ? "#06b6d4" : "rgba(255,255,255,0.25)", cursor: editMode ? "pointer" : "not-allowed", fontSize: 13, fontWeight: 600 }}
                          >
                            <Camera size={13} /> Choose Photo
                          </button>
                          {hasAvatar && (
                            <button 
                              type="button" 
                              disabled={!editMode} 
                              onClick={() => setAvatarUrl("")} 
                              style={{ display: "flex", alignItems: "center", gap: 6, padding: "9px 14px", borderRadius: 12, border: "1px solid rgba(244,63,94,0.25)", background: editMode ? "rgba(244,63,94,0.08)" : "rgba(255,255,255,0.04)", color: editMode ? "#f43f5e" : "rgba(255,255,255,0.25)", cursor: editMode ? "pointer" : "not-allowed", fontSize: 13, fontWeight: 600 }}
                            >
                              <Trash2 size={13} /> Remove
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div style={{ gridColumn: "1/-1" }}>
                      <label style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 6, fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" as const, color: "rgba(6,182,212,0.7)" }}><KeyRound size={9} /> Teacher Invite Code</label>
                      <div style={{ position: "relative" }}>
                        <input value={teacherCode} readOnly style={{ width: "100%", padding: "10px 48px 10px 14px", borderRadius: 13, border: "1px solid rgba(6,182,212,0.3)", background: "rgba(6,182,212,0.08)", color: "#06b6d4", fontSize: 14, fontWeight: 700, fontFamily: "monospace", outline: "none", boxSizing: "border-box" as const, letterSpacing: "0.1em" }} />
                        <button onClick={copyCode} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "rgba(6,182,212,0.15)", border: "1px solid rgba(6,182,212,0.3)", borderRadius: 8, cursor: "pointer", color: "#06b6d4", display: "flex", alignItems: "center", justifyContent: "center", width: 30, height: 24 }}>
                          {copied ? <CheckCheck size={12} /> : <Copy size={12} />}
                        </button>
                      </div>
                      <p style={{ margin: "6px 0 0", fontSize: 11, color: "rgba(255,255,255,0.3)" }}>Share this code with new teachers to invite them to the platform.</p>
                    </div>
                  </div>
                </div>
              )}

              {tab === "security" && (
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 10, background: "rgba(6,182,212,0.12)", border: "1px solid rgba(6,182,212,0.25)", display: "flex", alignItems: "center", justifyContent: "center" }}><Shield size={16} color="#06b6d4" /></div>
                    <div><p style={{ margin: 0, fontWeight: 800, fontSize: 15, color: "#fff" }}>Security Settings</p><p style={{ margin: 0, fontSize: 12, color: "rgba(255,255,255,0.35)" }}>Update your password</p></div>
                  </div>
                  <Msg msg={pwMsg} />
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                    <div style={{ gridColumn: "1/-1" }}>
                      <label style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 6, fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" as const, color: "rgba(255,255,255,0.3)" }}><Fingerprint size={9} /> Current Password</label>
                      <PwInput val={curPw} set={setCurPw} placeholder="Current password" show={showPw.cur} toggleShow={() => setShowPw(p => ({ ...p, cur: !p.cur }))} />
                    </div>
                    <div>
                      <label style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 6, fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" as const, color: "rgba(255,255,255,0.3)" }}><Lock size={9} /> New Password</label>
                      <PwInput val={newPw} set={setNewPw} placeholder="New password" show={showPw.nw} toggleShow={() => setShowPw(p => ({ ...p, nw: !p.nw }))} />
                    </div>
                    <div>
                      <label style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 6, fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" as const, color: "rgba(255,255,255,0.3)" }}><Lock size={9} /> Confirm Password</label>
                      <PwInput val={cfPw} set={setCfPw} placeholder="Confirm password" show={showPw.cf} toggleShow={() => setShowPw(p => ({ ...p, cf: !p.cf }))} />
                    </div>
                  </div>
                  {newPw && (
                    <div style={{ marginTop: 14 }}>
                      <div style={{ display: "flex", gap: 5, marginBottom: 5 }}>
                        {[1,2,3,4].map(i => (<div key={i} style={{ flex: 1, height: 4, borderRadius: 4, background: pwStr(newPw) >= i ? strMeta[pwStr(newPw)].color : "rgba(255,255,255,0.08)", boxShadow: pwStr(newPw) >= i ? `0 0 6px ${strMeta[pwStr(newPw)].color}60` : "none", transition: "all 0.3s" }} />))}
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 700, color: strMeta[pwStr(newPw)].color }}>{strMeta[pwStr(newPw)].label}</span>
                    </div>
                  )}
                  <button onClick={changePassword} disabled={savingPw} style={{ marginTop: 20, display: "inline-flex", alignItems: "center", gap: 6, padding: "10px 22px", borderRadius: 13, border: "none", background: pwMsg?.ok ? "linear-gradient(135deg,#10b981,#059669)" : "linear-gradient(135deg,#0891b2,#06b6d4)", color: "white", cursor: savingPw ? "not-allowed" : "pointer", fontSize: 13, fontWeight: 700, boxShadow: "0 4px 18px rgba(6,182,212,0.3)", opacity: savingPw ? 0.7 : 1, transition: "all 0.3s" }}>
                    {savingPw ? <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> : <Save size={14} />}
                    {savingPw ? "Updating..." : "Update Password"}
                  </button>
                </div>
              )}

              {tab === "notifications" && (
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 10, background: "rgba(129,140,248,0.12)", border: "1px solid rgba(129,140,248,0.25)", display: "flex", alignItems: "center", justifyContent: "center" }}><Bell size={16} color="#818cf8" /></div>
                    <div><p style={{ margin: 0, fontWeight: 800, fontSize: 15, color: "#fff" }}>Notification Preferences</p><p style={{ margin: 0, fontSize: 12, color: "rgba(255,255,255,0.35)" }}>Choose what you want to receive</p></div>
                  </div>
                  <Msg msg={notifMsg} />
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    {NOTIFS.map(item => {
                      const on = notifs[item.key as keyof typeof notifs]; const Icon = item.icon;
                      return (
                        <div key={item.key} onClick={() => setNotifs(n => ({ ...n, [item.key]: !n[item.key as keyof typeof n] }))} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", borderRadius: 14, border: `1px solid ${on ? item.color + "30" : "rgba(255,255,255,0.07)"}`, background: on ? `${item.color}10` : "rgba(255,255,255,0.03)", cursor: "pointer", transition: "all 0.2s" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div style={{ width: 30, height: 30, borderRadius: 9, background: on ? `${item.color}18` : "rgba(255,255,255,0.05)", border: `1px solid ${on ? item.color + "35" : "rgba(255,255,255,0.08)"}`, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon size={13} color={on ? item.color : "rgba(255,255,255,0.3)"} /></div>
                            <span style={{ fontSize: 13, fontWeight: 600, color: on ? "#fff" : "rgba(255,255,255,0.35)" }}>{item.label}</span>
                          </div>
                          <Toggle on={on} set={() => setNotifs(n => ({ ...n, [item.key]: !n[item.key as keyof typeof n] }))} />
                        </div>
                      );
                    })}
                  </div>
                  <button onClick={saveNotifs} disabled={savingNotifs} style={{ marginTop: 18, display: "inline-flex", alignItems: "center", gap: 6, padding: "10px 22px", borderRadius: 13, border: "none", background: notifMsg?.ok ? "linear-gradient(135deg,#10b981,#059669)" : "linear-gradient(135deg,#4f46e5,#6366f1)", color: "white", cursor: savingNotifs ? "not-allowed" : "pointer", fontSize: 13, fontWeight: 700, boxShadow: "0 4px 18px rgba(79,70,229,0.35)", opacity: savingNotifs ? 0.7 : 1, transition: "all 0.3s" }}>
                    {savingNotifs ? <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> : <Save size={14} />}
                    {savingNotifs ? "Saving..." : notifMsg?.ok ? "Saved!" : "Save Preferences"}
                  </button>
                </div>
              )}
            </div>,
            activeTab.accent
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}