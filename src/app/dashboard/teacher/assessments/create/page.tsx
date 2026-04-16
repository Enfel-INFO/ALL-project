"use client";

import { useState, useRef, useEffect } from "react";
import { useUser } from "@/context/UserContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, AlertCircle } from "lucide-react";

function getStoredUser() {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function CreateAssessmentPage() {
  const { user, loading } = useUser();
  const router = useRouter();
  const isReady = !loading && !!user;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [courseId, setCourseId] = useState("");
  const [assessmentType, setAssessmentType] = useState("module_quiz");
  const [timeLimit, setTimeLimit] = useState(30);
  const [maxAttempts, setMaxAttempts] = useState(1);
  const [passingScore, setPassingScore] = useState(50);
  const [courses, setCourses] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const hasHadUserRef = useRef(false);
  useEffect(() => {
    if (user) hasHadUserRef.current = true;
  }, [user]);
  useEffect(() => {
    if (!loading && !user && !hasHadUserRef.current) router.push("/login");
  }, [loading, user, router]);

  // Fetch teacher's courses for dropdown
  useEffect(() => {
    if (!isReady) return;
    const userData = getStoredUser();
    if (!userData?.id) return;

    fetch(`/api/courses?created_by=${userData.id}`)
      .then((res) => res.json())
      .then((data) => setCourses(data.courses || []))
      .catch(() => setCourses([]));
  }, [isReady]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const userData = getStoredUser();
      if (!userData?.id) {
        setError("Not logged in");
        return;
      }

      const res = await fetch("/api/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || null,
          type: assessmentType,
          course_id: courseId || null,
          time_limit: timeLimit,
          max_attempts: maxAttempts,
          passing_score: passingScore,
          is_published: false,
          created_by: userData.id,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        router.push(`/dashboard/teacher/assessments/${data.id}`);
      } else {
        const errData = await res.json().catch(() => ({}));
        setError(
          errData.details || errData.error || "Failed to create assessment",
        );
      }
    } catch (err: any) {
      setError(err.message || "Network error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ position: "relative", minHeight: "100%" }}>
      {/* Skeleton while auth loads */}
      {!isReady && (
        <div
          className="animate-pulse flex items-center justify-center"
          style={{ minHeight: 400 }}
        >
          <div
            className="w-10 h-10 rounded-full border-4 animate-spin"
            style={{
              borderColor: "var(--gl-stroke)",
              borderTopColor: "#6366f1",
            }}
          />
        </div>
      )}

      <div style={{ visibility: isReady ? "visible" : "hidden" }}>
        <nav className="glass sticky top-0 z-50 border-b border-white/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center gap-4">
            <Link
              href="/dashboard/teacher/assessments"
              className="text-white/60 hover:text-white transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1
              style={{
                fontSize: 20,
                fontWeight: 700,
                color: "var(--txt, #fff)",
                margin: 0,
              }}
            >
              Create Assessment
            </h1>
          </div>
        </nav>

        <main className="max-w-2xl mx-auto px-4 py-8 w-full">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="px-4 py-3 rounded-lg bg-red-400/10 border border-red-400/20 text-red-400 text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" /> {error}
              </div>
            )}

            <div>
              <label className="text-sm text-white/60 mb-1 block">
                Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="input-glass w-full px-4 py-2 rounded-lg text-white"
                placeholder="e.g. Chapter 3 Quiz"
              />
            </div>

            <div>
              <label className="text-sm text-white/60 mb-1 block">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="input-glass w-full px-4 py-2 rounded-lg text-white h-24 resize-none"
                placeholder="Optional description..."
              />
            </div>

            {courses.length > 0 && (
              <div>
                <label className="text-sm text-white/60 mb-1 block">
                  Course
                </label>
                <select
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  className="input-glass w-full px-4 py-2 rounded-lg text-white bg-transparent"
                >
                  <option value="" className="bg-[#1a1a2e]">
                    No course
                  </option>
                  {courses.map((c: any) => (
                    <option key={c.id} value={c.id} className="bg-[#1a1a2e]">
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="text-sm text-white/60 mb-1 block">Type</label>
              <select
                value={assessmentType}
                onChange={(e) => setAssessmentType(e.target.value)}
                className="input-glass w-full px-4 py-2 rounded-lg text-white bg-transparent"
              >
                <option value="module_quiz" className="bg-[#1a1a2e]">
                  Module Quiz
                </option>
                <option value="course_final" className="bg-[#1a1a2e]">
                  Course Final
                </option>
                <option value="practice" className="bg-[#1a1a2e]">
                  Practice
                </option>
              </select>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-sm text-white/60 mb-1 block">
                  Time Limit (min)
                </label>
                <input
                  type="number"
                  value={timeLimit}
                  onChange={(e) => setTimeLimit(Number(e.target.value))}
                  className="input-glass w-full px-4 py-2 rounded-lg text-white"
                  min={1}
                />
              </div>
              <div>
                <label className="text-sm text-white/60 mb-1 block">
                  Max Attempts
                </label>
                <input
                  type="number"
                  value={maxAttempts}
                  onChange={(e) => setMaxAttempts(Number(e.target.value))}
                  className="input-glass w-full px-4 py-2 rounded-lg text-white"
                  min={1}
                />
              </div>
              <div>
                <label className="text-sm text-white/60 mb-1 block">
                  Passing Score
                </label>
                <input
                  type="number"
                  value={passingScore}
                  onChange={(e) => setPassingScore(Number(e.target.value))}
                  className="input-glass w-full px-4 py-2 rounded-lg text-white"
                  min={0}
                  max={100}
                />
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Link
                href="/dashboard/teacher/assessments"
                className="flex-1 px-4 py-2 rounded-lg text-center border border-white/10 text-white/60 hover:text-white transition"
                style={{ textDecoration: "none" }}
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={!title.trim() || saving}
                className="flex-1 btn-primary px-4 py-2 rounded-lg disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {saving ? (
                  "Creating..."
                ) : (
                  <>
                    <Save className="w-4 h-4" /> Create Assessment
                  </>
                )}
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
