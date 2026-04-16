"use client";

import { useUser } from "@/context/UserContext";
import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Plus,
  Search,
  FileText,
  Clock,
  Users,
  Trash2,
  Eye,
  Edit,
} from "lucide-react";
import { UserRole } from "@/types/dashboard";

interface Assessment {
  id: number;
  title: string;
  description: string;
  course_id: number;
  course_name: string;
  time_limit: number;
  max_attempts: number;
  is_published: boolean;
  created_at: string;
  question_count: number;
  type: string;
}

function getStoredUserId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem("user");
    if (!raw) return null;
    const data = JSON.parse(raw);
    return data?.id ? String(data.id) : null;
  } catch {
    return null;
  }
}

export default function TeacherAssessmentsPage() {
  const { user, loading } = useUser();
  const router = useRouter();

  const isReady = !loading && !!user;

  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const hasFetchedRef = useRef(false);
  const isFetchingRef = useRef(false);

  const fetchAssessments = useCallback(async () => {
    const userId = getStoredUserId();
    if (!userId || isFetchingRef.current) return;

    isFetchingRef.current = true;
    setIsLoadingData(true);
    setError("");

    try {
      // FIX: Use created_by (API now accepts both teacherId and created_by)
      const res = await fetch(`/api/assessments?created_by=${userId}`);
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.details || errData.error || "Failed to fetch assessments");
      }
      const data = await res.json();
      setAssessments(data.assessments || []);
    } catch (err: any) {
      setError(err.message || "Error loading assessments");
    } finally {
      setIsLoadingData(false);
      isFetchingRef.current = false;
    }
  }, []);

  useEffect(() => {
    if (isReady && !hasFetchedRef.current) {
      hasFetchedRef.current = true;
      fetchAssessments();
    }
  }, [isReady, fetchAssessments]);

  const hasHadUserRef = useRef(false);
  useEffect(() => {
    if (user) hasHadUserRef.current = true;
  }, [user]);

  useEffect(() => {
    if (!loading && !user && !hasHadUserRef.current) {
      router.push("/login");
    }
  }, [loading, user, router]);

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this assessment?")) return;
    try {
      const res = await fetch(`/api/assessments/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setAssessments((prev) => prev.filter((a) => a.id !== id));
    } catch {
      alert("Error deleting assessment");
    }
  };

  const filtered = assessments.filter(
    (a) =>
      a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (a.course_name || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ position: "relative", minHeight: "100%" }}>
      {/* Skeleton while auth loads */}
      {!isReady && (
        <div className="animate-pulse" style={{ padding: 32 }}>
          <div style={{ height: 28, width: "40%", background: "rgba(255,255,255,0.06)", borderRadius: 8, marginBottom: 24 }} />
          <div style={{ height: 44, width: "100%", background: "rgba(255,255,255,0.06)", borderRadius: 10, marginBottom: 24 }} />
          {[1, 2, 3].map((i) => (
            <div key={i} style={{ height: 100, background: "rgba(255,255,255,0.04)", borderRadius: 12, marginBottom: 12 }} />
          ))}
        </div>
      )}

      {/* Main content — always mounted */}
      <div style={{ visibility: isReady ? "visible" : "hidden" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 700, color: "var(--txt, #fff)", margin: 0 }}>Assessments</h1>
            <p style={{ fontSize: 14, color: "var(--txt, rgba(255,255,255,0.5))", margin: "4px 0 0" }}>Manage your quizzes and exams</p>
          </div>
          <Link
            href="/dashboard/teacher/assessments/create"
            style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              padding: "10px 20px",
              background: "linear-gradient(135deg, #6c63ff, #3b82f6)",
              color: "#fff", borderRadius: 10, textDecoration: "none",
              fontWeight: 600, fontSize: 14,
            }}
          >
            <Plus size={18} />
            Create Assessment
          </Link>
        </div>

        {/* Search */}
        <div style={{ position: "relative", marginBottom: 24 }}>
          <Search size={18} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.4)" }} />
          <input
            type="text"
            placeholder="Search assessments…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: "100%", padding: "12px 14px 12px 42px",
              background: "rgba(255,255,255,0.05)",
              border: "1px solid var(--gl-stroke, rgba(255,255,255,0.08))",
              borderRadius: 10, color: "var(--txt, #fff)", fontSize: 14, outline: "none",
            }}
          />
        </div>

        {/* Error */}
        {error && (
          <div style={{ padding: "12px 16px", background: "rgba(255,59,48,0.1)", border: "1px solid rgba(255,59,48,0.2)", borderRadius: 10, color: "#ff6b6b", marginBottom: 20, fontSize: 14 }}>
            {error}
          </div>
        )}

        {/* Loading */}
        {isReady && isLoadingData && (
          <div style={{ textAlign: "center", padding: 48, color: "rgba(255,255,255,0.4)" }}>
            Loading assessments…
          </div>
        )}

        {/* Empty */}
        {isReady && !isLoadingData && filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: 64, color: "rgba(255,255,255,0.4)" }}>
            <FileText size={48} style={{ margin: "0 auto 16px", opacity: 0.3 }} />
            <p style={{ fontSize: 16, margin: "0 0 8px" }}>No assessments found</p>
            <p style={{ fontSize: 13, margin: 0 }}>Create your first assessment to get started</p>
          </div>
        )}

        {/* Cards */}
        {isReady && !isLoadingData && filtered.map((assessment) => (
          <div
            key={assessment.id}
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid var(--gl-stroke, rgba(255,255,255,0.08))",
              borderRadius: 12, padding: 20, marginBottom: 12,
              transition: "border-color 0.2s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.borderColor = "rgba(108,99,255,0.3)")}
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--gl-stroke, rgba(255,255,255,0.08))")}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 600, color: "var(--txt, #fff)", margin: 0 }}>{assessment.title}</h3>
                  <span style={{
                    fontSize: 11, padding: "3px 8px", borderRadius: 6, fontWeight: 600,
                    background: assessment.is_published ? "rgba(52,199,89,0.15)" : "rgba(255,149,0,0.15)",
                    color: assessment.is_published ? "#34c759" : "#ff9500",
                  }}>
                    {assessment.is_published ? "Published" : "Draft"}
                  </span>
                </div>
                <p style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", margin: "0 0 12px" }}>{assessment.description || "No description"}</p>
                <div style={{ display: "flex", gap: 16, fontSize: 12, color: "rgba(255,255,255,0.4)" }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}><FileText size={14} />{assessment.question_count || 0} questions</span>
                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}><Clock size={14} />{assessment.time_limit || 30} min</span>
                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}><Users size={14} />{assessment.max_attempts || 1} attempts</span>
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Link
                  href={`/dashboard/teacher/assessments/${assessment.id}`}
                  style={{
                    background: "rgba(108,99,255,0.1)", border: "none", borderRadius: 8,
                    padding: "8px 12px", color: "#6c63ff", cursor: "pointer", fontSize: 13,
                    display: "flex", alignItems: "center", gap: 4, textDecoration: "none",
                  }}
                >
                  <Eye size={14} /> View
                </Link>
                <button
                  onClick={() => handleDelete(assessment.id)}
                  style={{ background: "rgba(255,59,48,0.1)", border: "none", borderRadius: 8, padding: "8px 12px", color: "#ff3b30", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", gap: 4 }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}