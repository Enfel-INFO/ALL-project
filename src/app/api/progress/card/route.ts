// src/app/api/progress/card/route.ts
// POST — marks a single card done
// GET  — returns completed card IDs for a lesson

import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get('student_id');
    const lessonId  = searchParams.get('lesson_id');
    const courseId  = searchParams.get('course_id');

    if (!studentId || !lessonId || !courseId) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
    }

    const rows: any[] = await query(
      `SELECT completed_card_ids, last_card_index
       FROM lesson_progress
       WHERE student_id = ? AND lesson_id = ? AND course_id = ?
       LIMIT 1`,
      [String(studentId), String(lessonId), String(courseId)]
    );

    const row = rows[0];
    let completedCardIds: string[] = [];
    let lastCardIndex: number | null = null;

    if (row) {
      try {
        completedCardIds = row.completed_card_ids
          ? JSON.parse(row.completed_card_ids)
          : [];
      } catch {
        completedCardIds = [];
      }
      lastCardIndex = row.last_card_index ?? null;
    }

    return NextResponse.json({
      success: true,
      completed_card_ids: completedCardIds,
      last_card_index: lastCardIndex,
    });

  } catch (err: any) {
    console.error('[GET /api/progress/card]', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { student_id, lesson_id, course_id, card_type, card_id, card_index, score } = body;

    if (!student_id || !lesson_id || !course_id || !card_type) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
    }

    const isListening = card_type === 'listening';
    const isSpeaking  = card_type === 'speaking';

    const existingCP: any[] = await query(
      'SELECT id FROM course_progress WHERE student_id = ? AND course_id = ?',
      [String(student_id), String(course_id)]
    );
    if (existingCP.length === 0) {
      await query(
        `INSERT INTO course_progress (student_id, course_id, lessons_completed, lessons_total, percent, updated_at)
         VALUES (?, ?, 0, 0, 0, datetime('now'))`,
        [String(student_id), String(course_id)]
      );
    }

    const existingRows: any[] = await query(
      `SELECT completed_card_ids, last_card_index FROM lesson_progress
       WHERE student_id = ? AND lesson_id = ? AND course_id = ?
       LIMIT 1`,
      [String(student_id), String(lesson_id), String(course_id)]
    );

    const existing = existingRows[0];
    let completedCardIds: string[] = [];
    try {
      completedCardIds = existing?.completed_card_ids
        ? JSON.parse(existing.completed_card_ids)
        : [];
    } catch { completedCardIds = []; }

    if (card_id && !completedCardIds.includes(String(card_id))) {
      completedCardIds.push(String(card_id));
    }

    const newLastCardIndex = card_index != null ? Number(card_index) : (existing?.last_card_index ?? 0);

    if (existingRows.length > 0) {
      if (isListening) {
        await query(
          `UPDATE lesson_progress SET
            listening_done  = 1,
            listening_score = COALESCE(?, listening_score),
            completed_card_ids = ?,
            last_card_index    = ?,
            updated_at = datetime('now')
          WHERE student_id = ? AND lesson_id = ?`,
          [score ?? null, JSON.stringify(completedCardIds), newLastCardIndex,
           String(student_id), String(lesson_id)]
        );
      } else if (isSpeaking) {
        await query(
          `UPDATE lesson_progress SET
            speaking_done  = 1,
            speaking_score = COALESCE(?, speaking_score),
            completed_card_ids = ?,
            last_card_index    = ?,
            updated_at = datetime('now')
          WHERE student_id = ? AND lesson_id = ?`,
          [score ?? null, JSON.stringify(completedCardIds), newLastCardIndex,
           String(student_id), String(lesson_id)]
        );
      }
    } else {
      await query(
        `INSERT INTO lesson_progress
          (student_id, lesson_id, course_id,
           listening_done, speaking_done, completed,
           listening_score, speaking_score,
           completed_card_ids, last_card_index, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
        [
          String(student_id), String(lesson_id), String(course_id),
          isListening ? 1 : 0, isSpeaking ? 1 : 0, 0,
          isListening ? score ?? null : null,
          isSpeaking ? score ?? null : null,
          JSON.stringify(completedCardIds),
          newLastCardIndex,
        ]
      );
    }

    const lpRows: any[] = await query(
      `SELECT listening_done, speaking_done, completed
       FROM lesson_progress WHERE student_id = ? AND lesson_id = ?`,
      [String(student_id), String(lesson_id)]
    );
    const lp = lpRows[0];
    const lessonFullyDone = !!(lp?.listening_done && lp?.speaking_done);

    if (lessonFullyDone && !lp?.completed) {
      await query(
        `UPDATE lesson_progress SET completed = 1, completed_at = COALESCE(completed_at, datetime('now'))
         WHERE student_id = ? AND lesson_id = ?`,
        [String(student_id), String(lesson_id)]
      );
    }

    const countRows: any[] = await query(
      `SELECT
         (SELECT COUNT(*) FROM lessons WHERE course_id = ?)                                                     AS total_lessons,
         (SELECT COUNT(*) FROM lesson_progress WHERE student_id = ? AND course_id = ? AND completed = 1)       AS completed_lessons,
         (SELECT COUNT(*) FROM lesson_progress WHERE student_id = ? AND course_id = ? AND listening_done = 1)  AS listening_lessons,
         (SELECT COUNT(*) FROM lesson_progress WHERE student_id = ? AND course_id = ? AND speaking_done = 1)   AS speaking_lessons`,
      [
        String(course_id),
        String(student_id), String(course_id),
        String(student_id), String(course_id),
        String(student_id), String(course_id),
      ]
    );

    const row            = countRows[0] ?? {};
    const totalLessons   = Number(row.total_lessons)    || 0;
    const completedLessons = Number(row.completed_lessons) || 0;

    const cardCountRows: any[] = await query(
      `SELECT
         (SELECT COUNT(*) FROM listening_cards lc JOIN lessons l ON l.id = lc.lesson_id WHERE l.course_id = ?) AS total_listening_cards,
         (SELECT COUNT(*) FROM speaking_cards sc JOIN lessons l ON l.id = sc.lesson_id WHERE l.course_id = ?) AS total_speaking_cards`,
      [String(course_id), String(course_id)]
    );
    const totalListeningCards = Number(cardCountRows[0]?.total_listening_cards) || 0;
    const totalSpeakingCards  = Number(cardCountRows[0]?.total_speaking_cards) || 0;
    const totalCards = totalListeningCards + totalSpeakingCards;

    const completedCardRows: any[] = await query(
      `SELECT completed_card_ids FROM lesson_progress WHERE student_id = ? AND course_id = ?`,
      [String(student_id), String(course_id)]
    );
    let totalCompletedCards = 0;
    completedCardRows.forEach(r => {
      if (r.completed_card_ids) {
        try {
          const ids: string[] = JSON.parse(r.completed_card_ids);
          totalCompletedCards += ids.length;
        } catch { /* ignore */ }
      }
    });

    let percent = 0;
    if (totalCards > 0) {
      percent = Math.min(100, Math.round((totalCompletedCards / totalCards) * 100));
    }

    const cpExists: any[] = await query(
      'SELECT id FROM course_progress WHERE student_id = ? AND course_id = ?',
      [String(student_id), String(course_id)]
    );

    if (cpExists.length > 0) {
      await query(
        `UPDATE course_progress SET
          lessons_completed = ?,
          lessons_total     = ?,
          percent           = ?,
          last_lesson_id    = ?,
          updated_at        = datetime('now')
        WHERE student_id = ? AND course_id = ?`,
        [completedLessons, totalLessons, percent, String(lesson_id),
         String(student_id), String(course_id)]
      );
    } else {
      await query(
        `INSERT INTO course_progress
          (student_id, course_id, lessons_completed, lessons_total, percent, last_lesson_id, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, datetime('now'))`,
        [String(student_id), String(course_id), completedLessons, totalLessons, percent, String(lesson_id)]
      );
    }

    return NextResponse.json({
      success: true,
      percent,
      lessons_completed: completedLessons,
      lesson_complete: lessonFullyDone,
      speaking_done: lp?.speaking_done ?? false,
      completed_card_ids: completedCardIds,
    });

  } catch (err: any) {
    console.error('[POST /api/progress/card]', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}