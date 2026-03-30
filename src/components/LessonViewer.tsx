"use client";
// src/components/LessonViewer.tsx

import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft, ChevronRight, ChevronDown, X, BookOpen,
  CheckCircle, Clock, Loader2, Mic,
} from "lucide-react";
import { useUser } from "../context/UserContext";
import { ListeningCardPlayer } from "@/components/listening/ListeningCardPlayer";
import { useListeningCards } from "@/hooks/useListeningCards";

// ─── Types ────────────────────────────────────────────────────────────────────

interface CardProgress {
  listening_done: boolean;
  speaking_done: boolean;
  completed: boolean;
  listening_score?: number;
  speaking_score?: number;
}

// lessonId → CardProgress
type LessonProgressMap = Record<string, CardProgress>;

// ─── helpers ─────────────────────────────────────────────────────────────────

function LessonIcon({ type }: { type: string }) {
  if (type === "listening") return <span>🎧</span>;
  if (type === "quiz" || type === "exercise") return <span>✏️</span>;
  if (type === "reading") return <span>📖</span>;
  return <span>📄</span>;
}

// ─── ModuleGroup ──────────────────────────────────────────────────────────────

function ModuleGroup({
  mod, mi, lessonId, cardIndex, lessonCards,
  cardsVisible, defaultOpen, navigate, setCardIndex, onToggleCards,
  progressMap, completedCards,
}: {
  mod: any; mi: number; lessonId: string;
  cardIndex: number; lessonCards: any[];
  cardsVisible: boolean;
  defaultOpen: boolean;
  navigate: (l: any) => void;
  setCardIndex: (i: number) => void;
  onToggleCards: () => void;
  progressMap: LessonProgressMap;
  completedCards: Set<string>; // card ids the student finished this session
}) {
  const [open, setOpen] = useState(defaultOpen);

  useEffect(() => {
    if (defaultOpen) setOpen(true);
  }, [defaultOpen]);

  // A lesson is "done" if it came from the DB as completed OR we just finished it
  const isLessonDone = (l: any) =>
    l.completed || !!progressMap[String(l.id)]?.completed;

  const completedInModule = mod.lessons.filter((l: any) => isLessonDone(l)).length;
  const moduleAllDone     = completedInModule === mod.lessons.length && mod.lessons.length > 0;

  return (
    <div style={{ marginBottom: 2 }}>
      {/* Module header */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: "100%", display: "flex", alignItems: "center", gap: 8,
          padding: "8px 10px", borderRadius: 10,
          background: open ? "rgba(99,102,241,0.08)" : "transparent",
          border: "none", cursor: "pointer", transition: "background 0.15s",
        }}
        onMouseEnter={e => (e.currentTarget.style.background = "rgba(99,102,241,0.08)")}
        onMouseLeave={e => (e.currentTarget.style.background = open ? "rgba(99,102,241,0.08)" : "transparent")}
      >
        {/* Module number badge — green when all lessons done */}
        <div style={{
          width: 22, height: 22, borderRadius: 7, flexShrink: 0,
          background: moduleAllDone ? "rgba(52,211,153,0.2)" : "rgba(99,102,241,0.2)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 10, fontWeight: 800,
          color: moduleAllDone ? "#34d399" : "#818cf8",
          transition: "background 0.3s, color 0.3s",
        }}>
          {moduleAllDone
            ? <CheckCircle style={{ width: 12, height: 12 }} />
            : mi + 1}
        </div>
        <div style={{ flex: 1, textAlign: "left", minWidth: 0 }}>
          <p style={{
            fontSize: 11, fontWeight: 700, margin: 0,
            textTransform: "uppercase", letterSpacing: "0.05em",
            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
            color: moduleAllDone ? "#34d399" : "var(--txt-2)",
            transition: "color 0.3s",
          }}>{mod.title}</p>
          <p style={{ fontSize: 10, color: "var(--txt-3)", margin: 0 }}>
            {completedInModule}/{mod.lessons.length} lessons
          </p>
        </div>
        <ChevronDown style={{
          width: 13, height: 13, color: "var(--txt-3)", flexShrink: 0,
          transform: open ? "rotate(0deg)" : "rotate(-90deg)",
          transition: "transform 0.2s",
        }} />
      </button>

      {/* Lessons */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            style={{ overflow: "hidden", paddingLeft: 10 }}
          >
            {mod.lessons.map((l: any, li: number) => {
              const isActiveLesson = String(l.id) === String(lessonId);
              const lessonDone     = isLessonDone(l);

              return (
                <div key={l.id} style={{ marginBottom: 1 }}>
                  {/* Lesson row */}
                  <motion.div
                    whileHover={{ x: 2 }}
                    onClick={() => {
                      if (isActiveLesson) {
                        onToggleCards();
                      } else {
                        navigate(l);
                      }
                    }}
                    style={{
                      display: "flex", alignItems: "center", gap: 8,
                      padding: "6px 8px", borderRadius: 9, cursor: "pointer",
                      background: isActiveLesson
                        ? "rgba(99,102,241,0.12)"
                        : lessonDone ? "rgba(52,211,153,0.05)" : "transparent",
                      borderLeft: `2px solid ${
                        isActiveLesson ? "#6366f1"
                        : lessonDone   ? "rgba(52,211,153,0.4)"
                        : "transparent"
                      }`,
                      transition: "background 0.15s, border-color 0.3s",
                    }}
                    onMouseEnter={e => {
                      if (!isActiveLesson)
                        (e.currentTarget as HTMLElement).style.background =
                          lessonDone ? "rgba(52,211,153,0.08)" : "var(--gl-fill)";
                    }}
                    onMouseLeave={e => {
                      if (!isActiveLesson)
                        (e.currentTarget as HTMLElement).style.background =
                          lessonDone ? "rgba(52,211,153,0.05)" : "transparent";
                    }}
                  >
                    {/* Lesson icon */}
                    <div style={{
                      width: 26, height: 26, borderRadius: 8, flexShrink: 0,
                      background: lessonDone
                        ? "rgba(52,211,153,0.15)"
                        : isActiveLesson ? "rgba(99,102,241,0.2)" : "var(--gl-fill-md)",
                      border: `1px solid ${lessonDone ? "rgba(52,211,153,0.3)" : "var(--gl-stroke)"}`,
                      display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12,
                      transition: "background 0.3s, border-color 0.3s",
                    }}>
                      {lessonDone
                        ? <CheckCircle style={{ width: 13, height: 13, color: "#34d399" }} />
                        : <LessonIcon type={l.type ?? "listening"} />}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{
                        fontSize: 12, margin: 0,
                        color: lessonDone   ? "#34d399"
                              : isActiveLesson ? "var(--txt)"
                              : "var(--txt-2)",
                        fontWeight: isActiveLesson ? 700 : lessonDone ? 600 : 400,
                        whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                        transition: "color 0.3s",
                      }}>
                        {li + 1}. {l.title}
                      </p>
                      {l.duration_minutes && (
                        <p style={{ fontSize: 10, color: "var(--txt-3)", margin: 0 }}>{l.duration_minutes} min</p>
                      )}
                    </div>
                    {/* Chevron for active lesson card toggle */}
                    {isActiveLesson && lessonCards.length > 0 && (
                      <ChevronDown style={{
                        width: 12, height: 12, color: "#818cf8", flexShrink: 0,
                        transform: cardsVisible ? "rotate(0deg)" : "rotate(-90deg)",
                        transition: "transform 0.2s",
                      }} />
                    )}
                  </motion.div>

                  {/* Cards list under active lesson */}
                  <AnimatePresence initial={false}>
                    {isActiveLesson && cardsVisible && lessonCards.length > 0 && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        style={{ overflow: "hidden", paddingLeft: 14, paddingTop: 2, paddingBottom: 4 }}
                      >
                        {lessonCards.map((c: any, ci: number) => {
                          const isActiveCard = ci === cardIndex;
                          const cardDone     = completedCards.has(String(c.id));

                          return (
                            <motion.div
                              key={c.id}
                              whileHover={{ x: 2 }}
                              onClick={e => { e.stopPropagation(); setCardIndex(ci); }}
                              style={{
                                display: "flex", alignItems: "center", gap: 7,
                                padding: "4px 8px", borderRadius: 7, cursor: "pointer",
                                background: isActiveCard
                                  ? "rgba(99,102,241,0.10)"
                                  : cardDone ? "rgba(52,211,153,0.05)" : "transparent",
                                borderLeft: `2px solid ${
                                  isActiveCard ? "#818cf8"
                                  : cardDone   ? "rgba(52,211,153,0.4)"
                                  : "rgba(99,102,241,0.15)"
                                }`,
                                marginBottom: 1, transition: "background 0.15s, border-color 0.3s",
                              }}
                              onMouseEnter={e => {
                                if (!isActiveCard)
                                  (e.currentTarget as HTMLElement).style.background =
                                    cardDone ? "rgba(52,211,153,0.08)" : "var(--gl-fill)";
                              }}
                              onMouseLeave={e => {
                                if (!isActiveCard)
                                  (e.currentTarget as HTMLElement).style.background =
                                    cardDone ? "rgba(52,211,153,0.05)" : "transparent";
                              }}
                            >
                              {/* Card number badge */}
                              <div style={{
                                width: 18, height: 18, borderRadius: 5, flexShrink: 0,
                                background: cardDone
                                  ? "rgba(52,211,153,0.2)"
                                  : isActiveCard ? "rgba(99,102,241,0.25)" : "var(--gl-fill-md)",
                                border: `1px solid ${
                                  cardDone   ? "rgba(52,211,153,0.4)"
                                  : isActiveCard ? "rgba(99,102,241,0.4)" : "var(--gl-stroke)"
                                }`,
                                display: "flex", alignItems: "center", justifyContent: "center",
                                fontSize: 9, fontWeight: 700,
                                color: cardDone ? "#34d399" : isActiveCard ? "#818cf8" : "var(--txt-3)",
                                transition: "all 0.3s",
                              }}>
                                {cardDone
                                  ? <CheckCircle style={{ width: 10, height: 10 }} />
                                  : ci + 1}
                              </div>
                              <p style={{
                                fontSize: 11, margin: 0, flex: 1,
                                color: cardDone   ? "#34d399"
                                      : isActiveCard ? "var(--txt)"
                                      : "var(--txt-3)",
                                fontWeight: isActiveCard ? 600 : cardDone ? 500 : 400,
                                whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                                transition: "color 0.3s",
                              }}>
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

// ─── ListeningSection ─────────────────────────────────────────────────────────

function ListeningSection({
  lessonId, courseId, cardIndex, setCardIndex, onCardsLoaded, onCardComplete,
  completedCards,
}: {
  lessonId: string; courseId: string;
  cardIndex: number; setCardIndex: (i: number) => void;
  onCardsLoaded: (cards: any[]) => void;
  onCardComplete: (cardId: string, score?: number) => void;
  completedCards: Set<string>;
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
      <p style={{ fontSize: 13, color: "var(--txt-3)" }}>No cards yet for this lesson.</p>
    </div>
  );

  const card    = lessonCards[Math.min(cardIndex, lessonCards.length - 1)];
  const isFirst = cardIndex === 0;
  const isLast  = cardIndex === lessonCards.length - 1;
  const progressPct = Math.round(((cardIndex + 1) / lessonCards.length) * 100);

  // How many cards done out of total for this lesson
  const doneCount = lessonCards.filter(c => completedCards.has(String(c.id))).length;
  const allDone   = doneCount === lessonCards.length;

  const handleNext = () => {
    // Mark current card done when moving off it
    onCardComplete(String(card.id));
    if (!isLast) setCardIndex(cardIndex + 1);
  };

  return (
    <div>
      {/* Progress bar */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
          <span style={{ fontSize: 11, color: "var(--txt-3)", fontWeight: 600 }}>
            Card {cardIndex + 1} of {lessonCards.length}
          </span>
          <span style={{ fontSize: 11, color: allDone ? "#34d399" : "var(--txt-3)" }}>
            {allDone ? "✓ All done" : `${doneCount}/${lessonCards.length} done`}
          </span>
        </div>
        <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
          {lessonCards.map((c, i) => {
            const isDone = completedCards.has(String(c.id));
            return (
              <button key={c.id} onClick={() => setCardIndex(i)} style={{
                height: 4, borderRadius: 99, border: "none", cursor: "pointer", padding: 0,
                width: i === cardIndex ? 24 : 8, flexShrink: 0,
                background: isDone ? "#34d399" : i === cardIndex ? "#6366f1" : "var(--gl-stroke)",
                transition: "all 0.3s",
              }} />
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

      {/* Nav buttons */}
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20, gap: 12 }}>
        <button
          onClick={() => setCardIndex(Math.max(0, cardIndex - 1))}
          disabled={isFirst} className="btn-glass"
          style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "10px 20px", borderRadius: 12, fontSize: 13, fontWeight: 600,
            opacity: isFirst ? 0.4 : 1, cursor: isFirst ? "not-allowed" : "pointer",
          }}
        >
          <ChevronLeft style={{ width: 15, height: 15 }} /> Previous Card
        </button>

        <button
          onClick={handleNext}
          disabled={isLast && allDone}
          className={isLast ? "btn-glass" : "btn-primary"}
          style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "10px 20px", borderRadius: 12, fontSize: 13, fontWeight: 700,
            opacity: isLast && allDone ? 0.5 : 1,
            cursor: isLast && allDone ? "default" : "pointer",
            background: isLast && !allDone ? "linear-gradient(135deg,#6366f1,#818cf8)" : undefined,
          }}
        >
          {isLast
            ? allDone
              ? <><CheckCircle style={{ width: 14, height: 14, color: "#34d399" }} /> Section Complete</>
              : <><span>Mark Done</span><CheckCircle style={{ width: 14, height: 14 }} /></>
            : <><span>Next Card</span><ChevronRight style={{ width: 15, height: 15 }} /></>}
        </button>
      </div>
    </div>
  );
}

// ─── SpeakingSection ──────────────────────────────────────────────────────────

function SpeakingSection() {
  return (
    <div className="glass" style={{
      borderRadius: 20, padding: "40px 28px", textAlign: "center",
      border: "1px dashed var(--gl-stroke)",
    }}>
      <div style={{
        width: 52, height: 52, borderRadius: "50%",
        background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.2)",
        display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px",
      }}>
        <Mic style={{ width: 22, height: 22, color: "#34d399" }} />
      </div>
      <p style={{ fontSize: 16, fontWeight: 700, color: "var(--txt-2)", marginBottom: 6 }}>Speaking Cards Coming Soon</p>
      <p style={{ fontSize: 13, color: "var(--txt-3)", maxWidth: 340, margin: "0 auto" }}>
        Complete the listening section first, then practise speaking the same language.
      </p>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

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
  const [sidebarOpen,   setSidebarOpen]   = useState(true);
  const [activeSection, setActiveSection] = useState<"listening" | "speaking">("listening");
  const [cardIndex,     setCardIndex]     = useState(0);
  const [lessonCards,   setLessonCards]   = useState<any[]>([]);
  const [cardsVisible,  setCardsVisible]  = useState(true);

  // ── Progress state ────────────────────────────────────────────────────────
  // progressMap: lesson-level completion from DB (populated on load)
  const [progressMap, setProgressMap] = useState<LessonProgressMap>({});
  // completedCards: card ids finished THIS session (immediate UI feedback)
  const [completedCards, setCompletedCards] = useState<Set<string>>(new Set());
  // savingRef: debounce — don't fire the API twice for the same card
  const savingRef = useRef<Set<string>>(new Set());

  // On lesson change: reset card index, cards list, completed cards for this lesson
  useEffect(() => {
    setCardIndex(0);
    setLessonCards([]);
    setCardsVisible(true);
    setCompletedCards(new Set());
  }, [lessonId]);

  // Load course + lessons + existing lesson_progress
  useEffect(() => {
    if (!courseId || !user?.id) return;
    setLoading(true);
    fetch(`/api/courses/${courseId}?student_id=${user.id}`)
      .then(r => r.json())
      .then(data => {
        if (!data.success) { router.replace("/dashboard/courses"); return; }
        setCourse(data.course);
        const flat = (data.course.modules ?? []).flatMap((m: any) =>
          (m.lessons ?? []).map((l: any) => ({ ...l, moduleName: m.title, moduleId: m.id }))
        );
        setAllLessons(flat);
        setLesson(flat.find((l: any) => String(l.id) === String(lessonId)) ?? null);
        setActiveSection("listening");

        // Seed progressMap from whatever the API already returns on the lesson objects
        // (your /api/courses/[id] route likely includes lesson.completed already)
        const map: LessonProgressMap = {};
        flat.forEach((l: any) => {
          if (l.completed) {
            map[String(l.id)] = {
              listening_done: true,
              speaking_done:  true,
              completed:      true,
            };
          }
        });
        setProgressMap(map);
      })
      .catch(() => router.replace("/dashboard/courses"))
      .finally(() => setLoading(false));
  }, [courseId, lessonId, user?.id, router]);

  // ── Save progress to DB ───────────────────────────────────────────────────
  const saveProgress = useCallback(async (opts: {
    listeningDone: boolean;
    speakingDone:  boolean;
    listeningScore?: number;
    speakingScore?:  number;
  }) => {
    if (!user?.id || !lessonId || !courseId) return;
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_id:      user.id,
          lesson_id:       lessonId,
          course_id:       courseId,
          listening_done:  opts.listeningDone,
          speaking_done:   opts.speakingDone,
          listening_score: opts.listeningScore ?? null,
          speaking_score:  opts.speakingScore  ?? null,
        }),
      });
      const data = await res.json();
      if (data.success) {
        // Update local progressMap so sidebar updates immediately
        setProgressMap(prev => ({
          ...prev,
          [String(lessonId)]: {
            listening_done: opts.listeningDone,
            speaking_done:  opts.speakingDone,
            completed:      opts.listeningDone && opts.speakingDone,
            listening_score: opts.listeningScore,
            speaking_score:  opts.speakingScore,
          },
        }));
        // Also update the lesson object in allLessons so module counts refresh
        if (opts.listeningDone && opts.speakingDone) {
          setAllLessons(prev =>
            prev.map(l => String(l.id) === String(lessonId) ? { ...l, completed: true } : l)
          );
        }
      }
    } catch (err) {
      console.error("[LessonViewer] saveProgress failed:", err);
    }
  }, [user?.id, lessonId, courseId]);

  // Called from ListeningSection when student clicks "Next Card" or "Mark Done"
  const handleCardComplete = useCallback((cardId: string, score?: number) => {
    if (savingRef.current.has(cardId)) return; // already saved
    savingRef.current.add(cardId);

    setCompletedCards(prev => {
      const next = new Set(prev);
      next.add(cardId);
      return next;
    });

    // After updating completedCards, check if all cards in this lesson are done
    // We use lessonCards from the outer closure — it's stable within a lesson
    setCompletedCards(prev => {
      const next = new Set(prev);
      next.add(cardId);

      // Check if all lesson cards are done (including this one)
      const allDone = lessonCards.length > 0 &&
        lessonCards.every(c => next.has(String(c.id)));

      if (allDone) {
        saveProgress({ listeningDone: true, speakingDone: false });
      } else {
        // Still write last_lesson_id so Continue works even mid-lesson
        saveProgress({ listeningDone: false, speakingDone: false });
      }

      return next;
    });
  }, [lessonCards, saveProgress]);

  // ── Navigation ────────────────────────────────────────────────────────────

  const currentIndex = allLessons.findIndex((l: any) => String(l.id) === String(lessonId));
  const prevLesson   = currentIndex > 0                     ? allLessons[currentIndex - 1] : null;
  const nextLesson   = currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null;

  const navigate = (l: any) => {
    setLessonCards([]);
    setCardIndex(0);
    setCardsVisible(true);
    router.push(`/dashboard/course/${courseId}/lesson/${l.id}`);
  };

  // ── Derived values ────────────────────────────────────────────────────────

  const moduleGroups = (course?.modules ?? []).map((m: any) => ({
    ...m,
    lessons: allLessons.filter((l: any) => String(l.moduleId) === String(m.id)),
  }));

  // Count a lesson as done if DB says so OR we just completed it this session
  const completedCount = allLessons.filter(
    (l: any) => l.completed || !!progressMap[String(l.id)]?.completed
  ).length;
  const progress = allLessons.length
    ? Math.round((completedCount / allLessons.length) * 100)
    : 0;

  // ── Render guards ─────────────────────────────────────────────────────────

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg-base)" }}>
      <div className="w-8 h-8 rounded-full border-2 animate-spin"
        style={{ borderColor: "var(--gl-stroke)", borderTopColor: "#6366f1" }} />
    </div>
  );

  if (!lesson) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4" style={{ background: "var(--bg-base)" }}>
      <p style={{ color: "var(--txt-3)", fontSize: 14 }}>Lesson not found</p>
      <button className="btn-glass px-6 py-2 text-sm" onClick={() => router.push("/dashboard/courses")}>
        Back to Courses
      </button>
    </div>
  );

  // ── UI ────────────────────────────────────────────────────────────────────

  const currentLessonDone = !!progressMap[String(lessonId)]?.completed ||
    allLessons.find(l => String(l.id) === String(lessonId))?.completed;

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden", background: "var(--bg-base)", position: "relative" }}>
      <div className="glass-scene" style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }}>
        <div className="glass-blob glass-blob-1" /><div className="glass-blob glass-blob-2" />
        <div className="glass-blob glass-blob-3" /><div className="glass-blob glass-blob-4" />
        <div className="glass-blob glass-blob-5" />
        <div className="glass-scene-noise" /><div className="glass-scene-grid" />
      </div>

      <div style={{ position: "relative", zIndex: 1, display: "flex", flex: 1, height: "100vh", overflow: "hidden" }}>

        {/* ── SIDEBAR ── */}
        <AnimatePresence initial={false}>
          {sidebarOpen && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 290, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: "easeInOut" }}
              style={{
                flexShrink: 0, height: "100vh", overflow: "hidden",
                background: "var(--gl-fill)",
                backdropFilter: "blur(60px) saturate(160%)",
                WebkitBackdropFilter: "blur(60px) saturate(160%)",
                borderRight: "1px solid var(--gl-stroke)",
                display: "flex", flexDirection: "column",
              }}
            >
              {/* Course header */}
              <div style={{ padding: "16px 14px 12px", flexShrink: 0, borderBottom: "1px solid var(--gl-stroke)" }}>
                <div style={{
                  height: 110, borderRadius: 12, overflow: "hidden",
                  background: "linear-gradient(135deg,#1e1b4b,#312e81)",
                  marginBottom: 10, position: "relative",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  {course?.thumbnail_url
                    ? <img src={course.thumbnail_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    : <span style={{ fontSize: 28 }}>🎧</span>}
                  {/* Overall course progress bar */}
                  <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 3, background: "rgba(0,0,0,0.3)" }}>
                    <div style={{
                      height: "100%", width: `${progress}%`,
                      background: progress === 100
                        ? "linear-gradient(90deg,#34d399,#6ee7b7)"
                        : "linear-gradient(90deg,#6366f1,#818cf8)",
                      transition: "width 0.4s",
                    }} />
                  </div>
                </div>
                <p style={{ fontSize: 12, fontWeight: 700, color: "var(--txt)", margin: "0 0 2px", lineHeight: 1.3 }}>{course?.title}</p>
                <p style={{ fontSize: 10, color: "var(--txt-3)", margin: 0 }}>
                  {completedCount} / {allLessons.length} lessons · {progress}%
                </p>
              </div>

              {/* Module list */}
              <div style={{ flex: 1, overflowY: "auto", padding: "8px 6px 20px" }}>
                {moduleGroups.map((mod: any, mi: number) => (
                  <ModuleGroup
                    key={mod.id}
                    mod={mod} mi={mi}
                    lessonId={lessonId}
                    cardIndex={cardIndex}
                    lessonCards={lessonCards}
                    cardsVisible={cardsVisible}
                    defaultOpen={mod.lessons.some((l: any) => String(l.id) === String(lessonId))}
                    navigate={navigate}
                    setCardIndex={setCardIndex}
                    onToggleCards={() => setCardsVisible(v => !v)}
                    progressMap={progressMap}
                    completedCards={completedCards}
                  />
                ))}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* ── MAIN ── */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minWidth: 0 }}>

          {/* Topbar */}
          <div style={{
            height: 52, display: "flex", alignItems: "center", gap: 10,
            padding: "0 20px", borderBottom: "1px solid var(--gl-stroke)",
            background: "var(--gl-fill)", backdropFilter: "blur(60px)", WebkitBackdropFilter: "blur(60px)",
            flexShrink: 0,
          }}>
            <button onClick={() => setSidebarOpen(o => !o)} className="btn-glass"
              style={{
                width: 32, height: 32, padding: 0, borderRadius: 8, flexShrink: 0,
                display: "flex", alignItems: "center", justifyContent: "center",
                color: sidebarOpen ? "#818cf8" : "var(--txt-3)",
                background: sidebarOpen ? "rgba(99,102,241,0.12)" : undefined,
              }}>
              <BookOpen style={{ width: 14, height: 14 }} />
            </button>
            <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, overflow: "hidden", flex: 1 }}>
              <span onClick={() => router.push("/dashboard/courses")}
                style={{ color: "var(--txt-3)", cursor: "pointer", whiteSpace: "nowrap" }}>
                {course?.title}
              </span>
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
              {/* Done badge in breadcrumb */}
              {currentLessonDone && (
                <span style={{
                  display: "flex", alignItems: "center", gap: 3,
                  padding: "2px 8px", borderRadius: 99,
                  background: "rgba(52,211,153,0.12)", border: "1px solid rgba(52,211,153,0.25)",
                  fontSize: 10, fontWeight: 600, color: "#34d399", flexShrink: 0,
                }}>
                  <CheckCircle style={{ width: 9, height: 9 }} /> Done
                </span>
              )}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
              {lesson.duration_minutes && (
                <span style={{ fontSize: 11, color: "var(--txt-3)", display: "flex", alignItems: "center", gap: 3 }}>
                  <Clock style={{ width: 11, height: 11 }} />{lesson.duration_minutes}m
                </span>
              )}
              <button onClick={() => router.push("/dashboard/courses")} className="btn-glass"
                style={{ width: 32, height: 32, padding: 0, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <X style={{ width: 14, height: 14, color: "var(--txt-3)" }} />
              </button>
            </div>
          </div>

          {/* Scrollable content */}
          <div style={{ flex: 1, overflowY: "auto" }}>

            {/* Lesson header */}
            <div style={{ padding: "24px 40px 20px", borderBottom: "1px solid var(--gl-stroke)", background: "var(--gl-fill)" }}>
              <div style={{ maxWidth: 860, margin: "0 auto" }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 20 }}>
                  <div>
                    <div style={{ display: "flex", gap: 6, marginBottom: 8, flexWrap: "wrap" }}>
                      <span style={{ padding: "3px 10px", borderRadius: 99, fontSize: 11, fontWeight: 700, background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.2)", color: "#818cf8" }}>🎧 Listening</span>
                      <span style={{ padding: "3px 10px", borderRadius: 99, fontSize: 11, background: "var(--gl-fill-md)", border: "1px solid var(--gl-stroke)", color: "var(--txt-3)" }}>{lesson.moduleName}</span>
                      {currentLessonDone && (
                        <span style={{ padding: "3px 10px", borderRadius: 99, fontSize: 11, fontWeight: 700, background: "rgba(52,211,153,0.12)", border: "1px solid rgba(52,211,153,0.25)", color: "#34d399" }}>
                          ✓ Completed
                        </span>
                      )}
                    </div>
                    <h1 style={{ fontSize: 22, fontWeight: 800, color: "var(--txt)", margin: "0 0 6px", letterSpacing: "-0.02em" }}>{lesson.title}</h1>
                    {lesson.description && <p style={{ fontSize: 13, color: "var(--txt-3)", lineHeight: 1.6, margin: 0, maxWidth: 560 }}>{lesson.description}</p>}
                  </div>
                  <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 5 }}>
                    <span style={{ fontSize: 10, color: "var(--txt-3)" }}>Lesson {currentIndex + 1} / {allLessons.length}</span>
                    <div style={{ display: "flex", gap: 3 }}>
                      {allLessons.slice(0, 14).map((l, i) => {
                        const lDone = l.completed || !!progressMap[String(l.id)]?.completed;
                        return (
                          <div key={i} style={{
                            width: i === currentIndex ? 16 : 5, height: 4, borderRadius: 99,
                            background: lDone ? "#34d399" : i === currentIndex ? "#6366f1" : "var(--gl-stroke)",
                            transition: "all 0.3s",
                          }} />
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Section tabs + content */}
            <div style={{ padding: "24px 40px 60px", maxWidth: 860, margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
              <div className="glass" style={{ display: "inline-flex", gap: 4, marginBottom: 24, borderRadius: 12, padding: 4 }}>
                {(["listening", "speaking"] as const).map(sec => (
                  <button key={sec} onClick={() => setActiveSection(sec)}
                    style={{
                      padding: "8px 20px", borderRadius: 9,
                      border: activeSection === sec ? "1px solid var(--gl-stroke)" : "1px solid transparent",
                      cursor: "pointer", fontSize: 13, fontWeight: 700,
                      display: "flex", alignItems: "center", gap: 6,
                      background: activeSection === sec
                        ? sec === "listening" ? "rgba(99,102,241,0.18)" : "rgba(52,211,153,0.14)"
                        : "transparent",
                      color: activeSection === sec
                        ? sec === "listening" ? "#818cf8" : "#34d399"
                        : "var(--txt-3)",
                      transition: "all 0.2s",
                    }}>
                    {sec === "listening" ? "🎧" : "🎤"}
                    {sec.charAt(0).toUpperCase() + sec.slice(1)}
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.div key={activeSection}
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
                  {activeSection === "listening"
                    ? <ListeningSection
                        lessonId={lessonId}
                        courseId={courseId}
                        cardIndex={cardIndex}
                        setCardIndex={setCardIndex}
                        onCardsLoaded={setLessonCards}
                        onCardComplete={handleCardComplete}
                        completedCards={completedCards}
                      />
                    : <SpeakingSection />}
                </motion.div>
              </AnimatePresence>

              {/* Prev / Next lesson nav */}
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 48, paddingTop: 24, borderTop: "1px solid var(--gl-stroke)", gap: 12 }}>
                <button onClick={() => prevLesson && navigate(prevLesson)} disabled={!prevLesson}
                  className="btn-glass"
                  style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 18px", borderRadius: 12, fontSize: 13, fontWeight: 600, opacity: prevLesson ? 1 : 0.4, cursor: prevLesson ? "pointer" : "not-allowed", maxWidth: "45%" }}>
                  <ChevronLeft style={{ width: 15, height: 15, flexShrink: 0 }} />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{prevLesson ? prevLesson.title : "No previous"}</span>
                </button>
                <button onClick={() => nextLesson && navigate(nextLesson)} disabled={!nextLesson}
                  className="btn-primary"
                  style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 22px", borderRadius: 12, fontSize: 13, fontWeight: 700, opacity: nextLesson ? 1 : 0.4, cursor: nextLesson ? "pointer" : "not-allowed", maxWidth: "45%" }}>
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{nextLesson ? nextLesson.title : "🎉 Course Complete!"}</span>
                  {nextLesson && <ChevronRight style={{ width: 15, height: 15, flexShrink: 0 }} />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}