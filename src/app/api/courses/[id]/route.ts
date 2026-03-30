// src/app/api/courses/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { RowDataPacket } from 'mysql2';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const studentId = new URL(req.url).searchParams.get('student_id');
    const courseRows = await query<RowDataPacket[]>('SELECT * FROM courses WHERE id = ?', [id]);
    if (!courseRows.length)
      return NextResponse.json({ success: false, message: 'Not found' }, { status: 404 });

    const course = { ...courseRows[0], tags: (courseRows[0] as any).tags ? JSON.parse((courseRows[0] as any).tags) : [] };
    const modRows = await query<RowDataPacket[]>('SELECT * FROM modules WHERE course_id = ? ORDER BY position ASC', [id]);
    const lesRows = await query<RowDataPacket[]>('SELECT * FROM lessons WHERE course_id = ? ORDER BY position ASC', [id]);
    const listenCounts = await query<RowDataPacket[]>(
      'SELECT lesson_id, COUNT(*) as cnt FROM listening_cards WHERE course_id = ? GROUP BY lesson_id', [id]
    );
    const speakCounts = await query<RowDataPacket[]>(
      'SELECT lesson_id, COUNT(*) as cnt FROM speaking_cards WHERE course_id = ? GROUP BY lesson_id', [id]
    );
    const lcMap = Object.fromEntries(listenCounts.map((r: any) => [r.lesson_id, r.cnt]));
    const scMap = Object.fromEntries(speakCounts.map((r: any) => [r.lesson_id, r.cnt]));

    let progMap: Record<string, any> = {};
    let courseProgress = null;
    if (studentId) {
      const progRows = await query<RowDataPacket[]>(
        'SELECT * FROM lesson_progress WHERE student_id = ? AND course_id = ?', [studentId, id]
      );
      progMap = Object.fromEntries(progRows.map((p: any) => [p.lesson_id, p]));
      const cpRows = await query<RowDataPacket[]>(
        'SELECT * FROM course_progress WHERE student_id = ? AND course_id = ?', [studentId, id]
      );
      const enrollRows = await query<RowDataPacket[]>(
        'SELECT id FROM enrollments WHERE student_id = ? AND course_id = ?', [studentId, id]
      );
      courseProgress = { ...(cpRows[0] ?? {}), is_enrolled: enrollRows.length > 0 };
    }

    const modules = modRows.map((mod: any) => ({
      ...mod,
      listening_stages: mod.listening_stages ? JSON.parse(mod.listening_stages) : [],
      speaking_stages:  mod.speaking_stages  ? JSON.parse(mod.speaking_stages)  : [],
      lessons: lesRows
        .filter((l: any) => l.module_id === mod.id)
        .map((les: any) => ({
          ...les,
          listening_cards_count: lcMap[les.id] ?? 0,
          speaking_cards_count:  scMap[les.id] ?? 0,
          progress: progMap[les.id] ? {
            listening_done: !!progMap[les.id].listening_done,
            speaking_done:  !!progMap[les.id].speaking_done,
            completed:      !!progMap[les.id].completed,
          } : undefined,
        })),
    }));

    return NextResponse.json({ success: true, course: { ...course, modules }, courseProgress });
  } catch (err) {
    console.error('[GET /api/courses/:id]', err);
    return NextResponse.json({ success: false, message: 'DB error' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const jsonFields = ['tags'];
  const sets: string[] = [];
  const vals: unknown[] = [];
  for (const [key, val] of Object.entries(body)) {
    sets.push(`${key} = ?`);
    vals.push(jsonFields.includes(key) && val ? JSON.stringify(val) : val);
  }
  vals.push(id);
  await query(`UPDATE courses SET ${sets.join(', ')} WHERE id = ?`, vals);
  return NextResponse.json({ success: true });
}

export async function DELETE(
  _: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await query('DELETE FROM courses WHERE id = ?', [id]);
  return NextResponse.json({ success: true });
}