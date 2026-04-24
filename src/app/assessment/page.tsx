"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useUser } from "@/context/UserContext";
import {
  ChevronRight,
  Sparkles,
  Trophy,
  CheckCircle2,
  LogOut,
  BookOpen,
  Brain,
  Target,
} from "lucide-react";

// ==========================================
// أسئلة المستوى A
// ==========================================
const levelA = [
  { id: "a1", type: "vocabulary", question: "What does the term 'bug' mean in software development?", options: ["A new feature", "An error or flaw in the code", "A type of variable", "A programming language"], correct: 1 },
  { id: "a2", type: "grammar", question: "Choose the correct sentence to describe an action in the past:", options: ["We debugged the code yesterday.", "We debug the code yesterday.", "We debugging the code yesterday.", "We debugged yesterday the code."], correct: 0 },
  { id: "a3", type: "vocabulary", question: "Which word is the opposite of 'start' a program?", options: ["Open", "Begin", "Stop", "Run"], correct: 2 },
  { id: "a4", type: "situation", question: "A colleague asks: 'Where is the documentation?' What is the best response?", options: ["I don't know.", "Look at the README file in the repository.", "Why do you need it?", "Search on Google."], correct: 1 },
  { id: "a5", type: "grammar", question: "In the sentence 'The user clicks the button', what is the subject?", options: ["clicks", "button", "user", "The"], correct: 2 },
  { id: "a6", type: "vocabulary", question: "What does 'save' mean in a text editor?", options: ["Delete the file", "Store the file permanently", "Print the file", "Close the file"], correct: 1 },
];

// ==========================================
// أسئلة المستوى B
// ==========================================
const levelB = [
  { id: "b1", type: "vocabulary", question: "What does it mean to 'refactor' code?", options: ["Delete old code completely", "Change how the code works internally without changing its external behavior", "Add new features to the code", "Translate code to another language"], correct: 1 },
  { id: "b2", type: "grammar", question: "Fill in the blank: 'The data _______ processed by the backend server before being displayed.'", options: ["is", "are", "were", "been"], correct: 0 },
  { id: "b3", type: "situation", question: "You need to explain a complex algorithm to a junior developer. You should:", options: ["Tell them to figure it out alone.", "Use an analogy related to real life.", "Read the code to them line by line.", "Ignore their questions."], correct: 1 },
  { id: "b4", type: "vocabulary", question: "Which of the following best describes a 'Dependency' in a project?", options: ["A tool used to draw diagrams", "A piece of code that the project needs to function correctly", "A type of database", "The name of the main programmer"], correct: 1 },
  { id: "b5", type: "grammar", question: "'To resolve a merge conflict, you must _______ the changes manually.'", options: ["ignore", "resolve", "delete", "compile"], correct: 1 },
  { id: "b6", type: "situation", question: "During a code review, you find a critical error. You should:", options: ["Fix it yourself without telling anyone", "Leave a polite comment explaining the issue", "Delete the whole file", "Ignore it to avoid conflict"], correct: 1 },
];

// ==========================================
// أسئلة المستوى C
// ==========================================
const levelC = [
  { id: "c1", type: "vocabulary", question: "In system design, what does 'idempotent' mean regarding API endpoints?", options: ["The endpoint runs extremely fast", "Making the same request multiple times will have the same effect as making it once", "The endpoint requires no authentication", "The endpoint only accepts POST requests"], correct: 1 },
  { id: "c2", type: "grammar", question: "Choose the grammatically correct complex sentence:", options: ["Were the system to fail, the fallback mechanism will be triggered.", "Were the system to fail, the fallback mechanism would be triggered.", "If the system would fail, the fallback mechanism is triggered.", "Had the system failed, the fallback mechanism will trigger."], correct: 1 },
  { id: "c3", type: "situation", question: "Your system goes down during high traffic. Your first immediate action is to:", options: ["Rewrite the entire backend code", "Check monitoring logs to identify the bottleneck", "Send an email to all users apologizing", "Turn off the server completely"], correct: 1 },
  { id: "c4", type: "vocabulary", question: "Which word is closest in meaning to 'mitigate' in 'mitigating security risks'?", options: ["Exacerbate", "Alleviate", "Obfuscate", "Ignite"], correct: 1 },
  { id: "c5", type: "grammar", question: "In database terminology, what does 'Eventual Consistency' imply?", options: ["Data is updated instantly across all servers with zero delay.", "The database will eventually become completely unavailable.", "Given enough time, all replicas of the data will converge to the same state.", "Data consistency is guaranteed only for read operations."], correct: 2 },
  { id: "c6", type: "situation", question: "You are tasked with scaling a legacy monolithic application. The best approach is to:", options: ["Rewrite everything from scratch immediately", "Decompose it into microservices incrementally", "Add more RAM to the server", "Ignore the scaling issues"], correct: 1 },
];

