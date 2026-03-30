// src/app/api/progress/card/route.ts
// Called when a student completes a single card (listening or speaking).
// Upserts lesson_progress, then checks if the lesson is fully done to update course_progress.

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db"; // your mysql2 pool / connection helper

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      student_id,
      lesson_id,
      course_id,
      card_type,          // "listening" | "speaking"
      score,              // optional number 0-100
    } = body;

    if (!student_id || !lesson_id || !course_id || !card_type) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    const isListening = card_type === "listening";
    const isSpeaking  = card_type === "speaking";

    // ── 1. Upsert lesson_progress for this student+lesson ────────────────────
    // lesson_progress uses varchar(36) UUIDs for student_id and lesson_id
    await db.execute(
      `INSERT INTO lesson_progress
         (id, student_id, lesson_id, course_id,
          listening_done, speaking_done,
          listening_score, speaking_score,
          updated_at)
       VALUES (UUID(), ?, ?, ?,
               ?, ?,
               ?, ?,
               NOW())
       ON DUPLICATE KEY UPDATE
         listening_done  = IF(? = 1, 1, listening_done),
         speaking_done   = IF(? = 1, 1, speaking_done),
         listening_score = COALESCE(IF(? IS NOT NULL AND ? = 1, ?, NULL), listening_score),
         speaking_score  = COALESCE(IF(? IS NOT NULL AND ? = 1, ?, NULL), speaking_score),
         updated_at      = NOW()`,
      [
        String(student_id), String(lesson_id), String(course_id),
        isListening ? 1 : 0,
        isSpeaking  ? 1 : 0,
        isListening ? (score ?? null) : null,
        isSpeaking  ? (score ?? null) : null,
        // ON DUPLICATE KEY values
        isListening ? 1 : 0,
        isSpeaking  ? 1 : 0,
        score ?? null, isListening ? 1 : 0, score ?? null,
        score ?? null, isSpeaking  ? 1 : 0, score ?? null,
      ]
    );

    // ── 2. Check if lesson is now fully complete (both listening + speaking done) ──
    const [rows] = await db.execute<any[]>(
      `SELECT listening_done, speaking_done FROM lesson_progress
       WHERE student_id = ? AND lesson_id = ?`,
      [String(student_id), String(lesson_id)]
    );

    const lp = rows[0];
    const lessonFullyDone = lp?.listening_done && lp?.speaking_done;

    if (lessonFullyDone) {
      // Mark lesson as completed
      await db.execute(
        `UPDATE lesson_progress
         SET completed = 1, completed_at = COALESCE(completed_at, NOW())
         WHERE student_id = ? AND lesson_id = ?`,
        [String(student_id), String(lesson_id)]
      );

      // ── 3. Recalculate course_progress percent and update last_lesson_id ──
      // Count completed lessons for this course
      const [countRows] = await db.execute<any[]>(
        `SELECT
           COUNT(*) AS completed_count,
           (SELECT COUNT(*) FROM lessons WHERE course_id = ?) AS total_count
         FROM lesson_progress
         WHERE student_id = ? AND course_id = ? AND completed = 1`,
        [String(course_id), String(student_id), String(course_id)]
      );

      const completed = countRows[0]?.completed_count ?? 0;
      const total     = countRows[0]?.total_count ?? 1;
      const percent   = Math.round((completed / Math.max(total, 1)) * 100);

      await db.execute(
        `INSERT INTO course_progress
           (student_id, course_id, lessons_completed, lessons_total, percent, last_lesson_id, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, NOW())
         ON DUPLICATE KEY UPDATE
           lessons_completed = ?,
           lessons_total     = ?,
           percent           = ?,
           last_lesson_id    = ?,
           updated_at        = NOW()`,
        [
          String(student_id), String(course_id),
          completed, total, percent, String(lesson_id),
          completed, total, percent, String(lesson_id),
        ]
      );
    } else {
      // Lesson not fully done yet — still update last_lesson_id so "Continue" works
      await db.execute(
        `INSERT INTO course_progress
           (student_id, course_id, lessons_completed, lessons_total, percent, last_lesson_id, updated_at)
         VALUES (?, ?, 0, 0, 0, ?, NOW())
         ON DUPLICATE KEY UPDATE
           last_lesson_id = ?,
           updated_at     = NOW()`,
        [
          String(student_id), String(course_id), String(lesson_id),
          String(lesson_id),
        ]
      );
    }

    return NextResponse.json({ success: true, lesson_complete: lessonFullyDone });
  } catch (err: any) {
    console.error("[progress/card] error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}