"use client";
// src/components/LessonViewer.tsx
import { useState, useRef, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ChevronRight,
  ChevronLeft,
  Mic,
  Square,
  RotateCcw,
  CheckCircle2,
  BookOpen,
  MessageSquare,
  TrendingUp,
  Sparkles,
  Play,
  Volume2,
} from "lucide-react";
import { MOCK_COURSES } from "../dashboard/constants";
import { LessonType, EvaluationResult } from "../types/dashboard";

/* ── Speaking Practice ── */
function SpeakingPractice({
  topic,
  onComplete,
}: {
  topic: string;
  onComplete: (r: EvaluationResult) => void;
}) {
  const [isRecording, setIsRecording] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [timer, setTimer] = useState(0);
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);

  useEffect(() => {
    let id: any;
    if (isRecording) id = setInterval(() => setTimer((t) => t + 1), 1000);
    else setTimer(0);
    return () => clearInterval(id);
  }, [isRecording]);

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      chunks.current = [];
      mediaRecorder.current.ondataavailable = (e) =>
        chunks.current.push(e.data);
      mediaRecorder.current.onstop = () => {
        const blob = new Blob(chunks.current, { type: "audio/wav" });
        setAudioUrl(URL.createObjectURL(blob));
      };
      mediaRecorder.current.start();
      setIsRecording(true);
    } catch {
      alert("Please allow microphone access to practice speaking.");
    }
  };

  const stop = () => {
    mediaRecorder.current?.stop();
    setIsRecording(false);
  };

  const submit = async () => {
    setIsEvaluating(true);
    await new Promise((r) => setTimeout(r, 2000));
    onComplete({
      transcript:
        "Variables are like containers in programming where we store data values...",
      overallScore: 82,
      breakdown: { accuracy: 22, clarity: 20, vocabulary: 19, fluency: 21 },
      feedback:
        "Great use of analogies! Your explanation was clear and technically accurate.",
      strengths: [
        "Good use of real-world analogy",
        "Clear pronunciation",
        "Correct technical terms",
      ],
      improvements: [
        "Try to elaborate more on memory allocation",
        'Use "assignment operator" specifically',
      ],
    });
    setIsEvaluating(false);
  };

  if (isEvaluating) {
    return (
      <div className="glass-xx p-16 text-center flex flex-col items-center gap-6">
        <div className="relative w-24 h-24">
          <div
            className="absolute inset-0 rounded-full"
            style={{ border: "3px solid rgba(79,70,229,0.2)" }}
          />
          <div className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-indigo-500 animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Sparkles className="w-9 h-9" style={{ color: "#818cf8" }} />
          </div>
        </div>
        <h3
          className="text-2xl font-black"
          style={{ color: "var(--txt)", fontFamily: "'Outfit', sans-serif" }}
        >
          AI is evaluating…
        </h3>
        <p className="text-sm" style={{ color: "var(--txt-2)" }}>
          Analyzing vocabulary, accuracy, and fluency
        </p>
      </div>
    );
  }

  return (
    <div className="glass-x p-8 space-y-6">
      <div>
        <p
          className="text-xs uppercase tracking-widest mb-3"
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            color: "var(--txt-3)",
          }}
        >
          Speaking Challenge
        </p>
        <h2
          className="text-2xl font-black mb-3"
          style={{ color: "var(--txt)", fontFamily: "'Outfit', sans-serif" }}
        >
          "Explain what a variable is in your own words."
        </h2>
        <p
          className="text-sm leading-relaxed"
          style={{ color: "var(--txt-2)" }}
        >
          Imagine you're explaining this to a junior developer. Try to use words
          like{" "}
          <span style={{ color: "#818cf8", fontStyle: "italic" }}>
            "container"
          </span>
          ,{" "}
          <span style={{ color: "#818cf8", fontStyle: "italic" }}>
            "assignment"
          </span>
          , and{" "}
          <span style={{ color: "#818cf8", fontStyle: "italic" }}>
            "memory"
          </span>
          .
        </p>
      </div>

      <div
        className="flex flex-col items-center gap-6 py-8"
        style={{
          borderTop: "1px solid var(--gl-stroke)",
          borderBottom: "1px solid var(--gl-stroke)",
        }}
      >
        <motion.div
          animate={
            isRecording
              ? {
                  scale: [1, 1.06, 1],
                  boxShadow: [
                    "0 0 0 0 rgba(244,63,94,0.4)",
                    "0 0 0 18px rgba(244,63,94,0)",
                    "0 0 0 0 rgba(244,63,94,0)",
                  ],
                }
              : {}
          }
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="w-28 h-28 rounded-full flex items-center justify-center"
          style={{
            background: isRecording
              ? "rgba(244,63,94,0.15)"
              : "rgba(79,70,229,0.15)",
            border: `3px solid ${isRecording ? "#f43f5e" : "rgba(79,70,229,0.5)"}`,
          }}
        >
          {isRecording ? (
            <button
              onClick={stop}
              className="w-20 h-20 rounded-full flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg,#f43f5e,#fb923c)",
                boxShadow: "0 8px 24px rgba(244,63,94,0.5)",
              }}
            >
              <Square className="w-8 h-8 text-white fill-white" />
            </button>
          ) : (
            <button
              onClick={start}
              className="w-20 h-20 rounded-full flex items-center justify-center"
              style={{
                background: "var(--grad-primary)",
                boxShadow: "0 8px 24px rgba(79,70,229,0.5)",
              }}
            >
              <Mic className="w-8 h-8 text-white" />
            </button>
          )}
        </motion.div>
        <div className="text-center">
          <p
            className="text-2xl font-mono font-bold"
            style={{ color: "var(--txt)" }}
          >
            {Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, "0")}
          </p>
          <p className="text-xs" style={{ color: "var(--txt-3)" }}>
            {isRecording ? "Recording… speak clearly" : "Tap the mic to start"}
          </p>
        </div>
      </div>

      <AnimatePresence>
        {audioUrl && !isRecording && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center gap-4"
          >
            <div className="flex items-center gap-3">
              <audio src={audioUrl} controls className="h-10" />
              <button
                onClick={() => setAudioUrl(null)}
                className="btn-glass"
                style={{ padding: "8px 10px" }}
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
            <button
              onClick={submit}
              className="btn-primary flex items-center gap-2"
              style={{ padding: "12px 28px" }}
            >
              <Sparkles className="w-4 h-4" /> Submit for AI Evaluation
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Evaluation Result ── */
function EvaluationView({
  result,
  onRetry,
}: {
  result: EvaluationResult;
  onRetry: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="glass-xx p-8 text-center">
        <div
          className="inline-flex items-center justify-center w-24 h-24 rounded-full mb-4"
          style={{
            background:
              "linear-gradient(135deg,rgba(79,70,229,0.3),rgba(168,85,247,0.3))",
            border: "3px solid rgba(79,70,229,0.5)",
          }}
        >
          <span
            className="text-3xl font-black"
            style={{ color: "var(--txt)", fontFamily: "'Outfit', sans-serif" }}
          >
            {result.overallScore}
          </span>
        </div>
        <h2
          className="text-2xl font-black mb-2"
          style={{ color: "var(--txt)", fontFamily: "'Outfit', sans-serif" }}
        >
          Great Job!
        </h2>
        <p className="text-sm" style={{ color: "var(--txt-2)" }}>
          {result.feedback}
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {Object.entries(result.breakdown).map(([key, val]) => (
          <div key={key} className="glass p-4 text-center">
            <p
              className="text-xs uppercase tracking-widest mb-1"
              style={{
                color: "var(--txt-3)",
                fontFamily: "'JetBrains Mono', monospace",
              }}
            >
              {key}
            </p>
            <p
              className="text-xl font-black"
              style={{ color: "#818cf8", fontFamily: "'Outfit', sans-serif" }}
            >
              {val}/25
            </p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div
          className="glass p-6 space-y-3"
          style={{ border: "1px solid rgba(16,185,129,0.3)", borderRadius: 20 }}
        >
          <h4
            className="font-bold flex items-center gap-2"
            style={{ color: "#10b981" }}
          >
            <CheckCircle2 className="w-5 h-5" /> Strengths
          </h4>
          <ul className="space-y-1">
            {result.strengths.map((s, i) => (
              <li key={i} className="text-sm" style={{ color: "var(--txt-2)" }}>
                • {s}
              </li>
            ))}
          </ul>
        </div>
        <div
          className="glass p-6 space-y-3"
          style={{ border: "1px solid rgba(251,146,60,0.3)", borderRadius: 20 }}
        >
          <h4
            className="font-bold flex items-center gap-2"
            style={{ color: "#fb923c" }}
          >
            <TrendingUp className="w-5 h-5" /> Improve
          </h4>
          <ul className="space-y-1">
            {result.improvements.map((s, i) => (
              <li key={i} className="text-sm" style={{ color: "var(--txt-2)" }}>
                • {s}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex justify-center gap-3">
        <button
          onClick={onRetry}
          className="btn-glass"
          style={{ padding: "10px 24px" }}
        >
          Try Again
        </button>
        <button
          className="btn-primary flex items-center gap-2"
          style={{ padding: "10px 24px" }}
        >
          Next Lesson <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}

/* ── Main LessonViewer ── */
export default function LessonViewer() {
  const params = useParams();
  const router = useRouter();
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);

  const id = params?.id as string;
  const lessonId = params?.lessonId as string;

  const course = MOCK_COURSES.find((c) => c.id === id);
  const lesson = course?.modules[0]?.lessons.find((l) => l.id === lessonId);

  if (!course || !lesson)
    return (
      <div className="glass p-12 text-center" style={{ borderRadius: 24 }}>
        <p style={{ color: "var(--txt)" }}>Lesson not found.</p>
        <Link
          href="/dashboard/courses"
          className="btn-primary mt-4 inline-flex"
          style={{ padding: "8px 20px" }}
        >
          Back to Courses
        </Link>
      </div>
    );

  return (
    <div className="space-y-6 pb-12">
      {/* Back */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.push("/dashboard/courses")}
          className="btn-glass"
          style={{ padding: "8px 10px" }}
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <p
            className="text-xs uppercase tracking-widest"
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              color: "var(--txt-3)",
            }}
          >
            {course.title}
          </p>
          <h1
            className="text-xl font-black"
            style={{ color: "var(--txt)", fontFamily: "'Outfit', sans-serif" }}
          >
            {lesson.title}
          </h1>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Content */}
        <div className="lg:col-span-3 space-y-4">
          <div
            className="glass-x overflow-hidden"
            style={{ borderRadius: 24, minHeight: 400 }}
          >
            {lesson.type === LessonType.VIDEO ? (
              <div className="aspect-video w-full bg-black">
                <iframe
                  className="w-full h-full"
                  src={lesson.videoUrl}
                  title="Lesson Video"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : lesson.type === LessonType.SPEAKING ? (
              <div className="p-6">
                {evaluation ? (
                  <EvaluationView
                    result={evaluation}
                    onRetry={() => setEvaluation(null)}
                  />
                ) : (
                  <SpeakingPractice
                    topic={lesson.content}
                    onComplete={setEvaluation}
                  />
                )}
              </div>
            ) : (
              <div className="p-10 space-y-6">
                <p
                  className="text-lg leading-relaxed"
                  style={{ color: "var(--txt-2)" }}
                >
                  {lesson.content}
                </p>
                <div
                  className="p-6 rounded-2xl"
                  style={{
                    background: "rgba(15,17,48,0.5)",
                    border: "1px solid rgba(79,70,229,0.3)",
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: "0.85rem",
                  }}
                >
                  <span style={{ color: "#818cf8" }}>const</span>{" "}
                  <span style={{ color: "#67e8f9" }}>userName</span>{" "}
                  <span style={{ color: "var(--txt)" }}>= </span>
                  <span style={{ color: "#fb923c" }}>"Alex"</span>
                  <span style={{ color: "var(--txt)" }}>;</span>
                  <br />
                  <span style={{ color: "var(--txt-3)" }}>
                    // We assign "Alex" to the variable userName
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between">
            <button
              className="btn-glass flex items-center gap-2"
              style={{ padding: "8px 16px", fontSize: "0.82rem" }}
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>
            <button
              className="btn-glass"
              style={{ padding: "8px 16px", fontSize: "0.82rem" }}
            >
              Mark Complete ✓
            </button>
            <button
              className="btn-primary flex items-center gap-2"
              style={{ padding: "8px 16px", fontSize: "0.82rem" }}
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Vocabulary */}
          <div className="glass-x p-6 space-y-5">
            <h3
              className="font-black flex items-center gap-2"
              style={{
                color: "var(--txt)",
                fontFamily: "'Outfit', sans-serif",
              }}
            >
              <BookOpen className="w-5 h-5" style={{ color: "#818cf8" }} />{" "}
              Vocabulary
            </h3>
            {lesson.vocabulary.length > 0 ? (
              lesson.vocabulary.map((v, i) => (
                <div key={i} className="space-y-1">
                  <p
                    className="font-bold text-sm"
                    style={{ color: "var(--txt)" }}
                  >
                    {v.term}
                  </p>
                  <p
                    className="text-xs leading-snug"
                    style={{ color: "var(--txt-3)" }}
                  >
                    {v.definition}
                  </p>
                  <div
                    className="p-2 rounded-xl text-xs italic"
                    style={{
                      background: "rgba(79,70,229,0.1)",
                      color: "#818cf8",
                      border: "1px solid rgba(79,70,229,0.2)",
                    }}
                  >
                    "{v.example}"
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm" style={{ color: "var(--txt-3)" }}>
                No new terms.
              </p>
            )}
          </div>

          {/* Notes */}
          <div className="glass-x p-6 space-y-3">
            <h3
              className="font-black flex items-center gap-2"
              style={{
                color: "var(--txt)",
                fontFamily: "'Outfit', sans-serif",
              }}
            >
              <MessageSquare className="w-5 h-5" style={{ color: "#06b6d4" }} />{" "}
              My Notes
            </h3>
            <textarea
              placeholder="Jot down thoughts..."
              className="glass-input resize-none"
              style={{ minHeight: 120 }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
