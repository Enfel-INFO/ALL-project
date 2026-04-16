"use client";

import { useState, useEffect, useCallback } from "react";
import { useUser } from "@/context/UserContext";
import { useRouter, useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Clock, CheckCircle, XCircle, AlertTriangle, Trophy, RotateCcw, Home } from "lucide-react";
import Link from "next/link";

export default function QuizPage() {
  const { user, loading: userLoading } = useUser();
  const router = useRouter();
  const params = useParams();
  const assessmentId = Number(params.id);

  const [assessment, setAssessment] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [started, setStarted] = useState(false);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<number, { selected_option_id?: number; answer_text?: string }>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const [result, setResult] = useState<any>(null);
  const [resultAnswers, setResultAnswers] = useState<any[]>([]);

  useEffect(() => {
    if (userLoading) return;
    if (!user) { router.push("/login"); return; }
    fetchQuiz();
  }, [user, userLoading, assessmentId]);

  const fetchQuiz = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/assessments/${assessmentId}?user_id=${user!.id}`);
      const data = await res.json();
      if (!res.ok) { router.push("/dashboard"); return; }
      setAssessment(data.assessment);
      setQuestions(data.assessment?.questions || []);
      setTimeLeft((data.assessment?.time_limit || 30) * 60);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    if (!started || result) return;
    if (timeLeft <= 0) { submitQuiz(); return; }
    const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(timer);
  }, [started, timeLeft, result]);

  const selectOption = (questionId: number, optionId: number) => {
    setAnswers(prev => ({ ...prev, [questionId]: { selected_option_id: optionId } }));
  };

  const setShortAnswer = (questionId: number, text: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: { answer_text: text } }));
  };

  const submitQuiz = async () => {
    if (submitting || result) return;
    setSubmitting(true);
    try {
      const formattedAnswers = Object.entries(answers).map(([qId, ans]) => ({
        question_id: Number(qId),
        ...ans,
      }));
      const timeSpent = ((assessment?.time_limit || 30) * 60) - timeLeft;

      const res = await fetch(`/api/assessments/${assessmentId}/submit?user_id=${user!.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: formattedAnswers, time_spent: timeSpent, user_id: user!.id }),
      });
      const data = await res.json();
      if (res.ok) {
        setResult(data.attempt);
        setResultAnswers(data.answers || []);
      }
    } catch (err) { console.error(err); }
    finally { setSubmitting(false); }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const answeredCount = Object.keys(answers).length;
  const totalQuestions = questions.length;
  const progressPct = totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0;

  if (userLoading || loading) return <div className="min-h-screen flex items-center justify-center" style={{ background: "#0a0a1a" }}><div className="text-white/40">Loading quiz...</div></div>;
  if (!assessment) return <div className="min-h-screen flex items-center justify-center" style={{ background: "#0a0a1a" }}><div className="text-white/40">Assessment not found</div></div>;

  if (result) {
    const scoreColor = result.score >= (assessment.passing_score || 50) ? "text-green-400" : result.score >= 50 ? "text-yellow-400" : "text-red-400";
    return (
      <div className="min-h-screen flex flex-col" style={{ background: "#0a0a1a" }}>
        <nav className="glass sticky top-0 z-50 border-b border-white/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <h1 className="text-lg font-bold text-white">Quiz Results</h1>
          </div>
        </nav>
        <main className="flex-1 max-w-3xl mx-auto px-4 py-8 w-full">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center mb-8">
            {result.passed ? (
              <Trophy className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
            ) : (
              <AlertTriangle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            )}
            <h2 className={`text-4xl font-bold ${scoreColor} mb-2`}>{result.score}%</h2>
            <p className="text-white/60">{result.earned_points} / {result.total_points} points</p>
            <div className="flex items-center justify-center gap-4 mt-4 text-sm">
              {result.passed ? (
                <span className="text-green-400 bg-green-400/10 px-3 py-1 rounded-full">PASSED</span>
              ) : (
                <span className="text-red-400 bg-red-400/10 px-3 py-1 rounded-full">NOT PASSED (need {assessment.passing_score}%)</span>
              )}
              <span className="text-white/40">Attempt {result.attempt_number}</span>
            </div>
            {result.needs_remedial && (
              <div className="mt-4 bg-red-400/10 border border-red-400/20 rounded-lg p-3 text-red-400 text-sm">
                Your score is below 50%. Remedial content has been unlocked for you.
              </div>
            )}
          </motion.div>

          <div className="space-y-3">
            {questions.map((q, i) => {
              const ans = resultAnswers.find((a: any) => a.question_id === q.id);
              return (
                <motion.div key={q.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  className={`glass-card p-4 rounded-xl border ${ans?.is_correct ? "border-green-400/20" : "border-red-400/20"}`}>
                  <div className="flex items-start gap-3">
                    {ans?.is_correct ? (
                      <CheckCircle className="w-5 h-5 text-green-400 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <p className="text-white text-sm">{q.question_text}</p>
                      <p className="text-xs text-white/40 mt-1">
                        {ans?.is_correct ? "Correct" : "Wrong"} · {ans?.points_earned ?? 0}/{q.points} pts
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="flex gap-3 mt-8">
            <Link href="/dashboard" className="flex-1 btn-glass px-4 py-3 rounded-lg text-center text-white/60 hover:text-white transition flex items-center justify-center gap-2">
              <Home className="w-4 h-4" /> Dashboard
            </Link>
            {result.attempt_number < assessment.max_attempts && !result.passed && (
              <button onClick={() => { setResult(null); setResultAnswers([]); setAnswers({}); setCurrentQ(0); setTimeLeft((assessment.time_limit || 30) * 60); setStarted(true); }}
                className="flex-1 btn-primary px-4 py-3 rounded-lg flex items-center justify-center gap-2">
                <RotateCcw className="w-4 h-4" /> Try Again
              </button>
            )}
          </div>
        </main>
      </div>
    );
  }

  if (!started) {
    return (
      <div className="min-h-screen flex flex-col" style={{ background: "#0a0a1a" }}>
        <nav className="glass sticky top-0 z-50 border-b border-white/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center gap-4">
            <Link href="/dashboard" className="text-white/60 hover:text-white transition"><ArrowLeft className="w-5 h-5" /></Link>
            <h1 className="text-lg font-bold text-white">{assessment.title}</h1>
          </div>
        </nav>
        <main className="flex-1 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-8 rounded-2xl max-w-md w-full text-center">
            <h2 className="text-2xl font-bold text-white mb-2">{assessment.title}</h2>
            <p className="text-white/40 mb-6">{assessment.description || "Complete the quiz below"}</p>
            <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
              <div className="bg-white/5 rounded-lg p-3">
                <p className="text-white/40">Questions</p>
                <p className="text-white font-bold text-lg">{totalQuestions}</p>
              </div>
              <div className="bg-white/5 rounded-lg p-3">
                <p className="text-white/40">Time Limit</p>
                <p className="text-white font-bold text-lg">{assessment.time_limit || "No"} min</p>
              </div>
              <div className="bg-white/5 rounded-lg p-3">
                <p className="text-white/40">Pass Score</p>
                <p className="text-white font-bold text-lg">{assessment.passing_score}%</p>
              </div>
              <div className="bg-white/5 rounded-lg p-3">
                <p className="text-white/40">Attempts</p>
                <p className="text-white font-bold text-lg">{assessment.max_attempts}</p>
              </div>
            </div>
            <button onClick={() => setStarted(true)} className="btn-primary w-full py-3 rounded-lg text-lg font-semibold">
              Start Quiz
            </button>
          </motion.div>
        </main>
      </div>
    );
  }

  const q = questions[currentQ];
  return (
    <div className="min-h-screen flex flex-col" style={{ background: "#0a0a1a" }}>
      <nav className="glass sticky top-0 z-50 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <h1 className="text-sm font-medium text-white/60 truncate">{assessment.title}</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-white/40">{answeredCount}/{totalQuestions} answered</span>
            <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-mono ${timeLeft < 60 ? "bg-red-400/10 text-red-400" : "bg-white/5 text-white/60"}`}>
              <Clock className="w-3 h-3" />{formatTime(timeLeft)}
            </div>
          </div>
        </div>
        <div className="h-1 bg-white/5">
          <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300" style={{ width: `${progressPct}%` }} />
        </div>
      </nav>

      <main className="flex-1 max-w-3xl mx-auto px-4 py-8 w-full">
        {q && (
          <AnimatePresence mode="wait">
            <motion.div key={q.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
              <div className="mb-2 text-sm text-white/40">Question {currentQ + 1} of {totalQuestions} · {q.points} pt{(q.points as number) > 1 ? "s" : ""}</div>
              <h2 className="text-xl font-semibold text-white mb-6">{q.question_text}</h2>

              {q.question_type === "multiple_choice" && q.options && (
                <div className="space-y-3">
                  {q.options.map((opt: any) => (
                    <button key={opt.id} onClick={() => selectOption(q.id, opt.id)}
                      className={`w-full text-left px-5 py-4 rounded-xl transition flex items-center gap-3 ${answers[q.id]?.selected_option_id === opt.id ? "bg-blue-400/15 border border-blue-400/30 text-blue-300" : "glass border border-white/5 text-white/70 hover:border-white/20 hover:text-white"}`}>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition ${answers[q.id]?.selected_option_id === opt.id ? "border-blue-400" : "border-white/20"}`}>
                        {answers[q.id]?.selected_option_id === opt.id && <div className="w-2.5 h-2.5 rounded-full bg-blue-400" />}
                      </div>
                      <span>{opt.option_text}</span>
                    </button>
                  ))}
                </div>
              )}

              {q.question_type === "true_false" && q.options && (
                <div className="grid grid-cols-2 gap-4">
                  {q.options.map((opt: any) => (
                    <button key={opt.id} onClick={() => selectOption(q.id, opt.id)}
                      className={`px-5 py-6 rounded-xl text-center font-semibold transition ${answers[q.id]?.selected_option_id === opt.id ? "bg-blue-400/15 border border-blue-400/30 text-blue-300" : "glass border border-white/5 text-white/70 hover:border-white/20"}`}>
                      {opt.option_text}
                    </button>
                  ))}
                </div>
              )}

              {q.question_type === "short_answer" && (
                <textarea value={answers[q.id]?.answer_text || ""} onChange={e => setShortAnswer(q.id, e.target.value)}
                  className="input-glass w-full px-5 py-4 rounded-xl text-white h-32 resize-none" placeholder="Type your answer here..." />
              )}
            </motion.div>
          </AnimatePresence>
        )}

        <div className="flex items-center justify-between mt-8">
          <button onClick={() => setCurrentQ(i => Math.max(0, i - 1))} disabled={currentQ === 0}
            className="btn-glass px-5 py-2.5 rounded-lg text-white/60 disabled:opacity-30 transition">Previous</button>
          
          <div className="flex gap-1.5">
            {questions.map((_, i) => (
              <button key={i} onClick={() => setCurrentQ(i)}
                className={`w-8 h-8 rounded-lg text-xs font-medium transition ${i === currentQ ? "bg-blue-400/20 text-blue-400 border border-blue-400/30" : answers[questions[i].id] ? "bg-green-400/10 text-green-400" : "bg-white/5 text-white/30"}`}>
                {i + 1}
              </button>
            ))}
          </div>

          {currentQ < totalQuestions - 1 ? (
            <button onClick={() => setCurrentQ(i => i + 1)} className="btn-primary px-5 py-2.5 rounded-lg">Next</button>
          ) : (
            <button onClick={submitQuiz} disabled={submitting}
              className="btn-primary px-5 py-2.5 rounded-lg disabled:opacity-50">
              {submitting ? "Submitting..." : "Submit Quiz"}
            </button>
          )}
        </div>
      </main>
    </div>
  );
}