const allLevels = [
  { id: "A", title: "Foundations & Basics", questions: levelA, color: "var(--grad-secondary)" },
  { id: "B", title: "Technical Comprehension", questions: levelB, color: "var(--grad-primary)" },
  { id: "C", title: "Architecture & Advanced", questions: levelC, color: "var(--grad-violet)" },
];

/* ──────────────────────────────────────────
   طبقات الزجاج الداخلية
────────────────────────────────────────── */
function GlassNoise() {
  return (
    <div
      className="absolute inset-0 pointer-events-none rounded-[inherit]"
      style={{
        opacity: 0.035,
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 128 128' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        backgroundSize: "128px",
        mixBlendMode: "overlay",
        zIndex: 0,
      }}
    />
  );
}

function GlassShine({ position = "top" }: { position?: "top" | "corner" }) {
  if (position === "corner") {
    return (
      <div
        className="absolute pointer-events-none rounded-[inherit]"
        style={{
          top: 6, left: 14, width: "45%", height: "35%",
          background: "radial-gradient(ellipse at 25% 25%, rgba(255,255,255,0.22), transparent 65%)",
          filter: "blur(8px)", zIndex: 0,
        }}
      />
    );
  }
  return (
    <div
      className="absolute inset-0 pointer-events-none rounded-[inherit]"
      style={{
        background: "linear-gradient(160deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.06) 25%, transparent 50%)",
        zIndex: 0,
      }}
    />
  );
}

function GlassGlow({ color }: { color: string }) {
  return (
    <div
      className="absolute -bottom-4 left-[10%] right-[10%] h-8 pointer-events-none"
      style={{ background: color, filter: "blur(30px)", opacity: 0.3, borderRadius: "50%" }}
    />
  );
}

/* ──────────────────────────────────────────
   أنماط البطاقة الزجاجية الموحدة
────────────────────────────────────────── */
const GLASS_XX_STYLE: React.CSSProperties = {
  borderRadius: 32,
  background: "var(--gl-fill-hv)",
  backdropFilter: "blur(100px) saturate(280%) contrast(1.12) brightness(1.06)",
  WebkitBackdropFilter: "blur(100px) saturate(280%) contrast(1.12) brightness(1.06)",
  border: "1.5px solid var(--gl-stroke-hi)",
  borderTopColor: "var(--gl-stroke-hi)",
  borderLeftColor: "rgba(255,255,255,0.22)",
  borderRightColor: "rgba(255,255,255,0.07)",
  borderBottomColor: "rgba(255,255,255,0.04)",
  boxShadow:
    "var(--gl-shadow), var(--gl-glow-p), var(--gl-glow-s), inset 0 2px 0 var(--gl-top-shine), inset 0 -2px 0 var(--gl-bot-dark), inset 2px 0 0 rgba(255,255,255,0.14), inset -2px 0 0 rgba(0,0,0,0.12)",
};

