// src/app/api/courses/[id]/route.ts
// GET /api/courses/[id]?student_id=...
// PUT /api/courses/[id]
// DELETE /api/courses/[id]

import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { searchParams } = new URL(req.url);
  const studentId = searchParams.get('student_id');

  try {
    const courses: any[] = await query(
      `SELECT
         c.*,
         COALESCE(c.color_hex, '#312e81') AS color_hex
       FROM courses c WHERE c.id = ?`,
      [id]
    );
    if (!courses.length)
      return NextResponse.json({ success: false, message: 'Course not found' }, { status: 404 });

    const course: any = { ...courses[0] };

    if (typeof course.tags === 'string') {
      try { course.tags = JSON.parse(course.tags); } catch { course.tags = []; }
    }

    const modules: any[] = await query(
      `SELECT * FROM modules WHERE course_id = ? ORDER BY position ASC, created_at ASC`,
      [id]
    );

    const lessons: any[] = await query(
      `SELECT
         l.*,
         COUNT(DISTINCT lc.id) AS listening_card_count,
         COUNT(DISTINCT sc.id) AS speaking_card_count
       FROM lessons l
       LEFT JOIN listening_cards lc ON lc.lesson_id = l.id
       LEFT JOIN speaking_cards sc ON sc.lesson_id = l.id
       WHERE l.course_id = ?
       GROUP BY l.id
       ORDER BY l.position ASC, l.created_at ASC`,
      [id]
    );
// ✅ جلب أول درس في الكورس (بطريقة آمنة)
let firstLessonId: string | null = null;
try {
  // نبحث عن أول موديول
  const firstModuleRows: any[] = await query(
    `SELECT id FROM modules WHERE course_id = ? ORDER BY position ASC, created_at ASC LIMIT 1`,
    [id]
  );
  
  if (firstModuleRows.length > 0) {
    const firstModuleId = firstModuleRows[0].id;
    // نبحث عن أول درس في أول موديول
    const firstLessonRows: any[] = await query(
      `SELECT id FROM lessons 
       WHERE module_id = ? AND course_id = ? 
       ORDER BY position ASC, created_at ASC 
       LIMIT 1`,
      [firstModuleId, id]
    );
    if (firstLessonRows.length > 0) {
      firstLessonId = String(firstLessonRows[0].id);
      console.log(`✅ First lesson ID for course ${id}: ${firstLessonId}`);
    }
  }
} catch (err) {
  console.error("Failed to fetch first lesson:", err);
}

// ... بعدها نضيف first_lesson_id إلى course
course.first_lesson_id = firstLessonId;
    // ✅ جلب أول درس في الكورس (أول موديول، أول درس)
    if (modules.length > 0) {
      const firstModuleId = modules[0]?.id;
      if (firstModuleId) {
        const firstLessonRows: any[] = await query(
          `SELECT id FROM lessons 
           WHERE module_id = ? AND course_id = ? 
           ORDER BY position ASC, created_at ASC 
           LIMIT 1`,
          [firstModuleId, id]
        );
        if (firstLessonRows.length > 0) {
          firstLessonId = String(firstLessonRows[0].id);
        }
      }
    }

    let isEnrolled = false;
    let progressPct = 0;
    let lastLessonId: string | null = null;
    let progressMap: Record<string, any> = {};

    if (studentId) {
      const enrollRows: any[] = await query(
        `SELECT id FROM enrollments WHERE student_id = ? AND course_id = ?`,
        [studentId, id]
      );
      isEnrolled = enrollRows.length > 0;

      if (isEnrolled) {
        const cpRows: any[] = await query(
          `SELECT percent, last_lesson_id FROM course_progress
           WHERE student_id = ? AND course_id = ?`,
          [studentId, id]
        );
        if (cpRows.length) {
          progressPct = cpRows[0].percent ?? 0;
          lastLessonId = cpRows[0].last_lesson_id ?? null;
        }

        const lpRows: any[] = await query(
          `SELECT lp.lesson_id, lp.listening_completed AS listening_done, lp.speaking_completed AS speaking_done, lp.is_passed AS completed
           FROM lesson_progress lp
           JOIN enrollments e ON e.id = lp.enrollment_id
           WHERE e.student_id = ? AND e.course_id = ?`,
          [studentId, id]
        );
        lpRows.forEach(r => {
          progressMap[String(r.lesson_id)] = {
            listening_done: !!r.listening_done,
            speaking_done: !!r.speaking_done,
            completed: !!r.completed,
          };
        });
      }
    }

    course.modules = modules.map((m: any) => ({
      ...m,
      lessons: lessons
        .filter((l: any) => String(l.module_id) === String(m.id))
        .map((l: any) => {
          const lp = progressMap[String(l.id)];
          return {
            ...l,
            listening_card_count: Number(l.listening_card_count ?? 0),
            speaking_card_count: Number(l.speaking_card_count ?? 0),
            completed: lp?.completed ?? false,
            listening_done: lp?.listening_done ?? false,
            speaking_done: lp?.speaking_done ?? false,
            progress: lp ?? null,
          };
        }),
    }));

    course.is_enrolled = isEnrolled;
    course.progress = progressPct;
    course.last_lesson_id = lastLessonId;
    // ✅ إضافة أول درس في الكورس
    course.first_lesson_id = firstLessonId;

    return NextResponse.json({
      success: true,
      course,
      courseProgress: lastLessonId ? { last_lesson_id: lastLessonId, percent: progressPct } : null,
    });

  } catch (err) {
    console.error('[GET /api/courses/[id]]', err);
    return NextResponse.json({ success: false, message: 'DB error' }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const body = await req.json();
    const {
      title, description, level, thumbnail_url, color_hex,
      duration_hours, tags, status,
    } = body;

    await query(
      `UPDATE courses SET
         title          = COALESCE(?, title),
         description    = COALESCE(?, description),
         level          = COALESCE(?, level),
         thumbnail_url  = ?,
         color_hex      = COALESCE(?, color_hex),
         duration_hours = COALESCE(?, duration_hours),
         tags           = COALESCE(?, tags),
         status         = COALESCE(?, status),
         updated_at     = NOW()
       WHERE id = ?`,
      [
        title ?? null, description ?? null, level ?? null,
        thumbnail_url ?? null,
        color_hex ?? null,
        duration_hours ?? null,
        tags ? JSON.stringify(tags) : null,
        status ?? null,
        id,
      ]
    );
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[PUT /api/courses/[id]]', err);
    return NextResponse.json({ success: false, message: 'DB error' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    await query('UPDATE courses SET status = ? WHERE id = ?', ['archived', id]);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[DELETE /api/courses/[id]]', err);
    return NextResponse.json({ success: false, message: 'DB error' }, { status: 500 });
  }
}