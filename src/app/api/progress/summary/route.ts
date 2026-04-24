// src/app/api/progress/summary/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get('student_id');

    if (!studentId) {
      return NextResponse.json({ success: false, message: 'student_id required' }, { status: 400 });
    }

    const enrollRows: any[] = await query(
      'SELECT COUNT(*) AS cnt FROM enrollments WHERE student_id = ?',
      [studentId]
    );
    const totalEnrolled = Number(enrollRows[0]?.cnt) || 0;

    const progressRows: any[] = await query(
      `SELECT cp.*, c.title, c.level, c.thumbnail_url, c.color_hex
       FROM course_progress cp
       JOIN courses c ON c.id = cp.course_id
       WHERE cp.student_id = ?
       ORDER BY cp.updated_at DESC`,
      [studentId]
    );

    const courses = progressRows.map(r => ({
      course_id:         r.course_id,
      title:             r.title,
      level:             r.level,
      thumbnail_url:     r.thumbnail_url,
      color_hex:         r.color_hex,
      percent:           r.percent ?? 0,
      lessons_completed: r.lessons_completed ?? 0,
      lessons_total:     r.lessons_total ?? 0,
      last_lesson_id:    r.last_lesson_id,
      updated_at:        r.updated_at,
    }));

    const completed   = courses.filter(c => c.percent >= 100).length;
    const inProgress  = courses.filter(c => c.percent > 0 && c.percent < 100).length;
    const notStarted  = totalEnrolled - courses.length;

    const totalLessonsDone = courses.reduce((sum, c) => sum + (c.lessons_completed ?? 0), 0);

    const scoreRows: any[] = await query(
      `SELECT AVG(listening_score) AS avg_listen, AVG(speaking_score) AS avg_speak
       FROM lesson_progress lp
       JOIN enrollments e ON e.id = lp.enrollment_id
       WHERE e.student_id = ? AND lp.is_passed = 1`,
      [studentId]
    );
    const avgListen = Math.round(Number(scoreRows[0]?.avg_listen) || 0);
    const avgSpeak  = Math.round(Number(scoreRows[0]?.avg_speak) || 0);

    const recentRows: any[] = await query(
      `SELECT DATE(lp.updated_at) AS day, COUNT(*) AS cnt
       FROM lesson_progress lp
       JOIN enrollments e ON e.id = lp.enrollment_id
       WHERE e.student_id = ? AND lp.updated_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
       GROUP BY DATE(lp.updated_at)
       ORDER BY day ASC`,
      [studentId]
    );

    return NextResponse.json({
      success: true,
      summary: {
        totalEnrolled,
        completed,
        inProgress,
        notStarted: Math.max(0, notStarted),
        totalLessonsDone,
        avgListeningScore: avgListen,
        avgSpeakingScore:  avgSpeak,
      },
      courses,
      recentActivity: recentRows,
    });

  } catch (err: any) {
    console.error('[GET /api/progress/summary]', err);
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}