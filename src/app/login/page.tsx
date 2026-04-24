// src/app/login/page.tsx
"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Lock, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { GlassScene } from "@/components/glass/GlassScene";
import { AlertCircle, Loader2 } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { UserRole } from "@/types/dashboard";

export default function LoginPage() {
  const router      = useRouter();
  const { setUser } = useUser();

  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();

      if (data.message === "No account found with this email") {
        setError("This email is not registered. Please sign up first.");
        return;
      }
      if (data.message === "Incorrect password") {
        setError("Incorrect password. Please try again.");
        return;
      }
      if (!data.success) {
        setError(data.message || "Login failed. Please try again.");
        return;
      }

      // ============================================
      // الحل النهائي: تجاهل قيمة assessmentDone من الخادم
      // واجعلها true قسراً
      // ============================================
      const userObj = {
        id:             String(data.user.userId),
        name:           data.user.fullName,
        email:          data.user.email,
        role:           String(data.user.role).toLowerCase() === "teacher"
                          ? UserRole.TEACHER
                          : UserRole.STUDENT,
        avatar:         data.user.profilePicture
                          || `https://picsum.photos/seed/${data.user.userId}/200`,
        streak:         data.user.streak         ?? 0,
        points:         data.user.points         ?? 0,
        level:          data.user.level          ?? 1,
        assessmentDone: true,  // ← مهم جداً: تجاهل الخادم واجعلها true
      };

      localStorage.setItem("user", JSON.stringify({ ...userObj, userId: data.user.userId }));
      setUser(userObj as any);

      // مباشرة إلى لوحة التحكم (لا تمر على /assessment أبداً)
      router.push("/dashboard");

    } catch {
      setError("Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <GlassScene />
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-6">
            <Link href="/" className="text-sm"
              style={{ color: "var(--txt-3)", fontFamily: "'JetBrains Mono', monospace" }}>
              ← Back to home
            </Link>
          </div>

          <div className="glass-xx p-10">
            <div className="text-center mb-8">
              <div className="text-3xl font-black mb-1" style={{ fontFamily: "'Outfit', sans-serif" }}>
                <span className="text-grad-primary">Engi</span>
                <span style={{ color: "var(--txt)" }}>Dev</span>
              </div>
              <h1 className="text-2xl font-black mt-4 mb-1"
                style={{ color: "var(--txt)", fontFamily: "'Outfit', sans-serif", letterSpacing: "-0.02em" }}>
                Welcome back
              </h1>
              <p className="text-sm" style={{ color: "var(--txt-2)" }}>
                Sign in to continue your learning
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              {error && (
                <motion.div className="flex items-start gap-3 p-4 rounded-2xl">
                  <AlertCircle className="w-5 h-5" />
                  <p>{error}</p>
                </motion.div>
              )}

              <div className="space-y-2">
                <label className="text-xs font-semibold"
                  style={{ color: "var(--txt-2)", fontFamily: "'Outfit', sans-serif" }}>
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "var(--txt-3)" }} />
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com" className="glass-input"
                    style={{ paddingLeft: "2.5rem" }} required disabled={loading} />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold" style={{ color: "var(--txt-2)" }}>
                  Password
                </label>
                <div className="glass flex items-center gap-3 px-4 py-3">
                  <Lock className="w-4 h-4" style={{ color: "var(--txt-3)" }} />
                  <input
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="•••••••••"
                    required
                    className="flex-1 bg-transparent outline-none text-sm"
                    style={{ color: "var(--txt)" }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    style={{ color: "var(--txt-3)" }}
                  >
                    {showPass
                      ? <EyeOff className="w-4 h-4" />
                      : <Eye    className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="rounded" style={{ accentColor: "#4f46e5" }} />
                  <span className="text-xs" style={{ color: "var(--txt-2)" }}>Remember me</span>
                </label>
                <Link href="/forgot-password" className="text-xs" style={{ color: "#818cf8" }}>
                  Forgot password?
                </Link>
              </div>

              <button type="submit" disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2"
                style={{ padding: "13px", fontSize: "0.95rem" }}>
                {loading
                  ? <Loader2 className="w-5 h-5 animate-spin" />
                  : <><span>Sign In</span><ArrowRight className="w-4 h-4" /></>
                }
              </button>
            </form>

            <p className="text-center text-sm mt-6" style={{ color: "var(--txt-3)" }}>
              Don't have an account?{" "}
              <Link href="/signup" className="font-semibold" style={{ color: "#818cf8" }}>Sign up</Link>
            </p>
          </div>
        </motion.div>
      </div>
    </>
  );
}