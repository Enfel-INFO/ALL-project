// src/app/api/courses/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const teacherId = searchParams.get('teacher_id');
  const status    = searchParams.get('status');
  const studentId = searchParams.get('student_id');

  let sql = 'SELECT * FROM courses WHERE 1=1';
  const params: unknown[] = [];

  if (teacherId) { sql += ' AND teacher_id = ?'; params.push(teacherId); }
  if (status && status !== 'all') { sql += ' AND status = ?'; params.push(status); }
  else if (!teacherId) { sql += " AND status = 'published'"; }
  sql += ' ORDER BY created_at DESC';

  try {
    const rows = await query<RowDataPacket[]>(sql, params);
    const courses = rows.map((r: any) => ({ ...r, tags: r.tags ? JSON.parse(r.tags) : [] }));

    if (studentId && courses.length > 0) {
      const ids = courses.map((c: any) => c.id);
      const placeholders = ids.map(() => '?').join(',');
      const progRows = await query<RowDataPacket[]>(
        `SELECT * FROM course_progress WHERE student_id = ? AND course_id IN (${placeholders})`,
        [studentId, ...ids]
      );
      const progMap = Object.fromEntries(progRows.map((p: any) => [p.course_id, p]));
      const enrollRows = await query<RowDataPacket[]>(
        `SELECT course_id FROM enrollments WHERE student_id = ? AND course_id IN (${placeholders})`,
        [studentId, ...ids]
      );
      const enrollSet = new Set(enrollRows.map((e: any) => e.course_id));
      return NextResponse.json({
        success: true,
        courses: courses.map((c: any) => ({
          ...c,
          progress:       progMap[c.id]?.percent ?? 0,
          is_enrolled:    enrollSet.has(c.id),
          last_lesson_id: progMap[c.id]?.last_lesson_id ?? null,
        })),
      });
    }

    return NextResponse.json({ success: true, courses });
  } catch (err) {
    console.error('[GET /api/courses]', err);
    return NextResponse.json({ success: false, message: 'DB error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { teacher_id, title, description, level, thumbnail_url, duration_hours, tags, status } = body;
    if (!teacher_id || !title)
      return NextResponse.json({ success: false, message: 'teacher_id and title required' }, { status: 400 });

    const result = await query<ResultSetHeader>(
      `INSERT INTO courses (teacher_id, title, description, level, thumbnail_url, duration_hours, tags, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        teacher_id, title, description ?? null, level ?? 'Beginner',
        thumbnail_url ?? null, duration_hours ?? null,
        tags ? JSON.stringify(tags) : null, status ?? 'draft',
      ]
    );
    return NextResponse.json({ success: true, id: result.insertId });
  } catch (err) {
    console.error('[POST /api/courses]', err);
    return NextResponse.json({ success: false, message: 'DB error' }, { status: 500 });
  }
}