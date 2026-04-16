"use client";

import { useState, useEffect, useRef } from "react";
import { useUser } from "@/context/UserContext";
import { useRouter, useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Plus, Trash2, Check, AlertCircle } from "lucide-react";
import Link from "next/link";

function getStoredUser() {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export default function AssessmentDetailPage() {
  const { user, loading } = useUser();
  const router = useRouter();
  const params = useParams();
  const assessmentId = Number(params.id);

  const isReady = !loading && !!user;

  const [assessment, setAssessment] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);

  const [showAddQ, setShowAddQ] = useState(false);
  const [qForm, setQForm] = useState({
    question_text: "",
    question_type: "multiple_choice" as "multiple_choice" | "true_false" | "short_answer",
    points: 1,
    options: [
      { option_text: "", is_correct: false },
      { option_text: "", is_correct: false },
      { option_text: "", is_correct: false },
      { option_text: "", is_correct: false },
    ],
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const hasFetchedRef = useRef(false);

  const hasHadUserRef = useRef(false);
  useEffect(() => { if (user) hasHadUserRef.current = true; }, [user]);
  useEffect(() => {
    if (!loading && !user && !hasHadUserRef.current) {
      router.push("/login");
    }
  }, [loading, user, router]);

  const fetchDetail = async () => {
    // Don't show full-page loading on refetch — only on first load
    if (!hasLoadedOnce) setIsLoadingData(true);

    try {
      const userData = getStoredUser();
      if (!userData?.id) return;

      const res = await fetch(`/api/assessments/${assessmentId}?user_id=${userData.id}`);
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || errData.error || `Error ${res.status}`);
      }
      const data = await res.json();
      setAssessment(data.assessment || null);
      setQuestions(data.assessment?.questions || data.questions || []);
      setHasLoadedOnce(true);
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsLoadingData(false);
    }
  };

  useEffect(() => {
    if (isReady && !hasFetchedRef.current) {
      hasFetchedRef.current = true;
      fetchDetail();
    }
  }, [isReady, assessmentId]);

  // When switching question type, reset options
  useEffect(() => {
    if (qForm.question_type === "true_false") {
      setQForm(f => ({
        ...f,
        options: [
          { option_text: "True", is_correct: false },
          { option_text: "False", is_correct: false },
        ],
      }));
    } else if (qForm.question_type === "multiple_choice") {
      setQForm(f => ({
        ...f,
        options: [
          { option_text: "", is_correct: false },
          { option_text: "", is_correct: false },
          { option_text: "", is_correct: false },
          { option_text: "", is_correct: false },
        ],
      }));
    }
  }, [qForm.question_type]);

  const addQuestion = async () => {
    if (!qForm.question_text.trim()) { setError("Question text is required"); return; }

    if (qForm.question_type === "multiple_choice") {
      const filledOptions = qForm.options.filter(o => o.option_text.trim());
      if (filledOptions.length < 2) { setError("Need at least 2 options"); return; }
      if (!filledOptions.some(o => o.is_correct)) { setError("Mark one option as correct"); return; }
    }

    if (qForm.question_type === "true_false") {
      if (!qForm.options.some(o => o.is_correct)) { setError("Mark True or False as correct"); return; }
    }

    setSaving(true);
    setError("");

    try {
      const userData = getStoredUser();
      if (!userData?.id) return;

      const options = qForm.question_type === "short_answer"
        ? []
        : qForm.options.filter(o => o.option_text.trim()).map((o, i) => ({
            option_text: o.option_text.trim(),
            is_correct: o.is_correct,
            order_index: i,
          }));

      const res = await fetch(`/api/assessments/${assessmentId}/questions?user_id=${userData.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question_text: qForm.question_text.trim(),
          question_type: qForm.question_type,
          points: qForm.points,
          options,
        }),
      });

      if (res.ok) {
        setShowAddQ(false);
        setQForm({
          question_text: "", question_type: "multiple_choice", points: 1,
          options: [
            { option_text: "", is_correct: false },
            { option_text: "", is_correct: false },
            { option_text: "", is_correct: false },
            { option_text: "", is_correct: false },
          ],
        });
        fetchDetail(); // Refresh the questions list
      } else {
        const errData = await res.json().catch(() => ({}));
        setError(errData.error || errData.message || "Failed to add question");
      }
    } catch (err: any) {
      setError(err.message || "Network error");
    } finally {
      setSaving(false);
    }
  };

  const deleteQuestion = async (questionId: number) => {
    if (!confirm("Delete this question?")) return;
    try {
      await fetch(`/api/assessments/${assessmentId}/questions/${questionId}`, { method: "DELETE" });
      fetchDetail();
    } catch (err) { console.error(err); }
  };

  const togglePublish = async () => {
    if (!assessment) return;
    try {
      await fetch(`/api/assessments/${assessmentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_published: !assessment.is_published }),
      });
      fetchDetail();
    } catch (err) { console.error(err); }
  };

  const typeLabel = (t: string) =>
    t === "module_quiz" ? "Module Quiz" : t === "course_final" ? "Course Final" : "Practice";

  return (
    <div style={{ position: "relative", minHeight: "100%" }}>
      {/* ============================================ */}
      {/* INITIAL SKELETON — only shows before first load */}
      {/* (same pattern as create course page)         */}
      {/* ============================================ */}
      {!hasLoadedOnce && (
        <div className="animate-pulse" style={{ padding: 32 }}>
          <div style={{ height: 28, width: "40%", background: "rgba(255,255,255,0.06)", borderRadius: 8, marginBottom: 24 }} />
          <div style={{ height: 80, background: "rgba(255,255,255,0.04)", borderRadius: 12, marginBottom: 12 }} />
          <div style={{ height: 80, background: "rgba(255,255,255,0.04)", borderRadius: 12 }} />
        </div>
      )}

      {/* Not found — only show after we've loaded and there's no assessment */}
      {hasLoadedOnce && !assessment && (
        <div className="flex items-center justify-center" style={{ minHeight: 300 }}>
          <div className="text-white/40">Assessment not found</div>
        </div>
      )}

      {/* ============================================ */}
      {/* ACTUAL CONTENT — always mounted after load,  */}
      {/* hidden via visibility (NOT unmounted!)        */}
      {/* NO early returns that unmount this tree       */}
      {/* ============================================ */}
      {assessment && (
        <div
          style={{
            visibility: isReady && hasLoadedOnce ? "visible" : "hidden",
            minHeight: "100%",
          }}
        >
          <nav className="glass sticky top-0 z-50 border-b border-white/5">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Link href="/dashboard/teacher/assessments" className="text-white/60 hover:text-white transition">
                  <ArrowLeft className="w-5 h-5" />
                </Link>
                <div>
                  <h1 className="text-lg font-bold text-white">{assessment.title}</h1>
                  <p className="text-xs text-white/40">
                    {typeLabel(assessment.type || assessment.assessment_type || "")} · {assessment.course_name || "No course"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm text-white/40">{questions.length} questions</span>
                <button
                  onClick={togglePublish}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    assessment.is_published
                      ? "bg-green-400/10 text-green-400 hover:bg-green-400/20"
                      : "bg-yellow-400/10 text-yellow-400 hover:bg-yellow-400/20"
                  }`}
                >
                  {assessment.is_published ? "Unpublish" : "Publish"}
                </button>
              </div>
            </div>
          </nav>

          <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-white">Questions</h2>
              <button
                onClick={() => { setError(""); setShowAddQ(true); }}
                className="btn-primary flex items-center gap-2 px-4 py-2 rounded-lg text-sm"
              >
                <Plus className="w-4 h-4" /> Add Question
              </button>
            </div>

            {questions.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-white/40 mb-4">No questions yet. Add your first question!</p>
                <button
                  onClick={() => { setError(""); setShowAddQ(true); }}
                  className="btn-primary px-6 py-3 rounded-lg"
                >
                  Add Question
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {questions.map((q, i) => (
                  <motion.div
                    key={q.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="glass-card p-5 rounded-xl"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start gap-3 flex-1">
                        <span className="text-white/30 text-sm font-mono mt-0.5">Q{i + 1}</span>
                        <div className="flex-1">
                          <p className="text-white">{q.question_text}</p>
                          <div className="flex items-center gap-3 mt-1 text-xs text-white/40">
                            <span className="capitalize">{q.question_type?.replace("_", " ")}</span>
                            <span>{q.points} pt{(q.points as number) > 1 ? "s" : ""}</span>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => deleteQuestion(q.id)}
                        className="text-red-400/60 hover:text-red-400 transition p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {q.options && q.options.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
                        {q.options.map((opt: any, oi: number) => (
                          <div
                            key={opt.id || oi}
                            className={`px-3 py-2 rounded-lg text-sm flex items-center gap-2 ${
                              opt.is_correct
                                ? "bg-green-400/10 text-green-400 border border-green-400/20"
                                : "bg-white/5 text-white/60"
                            }`}
                          >
                            {opt.is_correct ? (
                              <Check className="w-3 h-3 shrink-0" />
                            ) : (
                              <div className="w-3 h-3 shrink-0 rounded-full border border-white/20" />
                            )}
                            {opt.option_text}
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </main>
        </div>
      )}

      {/* Add Question Modal — outside the visibility wrapper so it always works */}
      <AnimatePresence>
        {showAddQ && (
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => { setShowAddQ(false); setError(""); }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card p-6 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <h2 className="text-lg font-bold text-white mb-4">Add Question</h2>

              {error && (
                <div className="mb-4 px-4 py-3 rounded-lg bg-red-400/10 border border-red-400/20 text-red-400 text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" /> {error}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="text-sm text-white/60 mb-1 block">Question Text *</label>
                  <textarea
                    value={qForm.question_text}
                    onChange={e => setQForm(f => ({ ...f, question_text: e.target.value }))}
                    className="input-glass w-full px-4 py-2 rounded-lg text-white h-24 resize-none"
                    placeholder="Enter your question..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-white/60 mb-1 block">Type</label>
                    <select
                      value={qForm.question_type}
                      onChange={e => setQForm(f => ({ ...f, question_type: e.target.value as any }))}
                      className="input-glass w-full px-4 py-2 rounded-lg text-white bg-transparent"
                    >
                      <option value="multiple_choice" className="bg-[#1a1a2e]">Multiple Choice</option>
                      <option value="true_false" className="bg-[#1a1a2e]">True / False</option>
                      <option value="short_answer" className="bg-[#1a1a2e]">Short Answer</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm text-white/60 mb-1 block">Points</label>
                    <input
                      type="number"
                      value={qForm.points}
                      onChange={e => setQForm(f => ({ ...f, points: Number(e.target.value) }))}
                      className="input-glass w-full px-4 py-2 rounded-lg text-white"
                      min={1} max={100}
                    />
                  </div>
                </div>

                {qForm.question_type !== "short_answer" && (
                  <div>
                    <label className="text-sm text-white/60 mb-2 block">Options (mark correct answer)</label>
                    <div className="space-y-2">
                      {qForm.question_type === "true_false" ? (
                        ["True", "False"].map((text, i) => (
                          <div key={i} className="flex items-center gap-3">
                            <button
                              onClick={() => setQForm(f => ({
                                ...f,
                                options: f.options.map((o, oi) => ({ ...o, is_correct: oi === i }))
                              }))}
                              className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition ${
                                qForm.options[i]?.is_correct ? "border-green-400 bg-green-400/20" : "border-white/20"
                              }`}
                            >
                              {qForm.options[i]?.is_correct && <Check className="w-3 h-3 text-green-400" />}
                            </button>
                            <span className="text-white/80 text-sm">{text}</span>
                          </div>
                        ))
                      ) : (
                        qForm.options.map((opt, i) => (
                          <div key={i} className="flex items-center gap-3">
                            <button
                              onClick={() => setQForm(f => ({
                                ...f,
                                options: f.options.map((o, oi) => ({ ...o, is_correct: oi === i }))
                              }))}
                              className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition ${
                                opt.is_correct ? "border-green-400 bg-green-400/20" : "border-white/20"
                              }`}
                            >
                              {opt.is_correct && <Check className="w-3 h-3 text-green-400" />}
                            </button>
                            <input
                              value={opt.option_text}
                              onChange={e => setQForm(f => ({
                                ...f,
                                options: f.options.map((o, oi) => oi === i ? { ...o, option_text: e.target.value } : o)
                              }))}
                              className="input-glass flex-1 px-3 py-1.5 rounded-lg text-white text-sm"
                              placeholder={`Option ${i + 1}`}
                            />
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => { setShowAddQ(false); setError(""); }}
                    className="flex-1 px-4 py-2 rounded-lg glass border border-white/10 text-white/60 hover:text-white transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={addQuestion}
                    disabled={!qForm.question_text || saving}
                    className="flex-1 btn-primary px-4 py-2 rounded-lg disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {saving ? "Saving..." : <><Plus className="w-4 h-4" /> Add Question</>}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}