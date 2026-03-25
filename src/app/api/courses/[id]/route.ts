// src/app/api/courses/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { RowDataPacket } from "mysql2";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const courseId = params.id;

  try {
    // 1. Course metadata
    const [course] = await query<RowDataPacket[]>(
      `SELECT * FROM courses WHERE id = ? AND is_published = 1 LIMIT 1`,
      [courseId]
    );
    if (!course) return NextResponse.json({ success: false, message: "Course not found" }, { status: 404 });

    // 2. Modules
    const modules = await query<RowDataPacket[]>(
      `SELECT * FROM modules WHERE course_id = ? ORDER BY order_index`,
      [courseId]
    );

    // 3. For each module, fetch lessons + vocab + questions
    for (const mod of modules) {
      const lessons = await query<RowDataPacket[]>(
        `SELECT * FROM lessons WHERE module_id = ? ORDER BY order_index`,
        [mod.id]
      );

      for (const lesson of lessons) {
        // Vocabulary
        lesson.vocabulary = await query<RowDataPacket[]>(
          `SELECT term, definition, example FROM vocabulary WHERE lesson_id = ? ORDER BY id`,
          [lesson.id]
        );

        // Quiz questions (Exercise lessons only)
        if (lesson.type === "Exercise") {
          const questions = await query<RowDataPacket[]>(
            `SELECT id, question_text, correct_option, explanation, order_index
             FROM quiz_questions WHERE lesson_id = ? ORDER BY order_index`,
            [lesson.id]
          );
          for (const q of questions) {
            q.options = await query<RowDataPacket[]>(
              `SELECT option_key AS id, option_text AS text FROM quiz_options WHERE question_id = ? ORDER BY option_key`,
              [q.id]
            );
          }
          lesson.questions = questions;
        }

        // Parse speaking_hints JSON if present
        if (lesson.speaking_hints && typeof lesson.speaking_hints === "string") {
          try { lesson.speaking_hints = JSON.parse(lesson.speaking_hints); } catch {}
        }
      }

      mod.lessons = lessons;
    }

    return NextResponse.json({ success: true, course: { ...course, modules } });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}