export default function AssessmentPage() {
  const router = useRouter();
  const { user, setUser } = useUser();

  const [status, setStatus] = useState<"welcome" | "testing" | "results">("welcome");
  const [activeLevel, setActiveLevel] = useState(0);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<(boolean | null)[]>(Array(6).fill(null));
  const [score, setScore] = useState(0);

  const currentData = allLevels[activeLevel];
  const currentQuestion = currentData.questions[currentQ];
  const isLastLevel = activeLevel === allLevels.length - 1;

  const handleSelect = (index: number) => {
    if (answers[currentQ] !== null) return;
    const newAnswers = [...answers];
    const isCorrect = index === currentQuestion.correct;
    newAnswers[currentQ] = isCorrect;
    setAnswers(newAnswers);
    if (isCorrect) setScore((s) => s + 1);
    setTimeout(() => {
      if (currentQ < 5) setCurrentQ((c) => c + 1);
      else setStatus("results");
    }, 600);
  };

  const handleNextLevel = () => {
    setActiveLevel((l) => l + 1);
    setCurrentQ(0);
    setAnswers(Array(6).fill(null));
    setScore(0);
    setStatus("testing");
  };

  const handleLogout = () => {
    setUser(null);
    router.push("/");
  };

  const saveAndRoute = async (assignedLevel: string, message: string) => {
  try {
    // ✅ احفظ في قاعدة البيانات
    const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
    const userId = storedUser.userId ?? storedUser.id;

    if (userId) {
      await fetch("/api/assessment/complete", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ userId, level: assignedLevel }),
      });
    }
  } catch (e) {
    console.error("Failed to save assessment:", e);
  }

  // ✅ حدّث الـ context
  if (user) {
    setUser({
      ...user,
      level:          assignedLevel === "A" ? 1 : assignedLevel === "B" ? 2 : 3,
      assessmentDone: true,
    } as any);
  }

  // ✅ حدّث localStorage
  const stored = JSON.parse(localStorage.getItem("user") || "{}");
  localStorage.setItem("user", JSON.stringify({
    ...stored,
    assessmentDone: true,
    level: assignedLevel === "A" ? 1 : assignedLevel === "B" ? 2 : 3,
  }));

  router.push("/dashboard/courses");
};

  const getEncouragement = () => {
    if (score === 6) return { emoji: "🏆🌟", text: "Perfect Score! Absolute Legend!", detailed: "You answered every single question correctly. Your technical English is outstanding — you're ready for advanced material!" };
    if (score === 5) return { emoji: "🚀💪", text: "Almost Perfect! Incredible Work!", detailed: "Just one tiny slip! Your understanding of CS English at this level is exceptional. Keep that momentum going!" };
    if (score === 4) return { emoji: "⭐🔥", text: "Great Job! You Really Know Your Stuff!", detailed: "A strong performance that shows real fluency with technical vocabulary and grammar. You're well-prepared for the next challenge." };
    if (score === 3) return { emoji: "👍✨", text: "Good Job! You Passed the Level!", detailed: "You've crossed the threshold! There's room to grow, but you clearly have a solid foundation. The next level will sharpen your skills." };
    return { emoji: "🌱📚", text: "Keep Learning! Practice Makes Perfect.", detailed: "Don't worry — everyone starts somewhere. This level will help you build the strong base you need. You've got this!" };
  };

  // ================= زر تسجيل الخروج الثابت =================
  const FixedLogout = () => (
    <motion.button
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.3, duration: 0.4 }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
      onClick={handleLogout}
      className="fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-semibold transition-all duration-200 group"
      style={{
        background: "var(--gl-fill-md)",
        backdropFilter: "blur(40px) saturate(180%)",
        WebkitBackdropFilter: "blur(40px) saturate(180%)",
        border: "1px solid var(--gl-stroke)",
        color: "var(--txt-3)",
        boxShadow:
          "var(--gl-shadow), inset 0 1px 0 var(--gl-top-shine), inset -1px 0 0 rgba(0,0,0,0.08)",
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget;
        el.style.color = "#f43f5e";
        el.style.borderColor = "rgba(244,63,94,0.45)";
        el.style.background = "rgba(244,63,94,0.08)";
        el.style.boxShadow =
          "0 8px 30px rgba(244,63,94,0.2), inset 0 1px 0 rgba(244,63,94,0.15)";
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget;
        el.style.color = "var(--txt-3)";
        el.style.borderColor = "var(--gl-stroke)";
        el.style.background = "var(--gl-fill-md)";
        el.style.boxShadow =
          "var(--gl-shadow), inset 0 1px 0 var(--gl-top-shine), inset -1px 0 0 rgba(0,0,0,0.08)";
      }}
    >
      <LogOut className="w-4 h-4 transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
      <span className="hidden sm:inline">Sign Out</span>
    </motion.button>
  );

  // ================= شاشة الترحيب =================
  if (status === "welcome") {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <FixedLogout />

        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative max-w-2xl w-full"
        >
          <GlassGlow color="var(--grad-primary)" />

          <div className="relative overflow-hidden p-10 md:p-16 text-center" style={GLASS_XX_STYLE}>
            <GlassNoise />
            <GlassShine position="top" />
            <GlassShine position="corner" />

            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: "radial-gradient(ellipse at 50% -20%, rgba(79,70,229,0.25) 0%, transparent 60%)",
                zIndex: 0,
              }}
            />

            <div className="relative z-10">
              <motion.div
                initial={{ rotateY: -20, opacity: 0 }}
                animate={{ rotateY: 0, opacity: 1 }}
                transition={{ duration: 0.8, type: "spring", delay: 0.1 }}
                className="w-28 h-28 mx-auto mb-8 rounded-3xl overflow-hidden relative"
                style={{
                  transformStyle: "preserve-3d",
                  boxShadow: "0 20px 60px rgba(0,0,0,0.6), 0 0 40px rgba(79,70,229,0.2), inset 0 1px 0 rgba(255,255,255,0.2)",
                  border: "1.5px solid rgba(255,255,255,0.18)",
                }}
              >
                <img src="https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&q=80" alt="Test" className="w-full h-full object-cover" />
                <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.2) 0%, transparent 50%)" }} />
              </motion.div>

              <h1 className="text-4xl md:text-5xl font-black mb-3" style={{ fontFamily: "'Outfit', sans-serif", color: "var(--txt)", letterSpacing: "-0.03em" }}>
                Welcome to <span className="text-grad-primary">EngiDev</span>
              </h1>
              <p className="text-base mb-4" style={{ color: "var(--txt-2)" }}>
                Do you want to take a quick placement test?
              </p>

              <div className="flex items-center justify-center gap-6 mb-10">
                {[
                  { icon: BookOpen, label: "3 Levels" },
                  { icon: Target, label: "18 Questions" },
                  { icon: Brain, label: "AI Graded" },
                ].map(({ icon: Icon, label }, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Icon className="w-4 h-4" style={{ color: "var(--txt-3)" }} />
                    <span className="text-xs font-semibold" style={{ color: "var(--txt-3)", fontFamily: "'JetBrains Mono', monospace" }}>{label}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <motion.button
                  whileHover={{ scale: 1.05, boxShadow: "0 20px 50px rgba(79,70,229,0.5), inset 0 1px 0 rgba(255,255,255,0.25)" }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setStatus("testing")}
                  className="btn-primary text-lg px-10 py-4"
                >
                  Yes, Start Test <ChevronRight className="w-5 h-5 ml-2" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => saveAndRoute("A", "You are starting at Level A. You can take the test anytime to check your level.")}
                  className="btn-glass text-lg px-10 py-4"
                >
                  No, Skip
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // ================= شاشة الأسئلة =================
  if (status === "testing") {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-4" style={{ perspective: "1400px" }}>
        <FixedLogout />

        <div className="w-full max-w-3xl mb-5 flex justify-between items-center px-2">
          <div className="flex items-center gap-3">
            <span
              className="text-xs font-bold px-3 py-1.5 rounded-full"
              style={{
                color: currentData.id === "A" ? "#06b6d4" : currentData.id === "B" ? "#818cf8" : "#a855f7",
                background: currentData.id === "A" ? "rgba(6,182,212,0.12)" : currentData.id === "B" ? "rgba(79,70,229,0.12)" : "rgba(168,85,247,0.12)",
                border: `1px solid ${currentData.id === "A" ? "rgba(6,182,212,0.3)" : currentData.id === "B" ? "rgba(79,70,229,0.3)" : "rgba(168,85,247,0.3)"}`,
                fontFamily: "'JetBrains Mono', monospace",
              }}
            >
              {currentData.id}
            </span>
            <span className="text-xs font-bold" style={{ color: "var(--txt-3)", fontFamily: "'JetBrains Mono', monospace" }}>
              Q {currentQ + 1}/6
            </span>
          </div>
          <div
            className="flex items-center gap-2 px-4 py-2 rounded-xl"
            style={{
              background: "var(--gl-fill-md)", border: "1px solid var(--gl-stroke)",
              backdropFilter: "blur(30px)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.1)",
            }}
          >
            <Sparkles className="w-4 h-4" style={{ color: "#fbbf24" }} />
            <span className="text-sm font-bold" style={{ color: "var(--txt)" }}>{score}</span>
          </div>
        </div>

        <div className="w-full max-w-3xl mb-8 progress-track">
          <div className="progress-fill" style={{ width: `${((currentQ + 1) / 6) * 100}%`, background: currentData.color }} />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentQ}
            initial={{ opacity: 0, x: 80, rotateY: -14, rotateX: 4 }}
            animate={{ opacity: 1, x: 0, rotateY: 0, rotateX: 0 }}
            exit={{ opacity: 0, x: -80, rotateY: 14, rotateX: -4 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{
              rotateX: -3, rotateY: 5, scale: 1.008,
              boxShadow: "0 50px 100px -20px rgba(0,0,0,0.8), 0 0 80px rgba(79,70,229,0.12), inset 0 2px 0 rgba(255,255,255,0.3)",
              transition: { duration: 0.35 },
            }}
            className="relative w-full max-w-3xl overflow-hidden cursor-default"
            style={{
              transformStyle: "preserve-3d", transformOrigin: "center center",
              borderRadius: 28,
              background: "var(--gl-fill-hv)",
              backdropFilter: "blur(100px) saturate(280%) contrast(1.12) brightness(1.06)",
              WebkitBackdropFilter: "blur(100px) saturate(280%) contrast(1.12) brightness(1.06)",
              border: "1.5px solid var(--gl-stroke-hi)",
              borderTopColor: "var(--gl-stroke-hi)",
              borderLeftColor: "rgba(255,255,255,0.22)",
              borderRightColor: "rgba(255,255,255,0.07)",
              borderBottomColor: "rgba(255,255,255,0.04)",
              boxShadow: "var(--gl-shadow), var(--gl-glow-p), inset 0 2px 0 var(--gl-top-shine), inset 0 -2px 0 var(--gl-bot-dark), inset 2px 0 0 rgba(255,255,255,0.14), inset -2px 0 0 rgba(0,0,0,0.12)",
            }}
          >
            <GlassNoise />
            <GlassShine position="top" />
            <GlassShine position="corner" />

            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: currentData.id === "A"
                  ? "radial-gradient(ellipse at 50% -10%, rgba(6,182,212,0.15) 0%, transparent 55%)"
                  : currentData.id === "B"
                    ? "radial-gradient(ellipse at 50% -10%, rgba(79,70,229,0.15) 0%, transparent 55%)"
                    : "radial-gradient(ellipse at 50% -10%, rgba(168,85,247,0.15) 0%, transparent 55%)",
                zIndex: 0,
              }}
            />

            <div className="relative z-10 px-8 pt-8 pb-4 flex items-center justify-between" style={{ transform: "translateZ(30px)" }}>
              <span
                className="text-xs px-3 py-1.5 rounded-full uppercase font-bold tracking-wider"
                style={{ background: "rgba(79,70,229,0.12)", color: "#818cf8", border: "1px solid rgba(79,70,229,0.25)", fontFamily: "'JetBrains Mono', monospace" }}
              >
                {currentQuestion.type}
              </span>
              <span className="text-xs" style={{ color: "var(--txt-4)", fontFamily: "'JetBrains Mono', monospace" }}>
                {currentData.id}-{currentQ + 1}
              </span>
            </div>

            <div className="relative z-10 px-8 pb-4 pt-4 space-y-7" style={{ transform: "translateZ(20px)" }}>
              <h2 className="text-xl md:text-2xl font-black leading-snug" style={{ fontFamily: "'Outfit', sans-serif", color: "var(--txt)", letterSpacing: "-0.02em", transform: "translateZ(25px)" }}>
                {currentQuestion.question}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3" style={{ transform: "translateZ(10px)" }}>
                {currentQuestion.options.map((opt, i) => {
                  const isSelected = answers[currentQ] !== null;
                  const isCorrectOpt = i === currentQuestion.correct;
                  const showError = isSelected && !isCorrectOpt && answers[currentQ] === false;
                  const showSuccess = isSelected && isCorrectOpt;

                  return (
                    <motion.button
                      key={i}
                      whileHover={!isSelected ? { scale: 1.02, y: -2 } : {}}
                      whileTap={!isSelected ? { scale: 0.98 } : {}}
                      onClick={() => handleSelect(i)}
                      className="relative overflow-hidden p-4 rounded-2xl text-left font-medium text-sm transition-all duration-300"
                      style={{
                        transformStyle: "preserve-3d",
                        background: showError ? "rgba(244,63,94,0.1)" : showSuccess ? "rgba(16,185,129,0.1)" : "var(--gl-fill)",
                        backdropFilter: "blur(40px)", WebkitBackdropFilter: "blur(40px)",
                        border: showError ? "1.5px solid rgba(244,63,94,0.45)" : showSuccess ? "1.5px solid rgba(16,185,129,0.45)" : "1px solid var(--gl-stroke)",
                        color: showError ? "#f43f5e" : showSuccess ? "#10b981" : "var(--txt)",
                        cursor: isSelected ? "default" : "pointer",
                        boxShadow: showSuccess ? "0 8px 30px rgba(16,185,129,0.15), inset 0 1px 0 rgba(16,185,129,0.15)" : showError ? "0 8px 30px rgba(244,63,94,0.15), inset 0 1px 0 rgba(244,63,94,0.15)" : "inset 0 1px 0 rgba(255,255,255,0.08)",
                      }}
                    >
                      <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(160deg, rgba(255,255,255,0.1) 0%, transparent 40%)" }} />
                      <span className="relative z-10 inline-flex items-center gap-3">
                        <span
                          className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0"
                          style={{
                            background: showError ? "rgba(244,63,94,0.15)" : showSuccess ? "rgba(16,185,129,0.15)" : "var(--gl-fill-md)",
                            border: "1px solid var(--gl-stroke)", fontFamily: "'JetBrains Mono', monospace",
                          }}
                        >
                          {String.fromCharCode(65 + i)}
                        </span>
                        {opt}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className="relative z-10 h-1 mx-8 mb-4 rounded-full" style={{ background: "linear-gradient(90deg, transparent, rgba(79,70,229,0.2), rgba(168,85,247,0.2), transparent)", transform: "translateZ(-10px)" }} />
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // ================= شاشة النتيجة =================
  if (status === "results") {
    const passed = score >= 3;
    const percentage = (score / 6) * 100;
    const encourage = getEncouragement();
    const chartPoints = answers.map((ans, i) => `${i * 50 + 25}, ${ans ? 20 : 110}`).join(" ");

    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <FixedLogout />

        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative max-w-2xl w-full"
        >
          <GlassGlow color={passed ? "linear-gradient(90deg, rgba(16,185,129,0.4), rgba(6,182,212,0.4))" : "linear-gradient(90deg, rgba(244,63,94,0.3), rgba(251,146,60,0.3))"} />

          <div className="relative overflow-hidden p-10" style={GLASS_XX_STYLE}>
            <GlassNoise />
            <GlassShine position="top" />
            <GlassShine position="corner" />

            <div className="relative z-10">
              <div className="text-center mb-6">
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, delay: 0.2 }} className="text-5xl block mb-2">
                  {encourage.emoji}
                </motion.span>
                <h2 className="text-3xl font-black" style={{ fontFamily: "'Outfit', sans-serif", color: "var(--txt)", letterSpacing: "-0.03em" }}>
                  Level {currentData.id} <span className="text-grad-primary">Results</span>
                </h2>
              </div>

              {/* رسالة تشجيعية */}
              {passed && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="relative overflow-hidden p-5 rounded-2xl mb-6 flex items-start gap-4"
                  style={{
                    background: score === 6 ? "rgba(251,191,36,0.06)" : "rgba(16,185,129,0.06)",
                    border: score === 6 ? "1px solid rgba(251,191,36,0.25)" : "1px solid rgba(16,185,129,0.25)",
                    backdropFilter: "blur(30px)",
                  }}
                >
                  <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(160deg, rgba(255,255,255,0.12) 0%, transparent 40%)" }} />
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 relative z-10"
                    style={{
                      background: score === 6 ? "linear-gradient(135deg, #fbbf24, #f59e0b)" : "linear-gradient(135deg, #10b981, #06b6d4)",
                      boxShadow: score === 6 ? "0 6px 24px rgba(251,191,36,0.4)" : "0 6px 24px rgba(16,185,129,0.4)",
                    }}
                  >
                    {score === 6 ? <Trophy className="w-6 h-6 text-white" /> : <CheckCircle2 className="w-6 h-6 text-white" />}
                  </div>
                  <div className="relative z-10">
                    <p className="font-black text-lg mb-1" style={{ color: score === 6 ? "#fbbf24" : "#10b981", fontFamily: "'Outfit', sans-serif" }}>
                      {encourage.text}
                    </p>
                    <p className="text-sm leading-relaxed" style={{ color: "var(--txt-2)" }}>{encourage.detailed}</p>
                  </div>
                </motion.div>
              )}

              {/* المنحنى البياني */}
              <div className="relative overflow-hidden p-6 rounded-2xl mb-6" style={{ background: "var(--gl-fill)", border: "1px solid var(--gl-stroke)", backdropFilter: "blur(30px)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08), inset 0 -1px 0 rgba(0,0,0,0.1)" }}>
                <GlassNoise />
                <p className="text-xs mb-4 font-bold uppercase tracking-widest relative z-10" style={{ color: "var(--txt-3)", fontFamily: "'JetBrains Mono', monospace" }}>
                  Performance Curve
                </p>
                <svg viewBox="0 0 300 130" className="w-full h-32 relative z-10" preserveAspectRatio="none">
                  <line x1="20" y1="110" x2="280" y2="110" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
                  <line x1="20" y1="20" x2="20" y2="110" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
                  {[20, 65, 110].map((y) => <line key={y} x1="20" y1={y} x2="280" y2={y} stroke="rgba(255,255,255,0.04)" strokeWidth="1" />)}
                  {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={i * 50 + 25} y1="20" x2={i * 50 + 25} y2="110" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />)}
                  <path d={`M 25,110 L ${chartPoints} L 275,110 Z`} fill="url(#gradFill)" opacity="0.35" />
                  <defs>
                    <linearGradient id="gradFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#818cf8" stopOpacity="0.8" />
                      <stop offset="100%" stopColor="#818cf8" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <polyline points={chartPoints} fill="none" stroke="#818cf8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  {answers.map((ans, i) => (
                    <g key={i}>
                      <circle cx={i * 50 + 25} cy={ans ? 20 : 110} r="6" fill={ans ? "#10b981" : "#f43f5e"} stroke="var(--bg-base)" strokeWidth="2" />
                      <text x={i * 50 + 25} y="128" fill="rgba(255,255,255,0.4)" fontSize="10" textAnchor="middle" style={{ fontFamily: "'JetBrains Mono', monospace" }}>Q{i + 1}</text>
                    </g>
                  ))}
                </svg>
              </div>

              {/* الشريط المائي */}
              <div className="mb-8">
                <div className="flex justify-between text-sm mb-2">
                  <span style={{ color: "var(--txt-2)", fontFamily: "'JetBrains Mono', monospace", fontSize: "0.75rem" }}>SUCCESS RATE</span>
                  <span className="font-bold" style={{ color: currentData.id === "A" ? "#06b6d4" : currentData.id === "B" ? "#818cf8" : "#a855f7" }}>
                    {Math.round(percentage)}%
                  </span>
                </div>
                <div className="h-10 rounded-2xl overflow-hidden" style={{ background: "var(--gl-fill-md)", border: "1px solid var(--gl-stroke)", boxShadow: "inset 0 2px 4px rgba(0,0,0,0.2), inset 0 -1px 0 rgba(255,255,255,0.04)" }}>
                  <motion.div initial={{ width: 0 }} animate={{ width: `${percentage}%` }} transition={{ duration: 2, ease: "easeOut" }} className="h-full relative rounded-2xl" style={{ background: currentData.color }}>
                    <div className="absolute inset-0 opacity-25" style={{ background: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 320'%3E%3Cpath fill='%23ffffff' fill-opacity='0.5' d='M0,160L48,176C96,192,192,224,288,218.7C384,213,480,171,576,165.3C672,160,768,192,864,197.3C960,203,1056,181,1152,165.3C1248,149,1344,139,1392,133.3L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z'%3E%3C/path%3E%3C/svg%3E\") repeat-x", backgroundSize: "800px 100%", animation: "wave 3s linear infinite" }} />
                    <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.3) 0%, transparent 50%)", borderRadius: "inherit" }} />
                  </motion.div>
                </div>
                <style>{`@keyframes wave { 0% { background-position-x: 0; } 100% { background-position-x: 800px; } }`}</style>
              </div>

              {/* بطاقة الإجراء */}
              <div className="relative overflow-hidden p-8 rounded-2xl text-center" style={{ background: "var(--gl-fill)", border: "1px solid var(--gl-stroke)", backdropFilter: "blur(30px)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08), inset 0 -1px 0 rgba(0,0,0,0.1)" }}>
                <GlassNoise />
                <div className="relative z-10">
                  {!passed ? (
                    <>
                      <p className="text-xl font-black mb-6" style={{ fontFamily: "'Outfit', sans-serif", color: "var(--txt)" }}>
                        Your level is <span style={{ color: currentData.id === "A" ? "#06b6d4" : currentData.id === "B" ? "#818cf8" : "#a855f7" }}>{currentData.id}</span>. Start here to improve.
                      </p>
                      <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} onClick={() => saveAndRoute(currentData.id, "")} className="btn-primary px-10 py-3">
                        Start Learning
                      </motion.button>
                    </>
                  ) : isLastLevel ? (
                    <>
                      <p className="text-xl font-black mb-6" style={{ fontFamily: "'Outfit', sans-serif", color: "#10b981" }}>
                        Outstanding! You are placed at Level C.
                      </p>
                      <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} onClick={() => saveAndRoute("C", "")} className="btn-primary px-10 py-3">
                        Go to Courses 🎉
                      </motion.button>
                    </>
                  ) : (
                    <>
                      <p className="text-xl font-black mb-6" style={{ fontFamily: "'Outfit', sans-serif", color: "#10b981" }}>
                        Great! Continue to the next level?
                      </p>
                      <div className="flex gap-3 justify-center flex-wrap">
                        <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} onClick={handleNextLevel} className="btn-primary px-8 py-3">
                          Yes, Challenge Me!
                        </motion.button>
                        <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} onClick={() => {
                          const nextLvl = allLevels[activeLevel + 1].id;
                          saveAndRoute(nextLvl, `Note: You are placed in Level ${nextLvl} based on your previous results.`);
                        }} className="btn-glass px-8 py-3">
                          No, Start Next Level
                        </motion.button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return null;
}