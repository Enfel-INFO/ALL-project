"use client";
// src/app/signup/page.tsx
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, User, ArrowRight, KeyRound, GraduationCap, BookOpen, Loader2, Eye, EyeOff } from "lucide-react";
import { GlassScene } from "@/components/glass/GlassScene";
import { useUser } from "@/context/UserContext";
import { UserRole } from "@/types/dashboard";

export default function SignUpPage() {
  const [formData, setFormData] = useState({
    fullName: "", 
    email: "", 
    password: "", 
    confirmPassword: "", 
    teacherCode: "",
  });
  const [isTeacher, setIsTeacher] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  
  const router = useRouter();
  const { setUser } = useUser();

  // ✅ 1. الدالة handleChange معرفة برا
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (formData.password !== formData.confirmPassword) { setError("Passwords do not match"); return; }
    if (formData.password.length < 6) { setError("Password must be at least 6 characters"); return; }

    setLoading(true);
    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email:       formData.email,
          password:    formData.password,
          fullName:    formData.fullName,
          skillLevel:  "beginner",
          teacherCode: isTeacher ? formData.teacherCode : undefined,
        }),
      });
      const data = await response.json();

      if (data.success) {
        localStorage.setItem("user", JSON.stringify({
          userId:         data.userId,
          email:          data.email,
          fullName:       data.fullName,
          role:           data.role,
          skillLevel:     data.skillLevel,
          streak:         0,
          points:         0,
          level:          1,
          assessmentDone: false,
        }));
        setUser({
          id:             String(data.userId),
          name:           data.fullName,
          email:          data.email,
          // ✅ 2. المقارنة بـ toLowerCase() باش نحبسو المشكل ديال TEACHER/teacher
          role:           String(data.role).toLowerCase() === "teacher"
                            ? UserRole.TEACHER
                            : UserRole.STUDENT,
          avatar:         `https://picsum.photos/seed/${data.userId}/200`,
          streak:         0,
          points:         0,
          level:          1,
          assessmentDone: false,
        });

        if (String(data.role).toLowerCase() === "teacher") {
          router.push("/dashboard");
        } else {
          router.push("/assessment");
        }

      } else {
        setError(data.message || "Sign up failed");
      }
    } catch {
      setError("Connection error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ 3. mainFields معرفة برا قبل الـ return
  const mainFields = [
    { id: "fullName",        label: "Full Name",        type: "text",     placeholder: "John Doe",              icon: User },
    { id: "email",           label: "Email Address",    type: "email",    placeholder: "you@example.com",       icon: Mail },
    { id: "password",        label: "Password",         type: "password", placeholder: "Create a password",     icon: Lock },
    { id: "confirmPassword", label: "Confirm Password", type: "password", placeholder: "Confirm your password", icon: Lock },
  ] as const;

  return (
    <>
      <GlassScene />
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-6">
            <Link href="/" className="text-sm" style={{ color: "var(--txt-3)", fontFamily: "'JetBrains Mono', monospace" }}>
              ← Back to home
            </Link>
          </div>

          <div className="glass-xx p-10">
            <div className="text-center mb-8">
              <div className="text-3xl font-black mb-1" style={{ fontFamily: "'Outfit', sans-serif" }}>
                <span className="text-grad-primary">Engi</span>
                <span style={{ color: "var(--txt)" }}>Dev</span>
              </div>
              <h1 className="text-2xl font-black mt-4 mb-1" style={{ color: "var(--txt)", fontFamily: "'Outfit', sans-serif", letterSpacing: "-0.02em" }}>
                Create account
              </h1>
              <p className="text-sm" style={{ color: "var(--txt-2)" }}>Start your English learning journey</p>
            </div>

            {/* Role Toggle */}
            <div className="flex p-1 rounded-2xl mb-6" style={{ background: "var(--gl-fill)", border: "1px solid var(--gl-stroke)" }}>
              {[
                { label: "Student", value: false, icon: BookOpen },
                { label: "Teacher", value: true,  icon: GraduationCap },
              ].map(({ label, value, icon: Icon }) => (
                <motion.button key={label} type="button" whileTap={{ scale: 0.97 }}
                  onClick={() => { setIsTeacher(value); setFormData(f => ({ ...f, teacherCode: "" })); setError(""); }}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm transition-all"
                  style={{
                    background: isTeacher === value ? "var(--grad-primary)" : "transparent",
                    color:      isTeacher === value ? "#fff" : "var(--txt-3)",
                    boxShadow:  isTeacher === value ? "0 4px 14px rgba(79,70,229,0.35)" : "none",
                  }}>
                  <Icon className="w-4 h-4" />{label}
                </motion.button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                  className="px-4 py-3 rounded-xl text-sm"
                  style={{ background: "rgba(244,63,94,0.15)", border: "1px solid rgba(244,63,94,0.3)", color: "#fb7185" }}>
                  {error}
                </motion.div>
              )}

              {/* ✅ 4. تصحيح الـ JSX (إزالة الـ < الزايدة) */}
              {mainFields.map(({ id, label, type, placeholder, icon: Icon }) => (
                <div key={id} className="space-y-1">
                  <label htmlFor={id} className="text-xs font-semibold"
                    style={{ color: "var(--txt-2)", fontFamily: "'Outfit', sans-serif" }}>{label}</label>
                  <div className="relative">
                    <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "var(--txt-3)" }} />
                    <input id={id} name={id} type={type} value={formData[id]} onChange={handleChange}
                      placeholder={placeholder} className="glass-input" style={{ paddingLeft: "2.5rem" }}
                      required disabled={loading} />
                  </div>
                </div>
              ))}

              <AnimatePresence>
                {isTeacher && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
                    <div className="space-y-1">
                      <label htmlFor="teacherCode" className="text-xs font-semibold flex items-center gap-1.5"
                        style={{ color: "#818cf8", fontFamily: "'Outfit', sans-serif" }}>
                        <KeyRound className="w-3.5 h-3.5" />Teacher Invite Code
                      </label>
                      <div className="relative">
                        <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#818cf8" }} />
                        <input id="teacherCode" name="teacherCode" type="text" value={formData.teacherCode}
                          onChange={handleChange} placeholder="Enter your invite code" className="glass-input"
                          style={{ paddingLeft: "2.5rem", border: "1px solid rgba(129,140,248,0.5)", background: "rgba(79,70,229,0.08)" }}
                          required disabled={loading} autoComplete="off" />
                      </div>
                      <p className="text-xs pt-0.5" style={{ color: "var(--txt-3)" }}>
                        Ask your institution admin for an invite code.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex items-start gap-2 pt-1">
                <input type="checkbox" id="terms" className="mt-1 rounded" style={{ accentColor: "#4f46e5" }} required />
                <label htmlFor="terms" className="text-xs" style={{ color: "var(--txt-2)" }}>
                  I agree to the <Link href="/terms" style={{ color: "#818cf8" }}>Terms of Service</Link>{" "}
                  and <Link href="/privacy" style={{ color: "#818cf8" }}>Privacy Policy</Link>
                </label>
              </div>

              <button type="submit" disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2"
                style={{ padding: "13px", fontSize: "0.95rem", marginTop: "8px" }}>
                {loading ? "Creating Account..." : "Create Account"}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            <p className="text-center text-sm mt-6" style={{ color: "var(--txt-3)" }}>
              Already have an account?{" "}
              <Link href="/login" className="font-semibold" style={{ color: "#818cf8" }}>Sign in</Link>
            </p>
          </div>
        </motion.div>
      </div>
    </>
  );
}