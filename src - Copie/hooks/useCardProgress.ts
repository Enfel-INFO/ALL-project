// src/hooks/useCardProgress.ts
// Drop this hook into LessonViewer (or any card component) and call
// markCardDone() when the student submits/completes a card.

"use client";

import { useCallback, useRef } from "react";
import { useUser } from "@/context/UserContext";

interface MarkCardOptions {
  lessonId: string | number;
  courseId: string | number;
  cardType: "listening" | "speaking";
  score?: number;
}

export function useCardProgress() {
  const { user } = useUser();
  // Debounce guard — don't double-fire for the same card
  const inFlight = useRef<Set<string>>(new Set());

  const markCardDone = useCallback(
    async ({ lessonId, courseId, cardType, score }: MarkCardOptions) => {
      if (!user?.id) return;

      const key = `${lessonId}-${cardType}`;
      if (inFlight.current.has(key)) return;
      inFlight.current.add(key);

      try {
        const res = await fetch("/api/progress/card", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            student_id: user.id,
            lesson_id:  String(lessonId),
            course_id:  String(courseId),
            card_type:  cardType,
            score,
          }),
        });

        const data = await res.json();
        if (!data.success) {
          console.warn("[useCardProgress] server error:", data.error);
        }
        return data; // { success, lesson_complete }
      } catch (err) {
        console.error("[useCardProgress] fetch failed:", err);
      } finally {
        inFlight.current.delete(key);
      }
    },
    [user?.id]
  );

  return { markCardDone };
}