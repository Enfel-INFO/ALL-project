"use client";
// src/app/login/page.tsx
import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Lock, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GlassScene } from "@/components/glass/GlassScene";
import { useUser } from "@/context/UserContext";
import { UserRole } from "@/types/dashboard";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { setUser } = useUser();

  const handleSubmit = async (e: React.FormEvent) => {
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

      if (data.success) {
        localStorage.setItem("user", JSON.stringify({
          userId:         data.userId,
          email:          data.email,
          fullName:       data.fullName,
          role:           data.role,
          skillLevel:     data.skillLevel,
          currentLevel:   data.currentLevel,
          profilePicture: data.profilePicture,
          streak: data.streak ?? 0,
          points: data.points ?? 0,
          level:  data.level  ?? 1,
        }));

        setUser({
          id:     String(data.userId),
          name:   data.fullName,
          email:  data.email,
          role:   data.role === "teacher" ? UserRole.TEACHER : UserRole.STUDENT,
          avatar: data.profilePicture ?? `https://picsum.photos/seed/${data.userId}/200`,
          streak: data.streak ?? 0,
          points: data.points ?? 0,
          level:  data.level  ?? 1,
        });

        router.push("/dashboard");
      } else {
        setError(data.message || "Login failed");
      }
    } catch {
      setError("Connection error. Please try again.");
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

            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="px-4 py-3 rounded-xl text-sm"
                  style={{ background: "rgba(244,63,94,0.15)", border: "1px solid rgba(244,63,94,0.3)", color: "#fb7185" }}>
                  {error}
                </div>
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
                <label className="text-xs font-semibold"
                  style={{ color: "var(--txt-2)", fontFamily: "'Outfit', sans-serif" }}>
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "var(--txt-3)" }} />
                  <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                    placeholder="Enter your password" className="glass-input"
                    style={{ paddingLeft: "2.5rem" }} required disabled={loading} />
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
                {loading ? "Signing in..." : "Sign In"}
                {!loading && <ArrowRight className="w-4 h-4" />}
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