"use client";
// src/components/LessonViewer.tsx
import { useState, useRef, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, ChevronRight, ChevronLeft, Mic, Square,
  RotateCcw, CheckCircle2, BookOpen, MessageSquare,
  TrendingUp, Sparkles, Play, Pause, Volume2,
  SkipBack, SkipForward, CheckSquare, Menu, X,
} from "lucide-react";
import { MOCK_COURSES } from "../dashboard/constants";
import { LessonType, EvaluationResult, Lesson, AudioData, DashboardCourse, Module } from "../types/dashboard";
import { useUser } from "../context/UserContext";

// ─────────────────────────────────────────────────────────────
// Listening Player Component
// ─────────────────────────────────────────────────────────────
function ListeningPlayer({ audio }: { audio: AudioData }) {
  const [playing, setPlaying] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [speedIdx, setSpeedIdx] = useState(1);
  const [volume, setVolume] = useState(0.8);
  const timerRef = useRef<any>(null);
  const speeds = [0.75, 1, 1.25, 1.5];
  const BAR_COUNT = 60;

  const barHeights = useRef(
    Array.from({ length: BAR_COUNT }, (_, i) =>
      20 + Math.abs(Math.sin(i * 0.5) * 22) + ((i * 7) % 10)
    )
  );

  useEffect(() => {
    if (playing) {
      timerRef.current = setInterval(() => {
        setSeconds((s) => {
          const next = Math.min(s + speeds[speedIdx], audio.durationSeconds);
          if (next >= audio.durationSeconds) setPlaying(false);
          return next;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [playing, speedIdx]);

  const pct = audio.durationSeconds ? seconds / audio.durationSeconds : 0;
  const playedBars = Math.round(pct * BAR_COUNT);
  const words = audio.transcript.split(" ");
  const activeWord = Math.floor(pct * words.length);

  const fmt = (s: number) => {
    const m = Math.floor(s / 60);
    return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const p = (e.clientX - rect.left) / rect.width;
    setSeconds(Math.round(p * audio.durationSeconds));
  };

  return (
    <div className="space-y-6">
      {/* Track Info */}
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl"
          style={{
            background: "linear-gradient(135deg, rgba(6,182,212,0.3), rgba(79,70,229,0.3))",
          }}>
          🎧
        </div>
        <div className="flex-1">
          <p className="font-bold text-base" style={{ color: "var(--txt)" }}>{audio.title}</p>
          <p className="text-xs mt-0.5" style={{ color: "var(--txt-3)", fontFamily: "var(--mono)" }}>
            {audio.subtitle}
          </p>
        </div>
        <span className="text-xs px-3 py-1.5 rounded-lg"
          style={{
            fontFamily: "var(--mono)",
            color: "var(--cyan)",
            background: "rgba(6,182,212,0.1)",
            border: "1px solid rgba(6,182,212,0.2)",
          }}>
          AI Transcript
        </span>
      </div>

      {/* Waveform */}
      <div
        className="relative h-14 rounded-xl cursor-pointer overflow-hidden"
        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid var(--stroke)" }}
        onClick={seek}>
        <div className="flex items-center gap-[2px] h-full px-3 py-2">
          {barHeights.current.map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-sm min-w-[2px] transition-colors"
              style={{
                height: h,
                background: i < playedBars ? "var(--primary-lt)" : "rgba(129,140,248,0.22)",
              }}
            />
          ))}
        </div>
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white opacity-60 pointer-events-none"
          style={{ left: `${pct * 100}%`, transition: "left 0.2s linear" }}
        />
      </div>

      {/* Time */}
      <div className="flex justify-between text-xs" style={{ color: "var(--txt-3)", fontFamily: "var(--mono)" }}>
        <span>{fmt(seconds)}</span>
        <span>{speeds[speedIdx]}x</span>
        <span>{fmt(audio.durationSeconds)}</span>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4">
        <button
          onClick={() => setSeconds(s => Math.max(0, s - 10))}
          className="w-9 h-9 rounded-lg flex items-center justify-center"
          style={{ background: "rgba(255,255,255,0.08)", border: "1px solid var(--stroke)" }}>
          <span style={{ color: "var(--txt-2)", fontFamily: "var(--mono)", fontSize: 12 }}>-10s</span>
        </button>
        <button
          onClick={() => setPlaying(p => !p)}
          className="w-14 h-14 rounded-full flex items-center justify-center"
          style={{ background: "var(--grad-p)", boxShadow: "0 4px 18px rgba(79,70,229,0.5)" }}>
          {playing
            ? <Pause className="w-6 h-6 text-white fill-white" />
            : <Play className="w-6 h-6 text-white fill-white ml-0.5" />}
        </button>
        <button
          onClick={() => setSeconds(s => Math.min(audio.durationSeconds, s + 10))}
          className="w-9 h-9 rounded-lg flex items-center justify-center"
          style={{ background: "rgba(255,255,255,0.08)", border: "1px solid var(--stroke)" }}>
          <span style={{ color: "var(--txt-2)", fontFamily: "var(--mono)", fontSize: 12 }}>+10s</span>
        </button>
        <button
          onClick={() => setSpeedIdx(i => (i + 1) % speeds.length)}
          className="h-9 px-3 rounded-lg text-xs font-bold"
          style={{
            fontFamily: "var(--mono)",
            background: "rgba(255,255,255,0.08)",
            border: "1px solid var(--stroke)",
            color: "var(--txt-2)",
          }}>
          Speed
        </button>
      </div>

      {/* Volume */}
      <div className="flex items-center gap-3">
        <Volume2 className="w-4 h-4" style={{ color: "var(--txt-3)" }} />
        <input
          type="range" min={0} max={1} step={0.01}
          value={volume}
          onChange={e => setVolume(Number(e.target.value))}
          className="flex-1 h-1 rounded-full appearance-none cursor-pointer"
          style={{
            background: `linear-gradient(to right, #818cf8 ${volume * 100}%, rgba(255,255,255,0.1) ${volume * 100}%)`,
          }}
        />
        <span className="text-xs w-7 text-right" style={{ color: "var(--txt-3)", fontFamily: "var(--mono)" }}>
          {Math.round(volume * 100)}%
        </span>
      </div>

      {/* Transcript */}
      <div className="space-y-3">
        <p className="text-xs uppercase tracking-widest" style={{ color: "var(--txt-3)", fontFamily: "var(--mono)" }}>
          Transcript
        </p>
        <div
          className="p-4 rounded-xl text-sm leading-relaxed"
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid var(--stroke)" }}>
          {words.map((word, i) => (
            <span
              key={i}
              className="rounded-sm transition-colors mr-1"
              style={{
                color: i < activeWord ? "var(--primary-lt)" : i === activeWord ? "var(--txt)" : "var(--txt2)",
                background: i === activeWord ? "rgba(129,140,248,0.25)" : "transparent",
                padding: "0 1px",
              }}>
              {word}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Quiz Component
// ─────────────────────────────────────────────────────────────
function QuizLesson({ lesson }: { lesson: Lesson }) {
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const questions = lesson.questions ?? [];
  const score = submitted
    ? questions.filter(q => selected[q.id] === q.correctOptionId).length
    : 0;

  return (
    <div className="space-y-6">
      {questions.map((q, qi) => (
        <div key={q.id} className="p-6 rounded-xl space-y-4"
          style={{ background: "rgba(255,255,255,0.09)", border: "1px solid var(--stroke-hi)" }}>
          <p className="font-semibold text-sm" style={{ color: "var(--txt)" }}>
            {qi + 1}. {q.question}
          </p>
          <div className="space-y-2">
            {q.options.map(opt => {
              const isSelected = selected[q.id] === opt.id;
              const isCorrect = submitted && opt.id === q.correctOptionId;
              const isWrong = submitted && isSelected && opt.id !== q.correctOptionId;
              return (
                <button
                  key={opt.id}
                  disabled={submitted}
                  onClick={() => setSelected(s => ({ ...s, [q.id]: opt.id }))}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all"
                  style={{
                    border: `1px solid ${isCorrect ? "rgba(16,185,129,0.5)" : isWrong ? "rgba(244,63,94,0.45)" : isSelected ? "rgba(129,140,248,0.5)" : "var(--stroke)"}`,
                    background: isCorrect ? "rgba(16,185,129,0.1)" : isWrong ? "rgba(244,63,94,0.08)" : isSelected ? "rgba(129,140,248,0.12)" : "rgba(255,255,255,0.04)",
                  }}>
                  <div
                    className="w-5 h-5 rounded-full flex-shrink-0 border"
                    style={{
                      borderColor: isCorrect ? "#10b981" : isWrong ? "#f43f5e" : isSelected ? "#818cf8" : "var(--stroke)",
                      background: isCorrect ? "#10b981" : isWrong ? "#f43f5e" : "transparent",
                    }}
                  />
                  <span className="text-sm" style={{ color: "var(--txt2)" }}>{opt.text}</span>
                </button>
              );
            })}
          </div>
          {submitted && (
            <p className="text-xs p-3 rounded-lg"
              style={{ background: "rgba(79,70,229,0.1)", color: "#818cf8", border: "1px solid rgba(79,70,229,0.2)" }}>
              💡 {q.explanation}
            </p>
          )}
        </div>
      ))}

      {!submitted ? (
        <button
          onClick={() => setSubmitted(true)}
          disabled={Object.keys(selected).length < questions.length}
          className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold"
          style={{
            background: "var(--grad-p)",
            color: "white",
            opacity: Object.keys(selected).length < questions.length ? 0.5 : 1,
          }}>
          <CheckSquare className="w-4 h-4" /> Submit Answers
        </button>
      ) : (
        <div
          className="p-5 rounded-xl text-center"
          style={{
            background: score === questions.length ? "rgba(16,185,129,0.1)" : "rgba(79,70,229,0.1)",
            border: `1px solid ${score === questions.length ? "rgba(16,185,129,0.3)" : "rgba(79,70,229,0.3)"}`,
          }}>
          <p className="text-2xl font-black" style={{ color: "var(--txt)" }}>
            {score}/{questions.length} Correct
          </p>
          <p className="text-sm mt-1" style={{ color: "var(--txt2)" }}>
            {score === questions.length ? "🎉 Perfect score!" : "👍 Good job! Review the explanations above."}
          </p>
          {score < questions.length && (
            <button
              onClick={() => { setSelected({}); setSubmitted(false); }}
              className="mt-3 px-4 py-2 rounded-lg text-sm"
              style={{ background: "rgba(255,255,255,0.08)", border: "1px solid var(--stroke)", color: "var(--txt2)" }}>
              Try Again
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Speaking Practice Component
// ─────────────────────────────────────────────────────────────
function SpeakingPractice({ lesson, onComplete }: { lesson: Lesson; onComplete: (r: EvaluationResult) => void }) {
  const [isRecording, setIsRecording] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [timer, setTimer] = useState(0);
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);

  useEffect(() => {
    let id: any;
    if (isRecording) id = setInterval(() => setTimer(t => t + 1), 1000);
    else setTimer(0);
    return () => clearInterval(id);
  }, [isRecording]);

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      chunks.current = [];
      mediaRecorder.current.ondataavailable = e => chunks.current.push(e.data);
      mediaRecorder.current.onstop = () => {
        setAudioUrl(URL.createObjectURL(new Blob(chunks.current, { type: "audio/wav" })));
      };
      mediaRecorder.current.start();
      setIsRecording(true);
    } catch {
      alert("Please allow microphone access.");
    }
  };

  const submit = async () => {
    setIsEvaluating(true);
    await new Promise(r => setTimeout(r, 2000));
    onComplete({
      transcript: "A variable is like a labeled box where you store data values...",
      overallScore: 82,
      breakdown: { accuracy: 22, clarity: 20, vocabulary: 19, fluency: 21 },
      feedback: "Great use of analogies! Your explanation was clear and technically accurate.",
      strengths: ["Good use of real-world analogy", "Clear pronunciation", "Correct technical terms"],
      improvements: ["Try to elaborate more on memory allocation", 'Use "assignment operator" specifically'],
    });
    setIsEvaluating(false);
  };

  const fmt = (s: number) => {
    const m = Math.floor(s / 60);
    return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  };

  if (isEvaluating) {
    return (
      <div className="p-16 text-center flex flex-col items-center gap-6">
        <div className="relative w-24 h-24">
          <div className="absolute inset-0 rounded-full" style={{ border: "3px solid rgba(79,70,229,0.2)" }} />
          <div className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-indigo-500 animate-spin" />
          <Sparkles className="absolute inset-0 m-auto w-9 h-9" style={{ color: "#818cf8" }} />
        </div>
        <h3 className="text-2xl font-black" style={{ color: "var(--txt)" }}>AI is evaluating…</h3>
        <p className="text-sm" style={{ color: "var(--txt2)" }}>Analyzing vocabulary, accuracy, and fluency</p>
      </div>
    );
  }

  const hints = lesson.hints ?? [];

  return (
    <div className="p-6 space-y-6">
      <div>
        <p className="text-xs uppercase tracking-widest mb-3" style={{ color: "var(--txt-3)", fontFamily: "var(--mono)" }}>
          Your Challenge
        </p>
        <p className="text-lg font-bold mb-3" style={{ color: "var(--txt)" }}>
          "{lesson.prompt ?? lesson.content}"
        </p>
        {hints.length > 0 && (
          <p className="text-sm leading-relaxed" style={{ color: "var(--txt2)" }}>
            Try to use: {hints.map((h, i) => (
              <span key={i} style={{ color: "#818cf8", fontStyle: "italic" }}>"{h}"{i < hints.length - 1 ? ", " : ""}</span>
            ))}
          </p>
        )}
      </div>

      <div className="flex flex-col items-center gap-5 py-6">
        <motion.div
          animate={isRecording ? {
            scale: [1, 1.06, 1],
            boxShadow: ["0 0 0 0 rgba(244,63,94,0.4)", "0 0 0 18px rgba(244,63,94,0)", "0 0 0 0 rgba(244,63,94,0)"],
          } : {}}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="w-28 h-28 rounded-full flex items-center justify-center cursor-pointer"
          style={{
            background: isRecording ? "rgba(244,63,94,0.12)" : "rgba(79,70,229,0.12)",
            border: `2px solid ${isRecording ? "var(--rose)" : "rgba(79,70,229,0.4)"}`,
          }}
          onClick={() => isRecording ? (mediaRecorder.current?.stop(), setIsRecording(false)) : start()}>
          <div
            className="w-[72px] h-[72px] rounded-full flex items-center justify-center text-2xl"
            style={{
              background: isRecording ? "linear-gradient(135deg, #f43f5e, #fb923c)" : "var(--grad-p)",
            }}>
            {isRecording ? "⏹" : "🎤"}
          </div>
        </motion.div>
        <div className="text-center">
          <p className="text-2xl font-bold" style={{ color: "var(--txt)", fontFamily: "var(--mono)" }}>
            {fmt(timer)}
          </p>
          <p className="text-xs mt-1" style={{ color: "var(--txt-3)" }}>
            {isRecording ? "Recording… speak clearly" : "Tap the mic to start recording"}
          </p>
        </div>
      </div>

      <AnimatePresence>
        {audioUrl && !isRecording && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center gap-4">
            <div className="flex items-center gap-3">
              <audio src={audioUrl} controls className="h-10" />
              <button
                onClick={() => setAudioUrl(null)}
                className="w-9 h-9 rounded-lg flex items-center justify-center"
                style={{ background: "rgba(255,255,255,0.08)", border: "1px solid var(--stroke)" }}>
                <RotateCcw className="w-4 h-4" style={{ color: "var(--txt2)" }} />
              </button>
            </div>
            <button
              onClick={submit}
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold"
              style={{ background: "var(--grad-p)", color: "white" }}>
              <Sparkles className="w-4 h-4" /> Submit for AI Evaluation
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Evaluation View
// ─────────────────────────────────────────────────────────────
function EvaluationView({ result, onRetry }: { result: EvaluationResult; onRetry: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-6 space-y-6">
      <div className="text-center">
        <div
          className="w-24 h-24 rounded-full mx-auto mb-4 flex items-center justify-center"
          style={{ background: "rgba(79,70,229,0.12)", border: "3px solid rgba(79,70,229,0.4)" }}>
          <span className="text-3xl font-black" style={{ color: "var(--txt)" }}>{result.overallScore}</span>
        </div>
        <h2 className="text-xl font-black mb-2" style={{ color: "var(--txt)" }}>Great Job!</h2>
        <p className="text-sm" style={{ color: "var(--txt2)" }}>{result.feedback}</p>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {Object.entries(result.breakdown).map(([key, val]) => (
          <div key={key} className="p-3 rounded-xl text-center" style={{ background: "rgba(255,255,255,0.06)", border: "1px solid var(--stroke)" }}>
            <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "var(--txt-3)", fontFamily: "var(--mono)" }}>{key}</p>
            <p className="text-lg font-black" style={{ color: "var(--primary-lt)" }}>{val}/25</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-xl" style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.25)" }}>
          <h4 className="text-xs font-bold mb-2" style={{ color: "var(--green)" }}>✓ Strengths</h4>
          <ul className="space-y-1">
            {result.strengths.map((s, i) => (
              <li key={i} className="text-xs" style={{ color: "var(--txt2)" }}>• {s}</li>
            ))}
          </ul>
        </div>
        <div className="p-4 rounded-xl" style={{ background: "rgba(249,115,22,0.08)", border: "1px solid rgba(249,115,22,0.25)" }}>
          <h4 className="text-xs font-bold mb-2" style={{ color: "var(--orange)" }}>↑ Improve</h4>
          <ul className="space-y-1">
            {result.improvements.map((s, i) => (
              <li key={i} className="text-xs" style={{ color: "var(--txt2)" }}>• {s}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex justify-center gap-3">
        <button
          onClick={onRetry}
          className="px-4 py-2 rounded-lg text-sm"
          style={{ background: "rgba(255,255,255,0.08)", border: "1px solid var(--stroke)", color: "var(--txt2)" }}>
          ↺ Try Again
        </button>
        <button className="px-4 py-2 rounded-lg text-sm font-semibold"
          style={{ background: "var(--grad-p)", color: "white" }}>
          Next Lesson →
        </button>
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────
// Main Lesson Viewer Component
// ─────────────────────────────────────────────────────────────
export default function LessonViewer() {
  const params = useParams();
  const router = useRouter();
  const { user } = useUser();
  
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const courseId = params?.id as string;
  const lessonId = params?.lessonId as string;

  const course = MOCK_COURSES.find(c => c.id === courseId);
  const allLessons = course?.modules.flatMap(m => m.lessons) ?? [];
  const lessonIdx = allLessons.findIndex(l => l.id === lessonId);
  const lesson = allLessons[lessonIdx];
  const prevLesson = allLessons[lessonIdx - 1] ?? null;
  const nextLesson = allLessons[lessonIdx + 1] ?? null;

  const totalLessonsCount = allLessons.length;
  const completedCount = completedLessons.size;
  const progressPct = Math.round((completedCount / totalLessonsCount) * 100);

  const toggleComplete = () => {
    if (!lesson) return;
    setCompletedLessons(prev => {
      const next = new Set(prev);
      if (next.has(lesson.id)) next.delete(lesson.id);
      else next.add(lesson.id);
      return next;
    });
  };

  const goToLesson = (newLessonId: string) => {
    setEvaluation(null);
    router.push(`/dashboard/course/${courseId}/lesson/${newLessonId}`);
  };

  const typeIcons: Record<string, string> = {
    [LessonType.READING]: "📖",
    [LessonType.VIDEO]: "▶",
    [LessonType.LISTENING]: "🎧",
    [LessonType.SPEAKING]: "🎤",
    [LessonType.EXERCISE]: "✏️",
  };

  const typeBadgeStyle: Record<string, { bg: string; color: string }> = {
    [LessonType.READING]:   { bg: "rgba(129,140,248,0.15)", color: "#818cf8" },
    [LessonType.VIDEO]:     { bg: "rgba(168,85,247,0.15)", color: "#a855f7" },
    [LessonType.LISTENING]: { bg: "rgba(6,182,212,0.15)",  color: "#06b6d4" },
    [LessonType.SPEAKING]:  { bg: "rgba(249,115,22,0.15)", color: "#f97316" },
    [LessonType.EXERCISE]:  { bg: "rgba(16,185,129,0.15)", color: "#10b981" },
  };

  if (!course || !lesson) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }}>
        <div className="text-center">
          <p style={{ color: "var(--txt)" }}>Lesson not found</p>
          <button
            onClick={() => router.push("/dashboard/courses")}
            className="mt-4 px-6 py-2 rounded-xl"
            style={{ background: "var(--grad-p)", color: "white" }}>
            Back to Courses
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "var(--bg)", fontFamily: "var(--font)", fontSize: 14 }}>
      
      {/* ── TOPBAR ── */}
      <header
        className="h-14 flex items-center justify-between px-5 relative z-20"
        style={{
          background: "rgba(255,255,255,0.06)",
          backdropFilter: "blur(30px)",
          borderBottom: "1px solid var(--stroke)",
        }}>
        {/* Logo */}
        <button
          onClick={() => router.push("/dashboard")}
          className="text-lg font-bold flex items-center gap-1">
          <span style={{ background: "var(--grad-p)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Engi</span>
          <span style={{ color: "var(--txt)" }}>Dev</span>
        </button>

        {/* Center */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold max-w-[300px] truncate" style={{ color: "var(--txt2)" }}>
            {course.title}
          </span>
          <span style={{ color: "var(--txt3)" }}>·</span>
          <span className="text-xs" style={{ color: "var(--txt-3)", fontFamily: "var(--mono)" }}>
            {lessonIdx + 1} / {totalLessonsCount}
          </span>
        </div>

        {/* Right */}
        <div className="flex items-center gap-3">
          <button
            onClick={toggleComplete}
            className="px-4 py-1.5 rounded-xl text-xs font-bold"
            style={{
              background: completedLessons.has(lesson.id) ? "rgba(16,185,129,0.3)" : "rgba(16,185,129,0.15)",
              color: completedLessons.has(lesson.id) ? "#34d399" : "#10b981",
              border: "1px solid rgba(16,185,129,0.3)",
            }}>
            {completedLessons.has(lesson.id) ? "✓ Completed" : "✓ Mark Complete"}
          </button>
          <button
            onClick={() => router.push("/dashboard/courses")}
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: "rgba(255,255,255,0.08)", border: "1px solid var(--stroke)" }}>
            <X className="w-4 h-4" style={{ color: "var(--txt2)" }} />
          </button>
        </div>
      </header>

      {/* ── BODY ── */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* ── SIDEBAR ── */}
        <aside
          className="hidden md:flex flex-col overflow-y-auto"
          style={{
            width: 280,
            background: "rgba(0,0,0,0.2)",
            borderRight: "1px solid var(--stroke)",
          }}>
          {/* Course Info */}
          <div className="p-4" style={{ borderBottom: "1px solid var(--stroke)" }}>
            <p className="text-xs font-bold" style={{ color: "var(--txt)" }}>{course.title}</p>
            <div className="mt-3 h-1 rounded" style={{ background: "rgba(255,255,255,0.08)" }}>
              <div
                className="h-full rounded"
                style={{ width: `${progressPct}%`, background: "var(--grad-p)" }}
              />
            </div>
            <p className="text-xs mt-1" style={{ color: "var(--txt-3)", fontFamily: "var(--mono)" }}>
              {completedCount}/{totalLessonsCount} lessons
            </p>
          </div>

          {/* Modules */}
          <div className="flex-1 overflow-y-auto">
            {course.modules.map((mod, mi) => (
              <ModuleSection
                key={mod.id}
                module={mod}
                moduleIndex={mi}
                currentLessonId={lessonId}
                completedLessons={completedLessons}
                onSelectLesson={goToLesson}
                typeIcons={typeIcons}
              />
            ))}
          </div>
        </aside>

        {/* ── MAIN CONTENT ── */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Lesson Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-[900px] mx-auto space-y-5">
              {/* Header */}
              <div>
                <span
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold mb-3"
                  style={{
                    background: typeBadgeStyle[lesson.type]?.bg,
                    color: typeBadgeStyle[lesson.type]?.color,
                    border: `1px solid ${typeBadgeStyle[lesson.type]?.color}40`,
                    fontFamily: "var(--mono)",
                  }}>
                  {typeIcons[lesson.type]} {lesson.type.toUpperCase()}
                </span>
                <h1 className="text-xl font-black" style={{ color: "var(--txt)", letterSpacing: "-0.02em" }}>
                  {lesson.title}
                </h1>
                <p className="text-sm mt-1" style={{ color: "var(--txt2)" }}>{lesson.description}</p>
              </div>

              {/* Content Card */}
              <div
                className="rounded-xl overflow-hidden"
                style={{ background: "rgba(255,255,255,0.09)", border: "1px solid var(--stroke-hi)" }}>
                
                {lesson.type === LessonType.VIDEO && (
                  <div className="aspect-video bg-black">
                    <iframe
                      className="w-full h-full"
                      src={lesson.videoUrl}
                      allowFullScreen
                    />
                  </div>
                )}

                {lesson.type === LessonType.LISTENING && lesson.audio && (
                  <div className="p-6">
                    <ListeningPlayer audio={lesson.audio} />
                  </div>
                )}

                {lesson.type === LessonType.SPEAKING && (
                  evaluation
                    ? <EvaluationView result={evaluation} onRetry={() => setEvaluation(null)} />
                    : <SpeakingPractice lesson={lesson} onComplete={setEvaluation} />
                )}

                {lesson.type === LessonType.READING && (
                  <div className="p-6 space-y-4">
                    <div
                      className="text-sm leading-relaxed"
                      style={{ color: "var(--txt2)" }}
                      dangerouslySetInnerHTML={{ __html: lesson.content ?? "" }}
                    />
                    {lesson.codeSnippet && (
                      <div
                        className="p-4 rounded-xl"
                        style={{ background: "rgba(0,0,0,0.4)", border: "1px solid rgba(79,70,229,0.2)", fontFamily: "var(--mono)", fontSize: 13 }}>
                        <pre style={{ color: "#e2e8f0", lineHeight: 1.8 }}>{lesson.codeSnippet.code}</pre>
                        {lesson.codeSnippet.comment && (
                          <p className="mt-2 text-xs" style={{ color: "rgba(238,242,255,0.3)" }}>{lesson.codeSnippet.comment}</p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {lesson.type === LessonType.EXERCISE && (
                  <div className="p-6">
                    <QuizLesson lesson={lesson} />
                  </div>
                )}
              </div>

              {/* Vocabulary */}
              {lesson.vocabulary.length > 0 && (
                <div className="space-y-3">
                  <p className="text-xs uppercase tracking-widest" style={{ color: "var(--txt-3)", fontFamily: "var(--mono)" }}>
                    Vocabulary
                  </p>
                  <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))" }}>
                    {lesson.vocabulary.map((v, i) => (
                      <div
                        key={i}
                        className="p-4 rounded-xl"
                        style={{ background: "rgba(79,70,229,0.08)", border: "1px solid rgba(79,70,229,0.2)" }}>
                        <p className="text-sm font-bold" style={{ color: "var(--primary-lt)" }}>{v.term}</p>
                        <p className="text-xs mt-1" style={{ color: "var(--txt3)" }}>{v.definition}</p>
                        <p className="text-xs mt-2 italic" style={{ color: "rgba(129,140,248,0.6)", borderTop: "1px solid rgba(79,70,229,0.15)", paddingTop: 8 }}>
                          "{v.example}"
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Notes */}
              <div
                className="p-5 rounded-xl space-y-3"
                style={{ background: "rgba(255,255,255,0.06)", border: "1px solid var(--stroke)" }}>
                <h3 className="text-sm font-bold flex items-center gap-2" style={{ color: "var(--txt)" }}>
                  <MessageSquare className="w-4 h-4" style={{ color: "#06b6d4" }} /> My Notes
                </h3>
                <textarea
                  placeholder="Jot down thoughts..."
                  className="w-full p-3 rounded-lg text-sm resize-none"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid var(--stroke)",
                    color: "var(--txt)",
                    minHeight: 80,
                  }}
                />
              </div>
            </div>
          </div>

          {/* ── NAV FOOTER ── */}
          <div
            className="flex items-center justify-between px-6 py-4"
            style={{ background: "rgba(0,0,0,0.1)", borderTop: "1px solid var(--stroke)" }}>
            <button
              disabled={!prevLesson}
              onClick={() => prevLesson && goToLesson(prevLesson.id)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold"
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid var(--stroke)",
                color: "var(--txt2)",
                opacity: prevLesson ? 1 : 0.35,
              }}>
              ← Previous
            </button>
            <span className="text-xs" style={{ color: "var(--txt3)", fontFamily: "var(--mono)" }}>
              Lesson {lessonIdx + 1} of {totalLessonsCount}
            </span>
            <button
              disabled={!nextLesson}
              onClick={() => nextLesson && goToLesson(nextLesson.id)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold"
              style={{
                background: "var(--grad-p)",
                color: "white",
                opacity: nextLesson ? 1 : 0.35,
              }}>
              Next →
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Module Section Component
// ─────────────────────────────────────────────────────────────
function ModuleSection({
  module,
  moduleIndex,
  currentLessonId,
  completedLessons,
  onSelectLesson,
  typeIcons,
}: {
  module: Module;
  moduleIndex: number;
  currentLessonId: string;
  completedLessons: Set<string>;
  onSelectLesson: (id: string) => void;
  typeIcons: Record<string, string>;
}) {
  const [isOpen, setIsOpen] = useState(true);
  const hasActive = module.lessons.some(l => l.id === currentLessonId);

  return (
    <div style={{ borderBottom: "1px solid var(--stroke)" }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-3 px-4 py-3"
        style={{ background: hasActive ? "rgba(79,70,229,0.08)" : "transparent" }}>
        <span
          className="text-xs px-2 py-1 rounded"
          style={{ background: "rgba(255,255,255,0.08)", color: "var(--txt-3)", fontFamily: "var(--mono)" }}>
          M{moduleIndex + 1}
        </span>
        <span className="text-xs font-semibold flex-1 text-left" style={{ color: "var(--txt2)" }}>
          {module.title}
        </span>
        <span
          className="text-xs transition-transform"
          style={{ color: "var(--txt-3)", transform: isOpen ? "rotate(90deg)" : "none" }}>
          ▶
        </span>
      </button>
      
      {isOpen && (
        <div>
          {module.lessons.map(lesson => {
            const isActive = lesson.id === currentLessonId;
            const isDone = completedLessons.has(lesson.id);
            return (
              <button
                key={lesson.id}
                onClick={() => onSelectLesson(lesson.id)}
                className="w-full flex items-center gap-3 px-4 py-2.5 pl-7"
                style={{
                  background: isActive ? "rgba(79,70,229,0.18)" : "transparent",
                  borderLeft: isActive ? "3px solid var(--primary-lt)" : "3px solid transparent",
                  borderTop: "1px solid rgba(255,255,255,0.04)",
                }}>
                <span className="text-sm">{typeIcons[lesson.type]}</span>
                <div className="flex-1 min-w-0 text-left">
                  <p
                    className="text-xs font-semibold truncate"
                    style={{ color: isActive ? "var(--txt)" : "var(--txt2)" }}>
                    {lesson.title}
                  </p>
                  <p className="text-[10px]" style={{ color: "var(--txt-3)", fontFamily: "var(--mono)" }}>
                    {lesson.type.toUpperCase()} · {lesson.duration}
                  </p>
                </div>
                <div
                  className="w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px]"
                  style={{
                    border: `1.5px solid ${isDone ? "#10b981" : "var(--stroke)"}`,
                    background: isDone ? "rgba(16,185,129,0.2)" : "transparent",
                    color: isDone ? "#10b981" : "transparent",
                  }}>
                  {isDone ? "✓" : ""}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}