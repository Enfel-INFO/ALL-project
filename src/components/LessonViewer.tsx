"use client";
// src/components/LessonViewer.tsx
// FIXES:
// 1. Remembers last card index per lesson (persisted to DB via last_lesson_id concept)
// 2. Completed cards are colored (loaded from DB on mount)
// 3. Sidebar toggle uses hamburger icon (☰ / ✕)
// 4. Sidebar hides/shows correctly
// 5. Course progress bar updates in real-time

import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft, ChevronRight, ChevronDown,
  X, CheckCircle, Clock, Loader2,
  Mic, Trophy, Star, Menu,
  Headphones,
} from "lucide-react";
import { useUser } from "../context/UserContext";
import { ListeningCardPlayer } from "@/components/listening/ListeningCardPlayer";
import { useListeningCards } from "@/hooks/useListeningCards";

interface LessonCardProgress {
  listening_done: boolean;
  speaking_done:  boolean;
  completed:      boolean;
}
type ProgressMap = Record<string, LessonCardProgress>;

// Per-lesson card index stored in memory (survives navigation within the viewer)
const cardIndexMemory: Record<string, number> = {};

function LessonIcon({ type }: { type: string }) {
  if (type === "listening") return <span>🎧</span>;
  if (type === "quiz" || type === "exercise") return <span>✏️</span>;
  return <span>📄</span>;
}

