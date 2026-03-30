// src/app/api/speaking-cards/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

function parseRow(r: RowDataPacket) {
  return {
    ...r,
    hints:         r.hints         ? JSON.parse(r.hints as string)         : [],
    target_words:  r.target_words  ? JSON.parse(r.target_words as string)  : [],
    partner_lines: r.partner_lines ? JSON.parse(r.partner_lines as string) : [],
  };
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lessonId  = searchParams.get('lesson_id');
  const courseId  = searchParams.get('course_id');
  const teacherId = searchParams.get('teacher_id');

  let sql = 'SELECT * FROM speaking_cards WHERE 1=1';
  const params: unknown[] = [];
  if (lessonId)  { sql += ' AND lesson_id = ?';  params.push(lessonId);  }
  if (courseId)  { sql += ' AND course_id = ?';  params.push(courseId);  }
  if (teacherId) { sql += ' AND teacher_id = ?'; params.push(teacherId); }
  sql += ' ORDER BY position ASC, created_at ASC';

  const rows = await query<RowDataPacket[]>(sql, params);
  return NextResponse.json({ success: true, cards: rows.map(parseRow) });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const {
    lesson_id, course_id, module_id, teacher_id,
    card_type, card_stage, title, description, position,
    linked_listening_card_id, prompt, hints, example_answer,
    target_words, eval_accuracy, eval_fluency, eval_vocabulary, eval_clarity,
    scenario, partner_lines,
  } = body;

  const result = await query<ResultSetHeader>(
    `INSERT INTO speaking_cards
      (lesson_id, course_id, module_id, teacher_id,
       card_type, card_stage, title, description, position,
       linked_listening_card_id, prompt, hints, example_answer,
       target_words, eval_accuracy, eval_fluency, eval_vocabulary, eval_clarity,
       scenario, partner_lines)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [
      lesson_id, course_id, module_id, teacher_id,
      card_type, card_stage, title, description ?? null, position ?? 0,
      linked_listening_card_id ?? null,
      prompt, hints ? JSON.stringify(hints) : null, example_answer ?? null,
      target_words ? JSON.stringify(target_words) : null,
      eval_accuracy !== false, eval_fluency !== false,
      eval_vocabulary !== false, eval_clarity !== false,
      scenario ?? null,
      partner_lines ? JSON.stringify(partner_lines) : null,
    ]
  );
  return NextResponse.json({ success: true, id: result.insertId });
}