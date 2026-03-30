// src/app/api/courses/[id]/enroll/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { ResultSetHeader, RowDataPacket } from 'mysql2';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const { student_id } = await req.json();
    if (!student_id)
      return NextResponse.json({ success: false, message: 'student_id required' }, { status: 400 });

    const existing = await query<RowDataPacket[]>(
      'SELECT id FROM enrollments WHERE student_id = ? AND course_id = ?', [student_id, id]
    );
    if (existing.length) return NextResponse.json({ success: true, already: true });

    await query<ResultSetHeader>(
      'INSERT INTO enrollments (student_id, course_id) VALUES (?, ?)', [student_id, id]
    );
    await query('UPDATE courses SET enrollment_count = enrollment_count + 1 WHERE id = ?', [id]);

    const lessonCount = await query<RowDataPacket[]>(
      'SELECT COUNT(*) as cnt FROM lessons WHERE course_id = ?', [id]
    );
    await query(
      `INSERT INTO course_progress (student_id, course_id, lessons_total)
       VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE lessons_total = VALUES(lessons_total)`,
      [student_id, id, (lessonCount[0] as any).cnt]
    );
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[POST enroll]', err);
    return NextResponse.json({ success: false, message: 'DB error' }, { status: 500 });
  }
}