// ── Course Complete Modal ────────────────────────────────────────────────────
function CourseCompleteModal({ courseName, onClose, onGoToCourses }: {
  courseName: string; onClose: () => void; onGoToCourses: () => void;
}) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}
        onClick={onClose}>
        <motion.div
          initial={{ opacity: 0, scale: 0.85, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85 }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
          onClick={e => e.stopPropagation()}
          style={{
            background: "var(--gl-fill-hv)", backdropFilter: "blur(40px) saturate(160%)",
            border: "1px solid var(--gl-stroke)", borderRadius: 24,
            padding: "40px 36px", maxWidth: 420, width: "100%",
            textAlign: "center", boxShadow: "0 24px 80px rgba(0,0,0,0.3)",
          }}>
          <motion.div
            initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.15, type: "spring", stiffness: 200 }}
            style={{
              width: 80, height: 80, borderRadius: "50%",
              background: "linear-gradient(135deg,rgba(251,191,36,0.2),rgba(251,191,36,0.08))",
              border: "1px solid rgba(251,191,36,0.3)",
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 20px",
            }}>
            <Trophy style={{ width: 36, height: 36, color: "#fbbf24" }} />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            style={{ display: "flex", justifyContent: "center", gap: 6, marginBottom: 16 }}>
            {[0,1,2].map(i => (
              <motion.div key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 + i * 0.1, type: "spring" }}>
                <Star style={{ width: 20, height: 20, color: "#fbbf24", fill: "#fbbf24" }} />
              </motion.div>
            ))}
          </motion.div>
          <h2 style={{ fontSize: 22, fontWeight: 900, color: "var(--txt)", fontFamily: "'Outfit', sans-serif", marginBottom: 8 }}>
            Course Complete! 🎉
          </h2>
          <p style={{ fontSize: 13, color: "var(--txt-3)", lineHeight: 1.6, marginBottom: 6 }}>You've finished</p>
          <p style={{ fontSize: 14, fontWeight: 700, color: "var(--txt)", marginBottom: 24, lineHeight: 1.4 }}>{courseName}</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={onGoToCourses}
              style={{ padding: "12px 0", borderRadius: 12, border: "none", background: "linear-gradient(135deg,#6366f1,#818cf8)", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", boxShadow: "0 6px 20px rgba(99,102,241,0.35)" }}>
              Go to My Courses
            </motion.button>
            <button onClick={onClose}
              style={{ padding: "11px 0", borderRadius: 12, background: "var(--gl-fill-md)", border: "1px solid var(--gl-stroke)", color: "var(--txt-2)", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
              Stay Here
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ── Module Group (sidebar) ────────────────────────────────────────────────────
function ModuleGroup({ mod, mi, lessonId, cardIndex, lessonCards, cardsVisible, defaultOpen, navigate, setCardIndex, onToggleCards, progressMap, completedCards }: {
  mod: any; mi: number; lessonId: string; cardIndex: number; lessonCards: any[];
  cardsVisible: boolean; defaultOpen: boolean;
  navigate: (l: any) => void; setCardIndex: (i: number) => void;
  onToggleCards: () => void; progressMap: ProgressMap; completedCards: Set<string>;
}) {
  const [open, setOpen] = useState(defaultOpen);
  useEffect(() => { if (defaultOpen) setOpen(true); }, [defaultOpen]);

  const isLessonDone = (l: any) => l.completed || !!progressMap[String(l.id)]?.completed;
  const completedInModule = mod.lessons.filter((l: any) => isLessonDone(l)).length;
  const allDone = completedInModule === mod.lessons.length && mod.lessons.length > 0;

  return (
    <div style={{ marginBottom: 2 }}>
      <button onClick={() => setOpen(o => !o)}
        style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", borderRadius: 10, background: open ? "rgba(99,102,241,0.08)" : "transparent", border: "none", cursor: "pointer", transition: "background 0.15s" }}>
        <div style={{ width: 22, height: 22, borderRadius: 7, flexShrink: 0, background: allDone ? "rgba(52,211,153,0.2)" : "rgba(99,102,241,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 800, color: allDone ? "#34d399" : "#818cf8" }}>
          {allDone ? <CheckCircle style={{ width: 12, height: 12 }} /> : mi + 1}
        </div>
        <div style={{ flex: 1, textAlign: "left", minWidth: 0 }}>
          <p style={{ fontSize: 11, fontWeight: 700, margin: 0, textTransform: "uppercase", letterSpacing: "0.05em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", color: allDone ? "#34d399" : "var(--txt-2)" }}>
            {mod.title}
          </p>
          <p style={{ fontSize: 10, color: "var(--txt-3)", margin: 0 }}>{completedInModule}/{mod.lessons.length} lessons</p>
        </div>
        <ChevronDown style={{ width: 13, height: 13, color: "var(--txt-3)", flexShrink: 0, transform: open ? "rotate(0deg)" : "rotate(-90deg)", transition: "transform 0.2s" }} />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} style={{ overflow: "hidden", paddingLeft: 10 }}>
            {mod.lessons.map((l: any, li: number) => {
              const isActive      = String(l.id) === String(lessonId);
              const lp            = progressMap[String(l.id)];
              const lessonDone    = l.completed || !!lp?.completed;
              const listeningDone = !!lp?.listening_done;
              const speakingDone  = !!lp?.speaking_done;

              return (
                <div key={l.id} style={{ marginBottom: 1 }}>
                  <motion.div whileHover={{ x: 2 }}
                    onClick={() => { if (isActive) onToggleCards(); else navigate(l); }}
                    style={{
                      display: "flex", alignItems: "center", gap: 8, padding: "6px 8px", borderRadius: 9,
                      cursor: "pointer",
                      background: isActive ? "rgba(99,102,241,0.12)" : lessonDone ? "rgba(52,211,153,0.05)" : "transparent",
                      borderLeft: `2px solid ${isActive ? "#6366f1" : lessonDone ? "rgba(52,211,153,0.4)" : "transparent"}`,
                      transition: "background 0.15s",
                    }}>
                    <div style={{
                      width: 26, height: 26, borderRadius: 8, flexShrink: 0,
                      background: lessonDone ? "rgba(52,211,153,0.15)" : isActive ? "rgba(99,102,241,0.2)" : "var(--gl-fill-md)",
                      border: `1px solid ${lessonDone ? "rgba(52,211,153,0.3)" : "var(--gl-stroke)"}`,
                      display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12,
                    }}>
                      {lessonDone ? <CheckCircle style={{ width: 13, height: 13, color: "#34d399" }} /> : <LessonIcon type="listening" />}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{
                        fontSize: 12, margin: 0,
                        color: lessonDone ? "#34d399" : isActive ? "var(--txt)" : "var(--txt-2)",
                        fontWeight: isActive ? 700 : lessonDone ? 600 : 400,
                        whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                      }}>
                        {li + 1}. {l.title}
                      </p>
                      {/* Mini progress indicators */}
                      {!lessonDone && (listeningDone || speakingDone) && (
                        <div style={{ display: "flex", gap: 4, marginTop: 2 }}>
                          <span style={{ fontSize: 9, color: listeningDone ? "#60a5fa" : "var(--txt-4)", display: "flex", alignItems: "center", gap: 1 }}>
                            <Headphones style={{ width: 8, height: 8 }} />
                            {listeningDone ? "✓" : "·"}
                          </span>
                          <span style={{ fontSize: 9, color: speakingDone ? "#34d399" : "var(--txt-4)", display: "flex", alignItems: "center", gap: 1 }}>
                            <Mic style={{ width: 8, height: 8 }} />
                            {speakingDone ? "✓" : "·"}
                          </span>
                        </div>
                      )}
                    </div>
                    {isActive && lessonCards.length > 0 && (
                      <ChevronDown style={{ width: 12, height: 12, color: "#818cf8", flexShrink: 0, transform: cardsVisible ? "rotate(0deg)" : "rotate(-90deg)", transition: "transform 0.2s" }} />
                    )}
                  </motion.div>

                  <AnimatePresence initial={false}>
                    {isActive && cardsVisible && lessonCards.length > 0 && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.18 }} style={{ overflow: "hidden", paddingLeft: 14, paddingTop: 2, paddingBottom: 4 }}>
                        {lessonCards.map((c: any, ci: number) => {
                          const isActiveCard = ci === cardIndex;
                          const cardDone     = completedCards.has(String(c.id));
                          return (
                            <motion.div key={c.id} whileHover={{ x: 2 }}
                              onClick={e => { e.stopPropagation(); setCardIndex(ci); }}
                              style={{
                                display: "flex", alignItems: "center", gap: 7, padding: "4px 8px", borderRadius: 7,
                                cursor: "pointer", marginBottom: 1,
                                background: isActiveCard ? "rgba(99,102,241,0.10)" : cardDone ? "rgba(52,211,153,0.05)" : "transparent",
                                borderLeft: `2px solid ${isActiveCard ? "#818cf8" : cardDone ? "rgba(52,211,153,0.4)" : "rgba(99,102,241,0.15)"}`,
                              }}>
                              <div style={{
                                width: 18, height: 18, borderRadius: 5, flexShrink: 0,
                                background: cardDone ? "rgba(52,211,153,0.2)" : isActiveCard ? "rgba(99,102,241,0.25)" : "var(--gl-fill-md)",
                                border: `1px solid ${cardDone ? "rgba(52,211,153,0.4)" : isActiveCard ? "rgba(99,102,241,0.4)" : "var(--gl-stroke)"}`,
                                display: "flex", alignItems: "center", justifyContent: "center",
                                fontSize: 9, fontWeight: 700, color: cardDone ? "#34d399" : isActiveCard ? "#818cf8" : "var(--txt-3)",
                              }}>
                                {cardDone ? <CheckCircle style={{ width: 10, height: 10 }} /> : ci + 1}
                              </div>
                              <p style={{ fontSize: 11, margin: 0, flex: 1, color: cardDone ? "#34d399" : isActiveCard ? "var(--txt)" : "var(--txt-3)", fontWeight: isActiveCard ? 600 : cardDone ? 500 : 400, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                {cardDone ? "✓" : "🎧"} {c.title}
                              </p>
                            </motion.div>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Listening Section ─────────────────────────────────────────────────────────
function ListeningSection({ lessonId, courseId, cardIndex, setCardIndex, onCardsLoaded, onCardComplete, completedCards, onLessonComplete }: {
  lessonId: string; courseId: string; cardIndex: number;
  setCardIndex: (i: number) => void; onCardsLoaded: (cards: any[]) => void;
  onCardComplete: (cardId: string, score?: number) => void;
  completedCards: Set<string>; onLessonComplete: () => void;
}) {
  const { cards, loading } = useListeningCards(courseId);
  const lessonCards = cards.filter((c: any) => String(c.lesson_id) === String(lessonId));

  useEffect(() => {
    if (loading) return;
    onCardsLoaded(lessonCards);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, lessonId]);

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "64px 0" }}>
      <Loader2 className="animate-spin" style={{ width: 20, height: 20, color: "var(--txt-3)" }} />
    </div>
  );

  if (lessonCards.length === 0) return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: "64px 0" }}>
      <span style={{ fontSize: 36 }}>🎧</span>
      <p style={{ fontSize: 13, color: "var(--txt-3)" }}>No listening cards yet for this lesson.</p>
    </div>
  );

  const safeIndex = Math.min(cardIndex, lessonCards.length - 1);
  const card     = lessonCards[safeIndex];
  const isFirst  = safeIndex === 0;
  const isLast   = safeIndex === lessonCards.length - 1;
  const doneCount = lessonCards.filter(c => completedCards.has(String(c.id))).length;
  const allDone   = doneCount === lessonCards.length;

  const handleNext = () => {
    onCardComplete(String(card.id));
    if (!isLast) setCardIndex(safeIndex + 1);
  };

  return (
    <div>
      {/* Progress dots */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
          <span style={{ fontSize: 11, color: "var(--txt-3)", fontWeight: 600 }}>
            Card {safeIndex + 1} of {lessonCards.length}
          </span>
          <span style={{ fontSize: 11, color: allDone ? "#34d399" : "var(--txt-3)", fontWeight: allDone ? 700 : 400 }}>
            {allDone ? "✓ All done" : `${doneCount}/${lessonCards.length} done`}
          </span>
        </div>
        <div style={{ height: 4, borderRadius: 99, background: "var(--gl-fill-md)", overflow: "hidden", marginBottom: 6 }}>
          <motion.div
            animate={{ width: `${lessonCards.length > 0 ? (doneCount / lessonCards.length) * 100 : 0}%` }}
            transition={{ duration: 0.5 }}
            style={{ height: "100%", background: allDone ? "linear-gradient(90deg,#059669,#34d399)" : "linear-gradient(90deg,#4f46e5,#818cf8)", borderRadius: 99 }}
          />
        </div>
        <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
          {lessonCards.map((c, i) => {
            const isDone = completedCards.has(String(c.id));
            return (
              <button key={c.id} onClick={() => setCardIndex(i)}
                style={{ height: 4, borderRadius: 99, border: "none", cursor: "pointer", padding: 0, width: i === safeIndex ? 24 : 8, flexShrink: 0, background: isDone ? "#34d399" : i === safeIndex ? "#6366f1" : "var(--gl-stroke)", transition: "all 0.3s" }} />
            );
          })}
        </div>
      </div>

      {/* Card */}
      <AnimatePresence mode="wait">
        <motion.div key={`${lessonId}-${card.id}`}
          initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.2 }}>
          <ListeningCardPlayer card={card} />
        </motion.div>
      </AnimatePresence>

      {/* Nav */}
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20, gap: 12 }}>
        <button onClick={() => setCardIndex(Math.max(0, safeIndex - 1))} disabled={isFirst}
          className="btn-glass"
          style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 20px", borderRadius: 12, fontSize: 13, fontWeight: 600, opacity: isFirst ? 0.4 : 1, cursor: isFirst ? "not-allowed" : "pointer" }}>
          <ChevronLeft style={{ width: 15, height: 15 }} /> Previous
        </button>

        {isLast ? (
          <button onClick={() => { onCardComplete(String(card.id)); onLessonComplete(); }}
            style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 22px", borderRadius: 12, fontSize: 13, fontWeight: 700, background: allDone ? "linear-gradient(135deg,#059669,#34d399)" : "linear-gradient(135deg,#6366f1,#818cf8)", color: "#fff", border: "none", cursor: "pointer", boxShadow: allDone ? "0 6px 20px rgba(52,211,153,0.3)" : "0 6px 20px rgba(99,102,241,0.35)", transition: "all 0.3s" }}>
            <CheckCircle style={{ width: 14, height: 14 }} />
            {allDone ? "Complete Lesson ✓" : "Mark Lesson Done"}
          </button>
        ) : (
          <button onClick={handleNext} className="btn-primary"
            style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 22px", borderRadius: 12, fontSize: 13, fontWeight: 700 }}>
            Next Card <ChevronRight style={{ width: 15, height: 15 }} />
          </button>
        )}
      </div>
    </div>
  );
}

function SpeakingSection() {
  return (
    <div className="glass" style={{ borderRadius: 20, padding: "40px 28px", textAlign: "center", border: "1px dashed var(--gl-stroke)" }}>
      <div style={{ width: 52, height: 52, borderRadius: "50%", background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.2)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
        <Mic style={{ width: 22, height: 22, color: "#34d399" }} />
      </div>
      <p style={{ fontSize: 16, fontWeight: 700, color: "var(--txt-2)", marginBottom: 6 }}>Speaking Cards Coming Soon</p>
      <p style={{ fontSize: 13, color: "var(--txt-3)", maxWidth: 340, margin: "0 auto" }}>
        Complete the listening section first, then practise speaking the same language.
      </p>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function LessonViewer() {
  const params   = useParams();
  const router   = useRouter();
  const { user } = useUser();

  const courseId = params?.id       as string;
  const lessonId = params?.lessonId as string;

  const [course,        setCourse]        = useState<any>(null);
  const [lesson,        setLesson]        = useState<any>(null);
  const [allLessons,    setAllLessons]    = useState<any[]>([]);
  const [loading,       setLoading]       = useState(true);
  // FIX: sidebar starts open but can be toggled
  const [sidebarOpen,   setSidebarOpen]   = useState(true);
  const [activeSection, setActiveSection] = useState<"listening" | "speaking">("listening");
  // FIX: restore card index from memory map on lesson change
  const [cardIndex,     setCardIndex]     = useState(() => cardIndexMemory[lessonId] ?? 0);
  const [lessonCards,   setLessonCards]   = useState<any[]>([]);
  const [cardsVisible,  setCardsVisible]  = useState(true);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [progressMap,    setProgressMap]    = useState<ProgressMap>({});
  // FIX: completedCards loaded from DB on mount, not just in-session
  const [completedCards, setCompletedCards] = useState<Set<string>>(new Set());
  const [coursePercent,  setCoursePercent]  = useState(0);
  const savingRef = useRef<Set<string>>(new Set());

  // Update memory when cardIndex changes
  const handleSetCardIndex = useCallback((i: number) => {
    setCardIndex(i);
    cardIndexMemory[lessonId] = i;
  }, [lessonId]);

  // FIX: on lesson change, restore from memory (don't always reset to 0)
  useEffect(() => {
    const remembered = cardIndexMemory[lessonId] ?? 0;
    setCardIndex(remembered);
    setLessonCards([]);
    setCardsVisible(true);
    savingRef.current = new Set();
    // NOTE: do NOT reset completedCards here — they come from DB load below
  }, [lessonId]);

  // Load course data + completed cards from DB
  useEffect(() => {
    if (!courseId || !user?.id) return;
    setLoading(true);
    fetch(`/api/courses/${courseId}?student_id=${user.id}`)
  .then(async r => {
    const text = await r.text();
    console.log("[LessonViewer] raw response:", text);
    console.log("[LessonViewer] status:", r.status);
    console.log("[LessonViewer] courseId:", courseId, "userId:", user.id);
    return JSON.parse(text);
  })
  .then(data => {
if (!data.success) { 
  console.error("[LessonViewer] API failed:", data);
  router.replace("/dashboard/courses"); 
  return; 
}
console.log("[LessonViewer] course data:", data.course);
console.log("[LessonViewer] looking for lessonId:", lessonId);
console.log("[LessonViewer] flat lessons:", (data.course?.modules ?? []).flatMap((m: any) => m.lessons ?? []).map((l: any) => l.id));        setCourse(data.course);
        setCoursePercent(data.course?.progress ?? 0);

        const flat = (data.course.modules ?? []).flatMap((m: any) =>
          (m.lessons ?? []).map((l: any) => ({ ...l, moduleName: m.title, moduleId: m.id }))
        );
        setAllLessons(flat);
        setLesson(flat.find((l: any) => String(l.id) === String(lessonId)) ?? null);
        setActiveSection("listening");

        const map: ProgressMap = {};
        flat.forEach((l: any) => {
          if (l.progress) {
            map[String(l.id)] = {
              listening_done: !!l.progress.listening_done,
              speaking_done:  !!l.progress.speaking_done,
              completed:      !!l.progress.completed,
            };
          } else if (l.completed) {
            map[String(l.id)] = { listening_done: true, speaking_done: true, completed: true };
          }
        });
        setProgressMap(map);
      })
    .catch((err) => {
  console.error("[LessonViewer] fetch error:", err);
  router.replace("/dashboard/courses");
})
      .finally(() => setLoading(false));
  }, [courseId, lessonId, user?.id, router]);

  // FIX: Load completed cards for THIS lesson from DB
  useEffect(() => {
    if (!lessonId || !user?.id || !courseId) return;

    fetch(`/api/progress/card?student_id=${user.id}&lesson_id=${lessonId}&course_id=${courseId}`)
      .then(r => r.json())
      .then(data => {
        if (data.success && data.completed_card_ids) {
          setCompletedCards(new Set(data.completed_card_ids.map(String)));
          // FIX: if there's a saved card index from DB, use it (but memory takes precedence if already set)
          if (data.last_card_index != null && !(lessonId in cardIndexMemory)) {
            const idx = Number(data.last_card_index);
            setCardIndex(idx);
            cardIndexMemory[lessonId] = idx;
          }
        }
      })
      .catch(() => {}); // non-fatal
  }, [lessonId, user?.id, courseId]);

  // ── Save card progress immediately ────────────────────────────────────────
  const handleCardComplete = useCallback(async (cardId: string, score?: number) => {
    if (savingRef.current.has(cardId)) return;
    savingRef.current.add(cardId);

    setCompletedCards(prev => { const n = new Set(prev); n.add(cardId); return n; });

    try {
      const res = await fetch("/api/progress/card", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_id: user?.id,
          lesson_id:  lessonId,
          course_id:  courseId,
          card_type:  "listening",
          card_id:    cardId,
          card_index: cardIndex,
          score,
        }),
      });
      const data = await res.json();
      if (data.success) {
        if (data.percent != null) setCoursePercent(data.percent);
        setProgressMap(prev => ({
          ...prev,
          [String(lessonId)]: {
            ...prev[String(lessonId)],
            listening_done: true,
            completed:      data.lesson_complete ?? false,
            speaking_done:  data.speaking_done  ?? false,
          },
        }));
      }
    } catch (err) {
      console.error("[LessonViewer] card save failed:", err);
    } finally {
      savingRef.current.delete(cardId);
    }
  }, [user?.id, lessonId, courseId, cardIndex]);

  // ── Lesson complete ───────────────────────────────────────────────────────
  const handleLessonComplete = useCallback(async () => {
    if (!user?.id) return;
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_id: user.id, lesson_id: lessonId, course_id: courseId,
          listening_done: true, speaking_done: true,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setCoursePercent(data.percent ?? coursePercent);
        setProgressMap(prev => ({
          ...prev,
          [String(lessonId)]: { listening_done: true, speaking_done: true, completed: true },
        }));
        setAllLessons(prev => prev.map(l =>
          String(l.id) === String(lessonId) ? { ...l, completed: true } : l
        ));
      }
    } catch (err) {
      console.error("[LessonViewer] lesson complete failed:", err);
    }
  }, [user?.id, lessonId, courseId, coursePercent]);

  const handleCompleteCourse = useCallback(async () => {
    if (!progressMap[String(lessonId)]?.completed) await handleLessonComplete();
    setShowCompleteModal(true);
  }, [handleLessonComplete, lessonId, progressMap]);

  const currentIndex = allLessons.findIndex(l => String(l.id) === String(lessonId));
  const prevLesson   = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const nextLesson   = currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null;
  const isLastLesson = !nextLesson;

  const navigate = (l: any) => {
    setLessonCards([]); setCardsVisible(true);
    // Don't reset cardIndex here — useEffect will restore from memory
    router.push(`/dashboard/course/${courseId}/lesson/${l.id}`);
  };

  const moduleGroups = (course?.modules ?? []).map((m: any) => ({
    ...m,
    lessons: allLessons.filter(l => String(l.moduleId) === String(m.id)),
  }));

  const completedCount      = allLessons.filter(l => l.completed || !!progressMap[String(l.id)]?.completed).length;
  const currentLessonDone   = !!progressMap[String(lessonId)]?.completed || allLessons.find(l => String(l.id) === String(lessonId))?.completed;
  const courseComplete       = allLessons.length > 0 && completedCount === allLessons.length;

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg-base)" }}>
      <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: "var(--gl-stroke)", borderTopColor: "#6366f1" }} />
    </div>
  );

  if (!lesson) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4" style={{ background: "var(--bg-base)" }}>
      <p style={{ color: "var(--txt-3)", fontSize: 14 }}>Lesson not found</p>
      <button className="btn-glass px-6 py-2 text-sm" onClick={() => router.push("/dashboard/courses")}>Back to Courses</button>
    </div>
  );

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden", background: "var(--bg-base)" }}>

      {showCompleteModal && (
        <CourseCompleteModal
          courseName={course?.title ?? ""}
          onClose={() => setShowCompleteModal(false)}
          onGoToCourses={() => router.push("/dashboard/courses")}
        />
      )}

      <div className="glass-scene" style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }}>
        <div className="glass-blob glass-blob-1" /><div className="glass-blob glass-blob-2" />
        <div className="glass-blob glass-blob-3" /><div className="glass-blob glass-blob-4" />
        <div className="glass-scene-noise" /><div className="glass-scene-grid" />
      </div>

      <div style={{ position: "relative", zIndex: 1, display: "flex", flex: 1, height: "100vh", overflow: "hidden" }}>

        {/* SIDEBAR */}
        <AnimatePresence initial={false}>
          {sidebarOpen && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }} animate={{ width: 290, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }} transition={{ duration: 0.22, ease: "easeInOut" }}
              style={{ flexShrink: 0, height: "100vh", overflow: "hidden", background: "var(--gl-fill)", backdropFilter: "blur(60px) saturate(160%)", borderRight: "1px solid var(--gl-stroke)", display: "flex", flexDirection: "column" }}>

              {/* Course header */}
              <div style={{ padding: "16px 14px 12px", flexShrink: 0, borderBottom: "1px solid var(--gl-stroke)" }}>
                <div style={{ height: 110, borderRadius: 12, overflow: "hidden", marginBottom: 10, position: "relative" }}>
                  {course?.thumbnail_url
                    ? <img src={course.thumbnail_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    : <div style={{ width: "100%", height: "100%", background: course?.color_hex || "linear-gradient(135deg,#1e1b4b,#312e81)", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ fontSize: 28 }}>🎧</span></div>}
                  {/* Real-time progress stripe */}
                  <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 4, background: "rgba(0,0,0,0.4)" }}>
                    <motion.div
                      animate={{ width: `${Math.min(100, coursePercent)}%` }}
                      transition={{ duration: 0.6 }}
                      style={{ height: "100%", background: coursePercent >= 100 ? "linear-gradient(90deg,#059669,#34d399)" : "linear-gradient(90deg,#6366f1,#818cf8)", boxShadow: "0 0 6px rgba(99,102,241,0.5)" }}
                    />
                  </div>
                </div>
                <p style={{ fontSize: 12, fontWeight: 700, color: "var(--txt)", margin: "0 0 2px", lineHeight: 1.3 }}>{course?.title}</p>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <p style={{ fontSize: 10, color: "var(--txt-3)", margin: 0 }}>{completedCount}/{allLessons.length} lessons</p>
                  <span style={{ fontSize: 11, fontWeight: 800, color: coursePercent >= 100 ? "#34d399" : "#818cf8", fontVariantNumeric: "tabular-nums" }}>
                    {Math.min(100, coursePercent)}%
                  </span>
                </div>

                {isLastLesson && (
                  <motion.button initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                    onClick={handleCompleteCourse}
                    style={{ marginTop: 10, width: "100%", padding: "8px 0", borderRadius: 10, border: "none", background: courseComplete ? "linear-gradient(135deg,#059669,#34d399)" : "linear-gradient(135deg,#6366f1,#818cf8)", color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                    <Trophy style={{ width: 12, height: 12 }} />
                    {courseComplete ? "Course Complete!" : "Complete Course"}
                  </motion.button>
                )}
              </div>

              {/* Module list */}
              <div style={{ flex: 1, overflowY: "auto", padding: "8px 6px 20px" }}>
                {moduleGroups.map((mod: any, mi: number) => (
                  <ModuleGroup
                    key={mod.id} mod={mod} mi={mi} lessonId={lessonId}
                    cardIndex={cardIndex} lessonCards={lessonCards} cardsVisible={cardsVisible}
                    defaultOpen={mod.lessons.some((l: any) => String(l.id) === String(lessonId))}
                    navigate={navigate} setCardIndex={handleSetCardIndex}
                    onToggleCards={() => setCardsVisible(v => !v)}
                    progressMap={progressMap} completedCards={completedCards}
                  />
                ))}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* MAIN */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minWidth: 0 }}>

          {/* Topbar */}
          <div style={{ height: 52, display: "flex", alignItems: "center", gap: 10, padding: "0 20px", borderBottom: "1px solid var(--gl-stroke)", background: "var(--gl-fill)", backdropFilter: "blur(60px)", flexShrink: 0 }}>
            {/* FIX: hamburger icon (☰ lines) */}
            <button
              onClick={() => setSidebarOpen(o => !o)}
              className="btn-glass"
              title={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
              style={{
                width: 34, height: 34, padding: 0, borderRadius: 8, flexShrink: 0,
                display: "flex", alignItems: "center", justifyContent: "center",
                color: sidebarOpen ? "#818cf8" : "var(--txt-3)",
                background: sidebarOpen ? "rgba(99,102,241,0.12)" : undefined,
                border: sidebarOpen ? "1px solid rgba(99,102,241,0.3)" : "1px solid var(--gl-stroke)",
                cursor: "pointer",
              }}>
              {/* Three horizontal lines (hamburger) */}
              <div style={{ display: "flex", flexDirection: "column", gap: 3.5 }}>
                <div style={{ width: 14, height: 1.5, borderRadius: 2, background: sidebarOpen ? "#818cf8" : "var(--txt-3)", transition: "all 0.2s" }} />
                <div style={{ width: 14, height: 1.5, borderRadius: 2, background: sidebarOpen ? "#818cf8" : "var(--txt-3)", transition: "all 0.2s" }} />
                <div style={{ width: 14, height: 1.5, borderRadius: 2, background: sidebarOpen ? "#818cf8" : "var(--txt-3)", transition: "all 0.2s" }} />
              </div>
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, overflow: "hidden", flex: 1 }}>
              <span onClick={() => router.push("/dashboard/courses")} style={{ color: "var(--txt-3)", cursor: "pointer", whiteSpace: "nowrap" }}>{course?.title}</span>
              <span style={{ color: "var(--txt-3)", opacity: 0.4 }}>›</span>
              <span style={{ color: "var(--txt-2)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{lesson.moduleName}</span>
              <span style={{ color: "var(--txt-3)", opacity: 0.4 }}>›</span>
              <span style={{ color: "var(--txt)", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{lesson.title}</span>
              {lessonCards.length > 0 && (
                <>
                  <span style={{ color: "var(--txt-3)", opacity: 0.4 }}>›</span>
                  <span style={{ color: "#818cf8", fontWeight: 600, whiteSpace: "nowrap" }}>Card {cardIndex + 1}/{lessonCards.length}</span>
                </>
              )}
              {currentLessonDone && (
                <span style={{ display: "flex", alignItems: "center", gap: 3, padding: "2px 8px", borderRadius: 99, background: "rgba(52,211,153,0.12)", border: "1px solid rgba(52,211,153,0.25)", fontSize: 10, fontWeight: 600, color: "#34d399", flexShrink: 0 }}>
                  <CheckCircle style={{ width: 9, height: 9 }} /> Done
                </span>
              )}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
              {/* Live percent badge */}
              <div style={{ padding: "3px 10px", borderRadius: 99, background: "var(--gl-fill-md)", border: "1px solid var(--gl-stroke)", fontSize: 11, fontWeight: 800, color: coursePercent >= 100 ? "#34d399" : "#818cf8", fontVariantNumeric: "tabular-nums" }}>
                {Math.min(100, coursePercent)}%
              </div>
              {lesson.duration_minutes && (
                <span style={{ fontSize: 11, color: "var(--txt-3)", display: "flex", alignItems: "center", gap: 3 }}>
                  <Clock style={{ width: 11, height: 11 }} />{lesson.duration_minutes}m
                </span>
              )}
              {isLastLesson && (
                <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={handleCompleteCourse}
                  style={{ display: "flex", alignItems: "center", gap: 5, padding: "6px 12px", borderRadius: 8, border: "none", background: courseComplete ? "linear-gradient(135deg,#059669,#34d399)" : "linear-gradient(135deg,#6366f1,#818cf8)", color: "#fff", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>
                  <Trophy style={{ width: 11, height: 11 }} /> Complete
                </motion.button>
              )}
              <button onClick={() => router.push("/dashboard/courses")} className="btn-glass"
                style={{ width: 32, height: 32, padding: 0, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <X style={{ width: 14, height: 14, color: "var(--txt-3)" }} />
              </button>
            </div>
          </div>

          {/* Lesson header */}
          <div style={{ padding: "20px 40px 16px", borderBottom: "1px solid var(--gl-stroke)", background: "var(--gl-fill)", flexShrink: 0 }}>
            <div style={{ maxWidth: 860, margin: "0 auto" }}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 20 }}>
                <div>
                  <div style={{ display: "flex", gap: 6, marginBottom: 7, flexWrap: "wrap" }}>
                    <span style={{ padding: "3px 10px", borderRadius: 99, fontSize: 11, fontWeight: 700, background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.2)", color: "#818cf8" }}>🎧 Listening</span>
                    <span style={{ padding: "3px 10px", borderRadius: 99, fontSize: 11, background: "var(--gl-fill-md)", border: "1px solid var(--gl-stroke)", color: "var(--txt-3)" }}>{lesson.moduleName}</span>
                    {currentLessonDone && (
                      <span style={{ padding: "3px 10px", borderRadius: 99, fontSize: 11, fontWeight: 700, background: "rgba(52,211,153,0.12)", border: "1px solid rgba(52,211,153,0.25)", color: "#34d399" }}>✓ Completed</span>
                    )}
                  </div>
                  <h1 style={{ fontSize: 20, fontWeight: 800, color: "var(--txt)", margin: "0 0 4px", letterSpacing: "-0.02em" }}>{lesson.title}</h1>
                  {lesson.description && <p style={{ fontSize: 13, color: "var(--txt-3)", lineHeight: 1.6, margin: 0, maxWidth: 560 }}>{lesson.description}</p>}
                </div>
                <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 5 }}>
                  <span style={{ fontSize: 10, color: "var(--txt-3)" }}>Lesson {currentIndex + 1}/{allLessons.length}</span>
                  <div style={{ display: "flex", gap: 3 }}>
                    {allLessons.slice(0, 16).map((l, i) => {
                      const lDone = l.completed || !!progressMap[String(l.id)]?.completed;
                      return (
                        <div key={i} style={{ width: i === currentIndex ? 16 : 5, height: 4, borderRadius: 99, background: lDone ? "#34d399" : i === currentIndex ? "#6366f1" : "var(--gl-stroke)", transition: "all 0.3s" }} />
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div style={{ flex: 1, overflowY: "auto" }}>
            <div style={{ padding: "24px 40px 60px", maxWidth: 860, margin: "0 auto", width: "100%", boxSizing: "border-box" }}>

              {/* Section tabs */}
              <div className="glass" style={{ display: "inline-flex", gap: 4, marginBottom: 24, borderRadius: 12, padding: 4 }}>
                {(["listening", "speaking"] as const).map(sec => (
                  <button key={sec} onClick={() => setActiveSection(sec)}
                    style={{ padding: "8px 20px", borderRadius: 9, border: activeSection === sec ? "1px solid var(--gl-stroke)" : "1px solid transparent", cursor: "pointer", fontSize: 13, fontWeight: 700, display: "flex", alignItems: "center", gap: 6, background: activeSection === sec ? (sec === "listening" ? "rgba(99,102,241,0.18)" : "rgba(52,211,153,0.14)") : "transparent", color: activeSection === sec ? (sec === "listening" ? "#818cf8" : "#34d399") : "var(--txt-3)", transition: "all 0.2s" }}>
                    {sec === "listening" ? "🎧" : "🎤"}
                    {sec.charAt(0).toUpperCase() + sec.slice(1)}
                    {sec === "listening" && progressMap[String(lessonId)]?.listening_done && (
                      <CheckCircle style={{ width: 11, height: 11, color: "#34d399" }} />
                    )}
                    {sec === "speaking" && progressMap[String(lessonId)]?.speaking_done && (
                      <CheckCircle style={{ width: 11, height: 11, color: "#34d399" }} />
                    )}
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.div key={activeSection} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
                  {activeSection === "listening"
                    ? <ListeningSection
                        lessonId={lessonId} courseId={courseId}
                        cardIndex={cardIndex} setCardIndex={handleSetCardIndex}
                        onCardsLoaded={setLessonCards} onCardComplete={handleCardComplete}
                        completedCards={completedCards} onLessonComplete={handleLessonComplete}
                      />
                    : <SpeakingSection />}
                </motion.div>
              </AnimatePresence>

              {/* Prev/Next lesson */}
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 48, paddingTop: 24, borderTop: "1px solid var(--gl-stroke)", gap: 12 }}>
                <button onClick={() => prevLesson && navigate(prevLesson)} disabled={!prevLesson}
                  className="btn-glass"
                  style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 18px", borderRadius: 12, fontSize: 13, fontWeight: 600, opacity: prevLesson ? 1 : 0.4, cursor: prevLesson ? "pointer" : "not-allowed", maxWidth: "45%" }}>
                  <ChevronLeft style={{ width: 15, height: 15, flexShrink: 0 }} />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{prevLesson ? prevLesson.title : "No previous"}</span>
                </button>

                {isLastLesson ? (
                  <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={handleCompleteCourse}
                    style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 22px", borderRadius: 12, border: "none", background: "linear-gradient(135deg,#6366f1,#818cf8)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", boxShadow: "0 6px 20px rgba(99,102,241,0.35)" }}>
                    <Trophy style={{ width: 14, height: 14 }} /> Complete Course 🎉
                  </motion.button>
                ) : (
                  <button onClick={() => nextLesson && navigate(nextLesson)} disabled={!nextLesson}
                    className="btn-primary"
                    style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 22px", borderRadius: 12, fontSize: 13, fontWeight: 700, opacity: nextLesson ? 1 : 0.4, cursor: nextLesson ? "pointer" : "not-allowed", maxWidth: "45%" }}>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{nextLesson?.title}</span>
                    <ChevronRight style={{ width: 15, height: 15, flexShrink: 0 }} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}