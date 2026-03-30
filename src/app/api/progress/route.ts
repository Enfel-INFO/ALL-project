// src/app/api/progress/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { RowDataPacket } from 'mysql2';

export async function POST(req: NextRequest) {
  const {
    student_id, lesson_id, course_id,
    listening_done, speaking_done,
    listening_score, speaking_score,
  } = await req.json();

  const completed = !!listening_done && !!speaking_done;

  await query(
    `INSERT INTO lesson_progress
       (student_id, lesson_id, course_id, listening_done, speaking_done,
        completed, listening_score, speaking_score, completed_at)
     VALUES (?,?,?,?,?,?,?,?,?)
     ON DUPLICATE KEY UPDATE
       listening_done  = VALUES(listening_done),
       speaking_done   = VALUES(speaking_done),
       completed       = VALUES(completed),
       listening_score = COALESCE(VALUES(listening_score), listening_score),
       speaking_score  = COALESCE(VALUES(speaking_score),  speaking_score),
       completed_at    = IF(VALUES(completed) AND completed_at IS NULL, NOW(), completed_at),
       updated_at      = NOW()`,
    [student_id, lesson_id, course_id,
     !!listening_done, !!speaking_done, completed,
     listening_score ?? null, speaking_score ?? null,
     completed ? new Date() : null]
  );

  const totalRows  = await query<RowDataPacket[]>('SELECT COUNT(*) as cnt FROM lessons WHERE course_id = ?', [course_id]);
  const doneRows   = await query<RowDataPacket[]>(
    'SELECT COUNT(*) as cnt FROM lesson_progress WHERE student_id = ? AND course_id = ? AND completed = 1',
    [student_id, course_id]
  );
  const total   = (totalRows[0] as any).cnt;
  const done    = (doneRows[0] as any).cnt;
  const percent = total ? Math.round((done / total) * 100) : 0;

  await query(
    `INSERT INTO course_progress (student_id, course_id, lessons_completed, lessons_total, percent, last_lesson_id)
     VALUES (?,?,?,?,?,?)
     ON DUPLICATE KEY UPDATE
       lessons_completed = VALUES(lessons_completed),
       lessons_total     = VALUES(lessons_total),
       percent           = VALUES(percent),
       last_lesson_id    = VALUES(last_lesson_id),
       updated_at        = NOW()`,
    [student_id, course_id, done, total, percent, lesson_id]
  );

  return NextResponse.json({ success: true, percent });
}