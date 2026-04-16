// src/app/api/courses/[id]/enroll/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const { student_id } = await req.json();
    if (!student_id)
      return NextResponse.json({ success: false, message: 'student_id required' }, { status: 400 });

    const existing: any[] = await query(
      'SELECT id FROM enrollments WHERE student_id = ? AND course_id = ?', [student_id, id]
    );
    if (existing.length) return NextResponse.json({ success: true, already: true });

    await query(
      'INSERT INTO enrollments (student_id, course_id) VALUES (?, ?)', [student_id, id]
    );
    await query('UPDATE courses SET enrollment_count = enrollment_count + 1 WHERE id = ?', [id]);

    const lessonCount: any[] = await query(
      'SELECT COUNT(*) as cnt FROM lessons WHERE course_id = ?', [id]
    );

    try {
      await query(
        `INSERT INTO course_progress (student_id, course_id, lessons_total)
         VALUES (?, ?, ?)`,
        [student_id, id, (lessonCount[0] as any).cnt]
      );
    } catch {
      await query(
        `UPDATE course_progress SET lessons_total = ? WHERE student_id = ? AND course_id = ?`,
        [(lessonCount[0] as any).cnt, student_id, id]
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[POST enroll]', err);
    return NextResponse.json({ success: false, message: 'DB error' }, { status: 500 });
  }
}