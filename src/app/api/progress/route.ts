// src/app/api/progress/route.ts
// POST — upserts lesson progress and recalculates course %
// GET  — returns full progress summary for a student+course

import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const {
      student_id, lesson_id, course_id,
      listening_done, speaking_done,
      listening_score, speaking_score,
    } = await req.json();

    if (!student_id || !lesson_id || !course_id) {
      return NextResponse.json({ success: false, message: 'Missing required fields' }, { status: 400 });
    }

    const completed = !!listening_done && !!speaking_done;

    const existing: any[] = await query(
      'SELECT id FROM lesson_progress WHERE student_id = ? AND lesson_id = ?',
      [String(student_id), String(lesson_id)]
    );

    if (existing.length > 0) {
      await query(
        `UPDATE lesson_progress SET
          listening_done  = CASE WHEN ? = 1 THEN 1 ELSE listening_done END,
          speaking_done   = CASE WHEN ? = 1 THEN 1 ELSE speaking_done END,
          completed       = CASE WHEN ? = 1 THEN 1 ELSE completed END,
          listening_score = COALESCE(?, listening_score),
          speaking_score  = COALESCE(?, speaking_score),
          completed_at    = CASE WHEN ? = 1 AND completed_at IS NULL THEN datetime('now') ELSE completed_at END,
          updated_at      = datetime('now')
        WHERE student_id = ? AND lesson_id = ?`,
        [
          listening_done ? 1 : 0, speaking_done ? 1 : 0, completed ? 1 : 0,
          listening_score ?? null, speaking_score ?? null,
          completed ? 1 : 0,
          String(student_id), String(lesson_id),
        ]
      );
    } else {
      await query(
        `INSERT INTO lesson_progress
          (student_id, lesson_id, course_id,
           listening_done, speaking_done, completed,
           listening_score, speaking_score, completed_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
        [
          String(student_id), String(lesson_id), String(course_id),
          listening_done ? 1 : 0, speaking_done ? 1 : 0, completed ? 1 : 0,
          listening_score ?? null, speaking_score ?? null,
          completed ? new Date().toISOString() : null,
        ]
      );
    }

    const [totalRows, doneRows, listeningRows, speakingRows] = await Promise.all([
      query('SELECT COUNT(*) AS cnt FROM lessons WHERE course_id = ?', [String(course_id)]),
      query(`SELECT COUNT(*) AS cnt FROM lesson_progress WHERE student_id = ? AND course_id = ? AND completed = 1`, [String(student_id), String(course_id)]),
      query(`SELECT COUNT(*) AS cnt FROM lesson_progress WHERE student_id = ? AND course_id = ? AND listening_done = 1`, [String(student_id), String(course_id)]),
      query(`SELECT COUNT(*) AS cnt FROM lesson_progress WHERE student_id = ? AND course_id = ? AND speaking_done = 1`, [String(student_id), String(course_id)]),
    ]) as any[][];

    const total     = Number(totalRows[0]?.cnt)     || 0;
    const done      = Number(doneRows[0]?.cnt)      || 0;
    const listening = Number(listeningRows[0]?.cnt)  || 0;
    const speaking  = Number(speakingRows[0]?.cnt)   || 0;

    const [totalCardsRows, completedCardsRows] = await Promise.all([
      query(
        `SELECT
           (SELECT COUNT(*) FROM listening_cards lc JOIN lessons l ON l.id = lc.lesson_id WHERE l.course_id = ?) +
           (SELECT COUNT(*) FROM speaking_cards sc JOIN lessons l ON l.id = sc.lesson_id WHERE l.course_id = ?)
         AS cnt`,
        [String(course_id), String(course_id)]
      ),
      query(
        `SELECT completed_card_ids FROM lesson_progress WHERE student_id = ? AND course_id = ?`,
        [String(student_id), String(course_id)]
      ),
    ]) as any[][];

    const totalCards = Number(totalCardsRows[0]?.cnt) || 0;
    let totalCompletedCards = 0;
    if (Array.isArray(completedCardsRows)) {
      completedCardsRows.forEach((r: any) => {
        if (r.completed_card_ids) {
          try {
            const ids: string[] = JSON.parse(r.completed_card_ids);
            totalCompletedCards += ids.length;
          } catch { /* ignore */ }
        }
      });
    }

    let percent = 0;
    if (totalCards > 0) {
      percent = Math.min(100, Math.round((totalCompletedCards / totalCards) * 100));
    }

    const existingCP: any[] = await query(
      'SELECT id FROM course_progress WHERE student_id = ? AND course_id = ?',
      [String(student_id), String(course_id)]
    );

    if (existingCP.length > 0) {
      await query(
        `UPDATE course_progress SET
          lessons_completed = ?,
          lessons_total     = ?,
          percent           = ?,
          last_lesson_id    = ?,
          updated_at        = datetime('now')
        WHERE student_id = ? AND course_id = ?`,
        [done, total, percent, String(lesson_id), String(student_id), String(course_id)]
      );
    } else {
      await query(
        `INSERT INTO course_progress
          (student_id, course_id, lessons_completed, lessons_total, percent, last_lesson_id, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, datetime('now'))`,
        [String(student_id), String(course_id), done, total, percent, String(lesson_id)]
      );
    }

    return NextResponse.json({
      success: true,
      percent,
      lessons_completed: done,
      lessons_total: total,
      listening_completed: listening,
      speaking_completed: speaking,
    });

  } catch (err: any) {
    console.error('[POST /api/progress]', err);
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get('student_id');
    const courseId  = searchParams.get('course_id');

    if (!studentId || !courseId) {
      return NextResponse.json({ success: false, message: 'student_id and course_id required' }, { status: 400 });
    }

    const cpRows: any[] = await query(
      `SELECT * FROM course_progress WHERE student_id = ? AND course_id = ?`,
      [studentId, courseId]
    );
    const cp = cpRows[0] ?? null;

    const lpRows: any[] = await query(
      `SELECT lp.*, l.title as lesson_title, l.position
       FROM lesson_progress lp
       LEFT JOIN lessons l ON l.id = lp.lesson_id
       WHERE lp.student_id = ? AND lp.course_id = ?
       ORDER BY l.position ASC`,
      [studentId, courseId]
    );

    const completed  = lpRows.filter(r => r.completed).length;
    const listening  = lpRows.filter(r => r.listening_done).length;
    const speaking   = lpRows.filter(r => r.speaking_done).length;
    const scores     = lpRows.filter(r => r.listening_score != null).map(r => Number(r.listening_score));
    const avgScore   = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;

    return NextResponse.json({
      success: true,
      courseProgress: cp,
      lessonProgress: lpRows,
      stats: {
        completed, listening, speaking, avgScore,
        percent: cp?.percent ?? 0,
        last_lesson_id: cp?.last_lesson_id ?? null,
      },
    });

  } catch (err: any) {
    console.error('[GET /api/progress]', err);
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}