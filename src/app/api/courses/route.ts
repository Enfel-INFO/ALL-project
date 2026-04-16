// src/app/api/courses/route.ts
// GET  /api/courses?status=published&student_id=...
// POST /api/courses

import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const teacherId = searchParams.get('teacher_id');
  const status    = searchParams.get('status');
  const studentId = searchParams.get('student_id');

  let sql = `
    SELECT
      c.*,
      COALESCE(c.color_hex, '#312e81') AS color_hex
    FROM courses c WHERE 1=1`;
  const params: unknown[] = [];

  if (teacherId) { sql += ' AND c.teacher_id = ?';  params.push(teacherId); }
  if (status && status !== 'all') { sql += ' AND c.status = ?'; params.push(status); }

  sql += ' ORDER BY c.created_at DESC';

  try {
    const rows: any[] = await query(sql, params);

    if (studentId && rows.length > 0) {
      const courseIds = rows.map((r: any) => r.id);

      const enrollRows: any[] = await query(
        `SELECT course_id FROM enrollments WHERE student_id = ? AND course_id IN (${courseIds.map(() => '?').join(',')})`,
        [studentId, ...courseIds]
      );
      const enrolledSet = new Set(enrollRows.map((r: any) => String(r.course_id)));

      const progressRows: any[] = await query(
        `SELECT course_id, percent, last_lesson_id
         FROM course_progress
         WHERE student_id = ? AND course_id IN (${courseIds.map(() => '?').join(',')})`,
        [studentId, ...courseIds]
      );
      const progressMap: Record<string, { percent: number; last_lesson_id: string | null }> = {};
      progressRows.forEach((r: any) => {
        progressMap[String(r.course_id)] = {
          percent:        r.percent        ?? 0,
          last_lesson_id: r.last_lesson_id ?? null,
        };
      });

      const firstLessonRows: any[] = await query(
        `SELECT m.course_id, l.id AS lesson_id
         FROM modules m
         JOIN lessons l ON l.module_id = m.id
         WHERE m.course_id IN (${courseIds.map(() => '?').join(',')})
         ORDER BY COALESCE(m.position, m.id) ASC, COALESCE(l.position, l.id) ASC`,
        [...courseIds]
      );
      const firstLessonMap: Record<string, string> = {};
      firstLessonRows.forEach((r: any) => {
        const cid = String(r.course_id);
        if (!firstLessonMap[cid]) firstLessonMap[cid] = String(r.lesson_id);
      });

      const courses = rows.map((r: any) => {
        const cid  = String(r.id);
        const prog = progressMap[cid];
        const tags = typeof r.tags === 'string' ? JSON.parse(r.tags || '[]') : (r.tags ?? []);
        return {
          ...r,
          tags,
          is_enrolled:     enrolledSet.has(cid),
          progress:        prog?.percent         ?? 0,
          last_lesson_id:  prog?.last_lesson_id  ?? null,
          first_lesson_id: firstLessonMap[cid]   ?? null,
        };
      });

      return NextResponse.json({ success: true, courses });
    }

    const courses = rows.map((r: any) => ({
      ...r,
      tags: typeof r.tags === 'string' ? JSON.parse(r.tags || '[]') : (r.tags ?? []),
    }));
    return NextResponse.json({ success: true, courses });

  } catch (err) {
    console.error('[GET /api/courses]', err);
    return NextResponse.json({ success: false, message: 'DB error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      teacher_id, title, description, level,
      thumbnail_url, color_hex, duration_hours,
      tags, status,
    } = body;

    if (!teacher_id || !title)
      return NextResponse.json({ success: false, message: 'teacher_id and title required' }, { status: 400 });

    const finalColorHex = color_hex || '#312e81';

    const result: any = await query(
      `INSERT INTO courses
         (teacher_id, title, description, level,
          thumbnail_url, color_hex, duration_hours,
          tags, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        teacher_id, title, description ?? null, level ?? 'Beginner',
        thumbnail_url ?? null,
        finalColorHex,
        duration_hours ?? null,
        tags ? JSON.stringify(tags) : null,
        status ?? 'draft',
      ]
    );
    return NextResponse.json({ success: true, id: result.insertId });

  } catch (err) {
    console.error('[POST /api/courses]', err);
    return NextResponse.json({ success: false, message: 'DB error' }, { status: 500 });
  }
}