// src/app/api/listening-cards/route.ts
// GET  /api/listening-cards?course_id=c1&module_id=m1  — list cards
// POST /api/listening-cards                             — create card

import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const courseId  = searchParams.get('course_id');
  const moduleId  = searchParams.get('module_id');
  const teacherId = searchParams.get('teacher_id');

  let sql = 'SELECT * FROM listening_cards WHERE 1=1';
  const params: unknown[] = [];
  if (courseId)  { sql += ' AND course_id = ?';  params.push(courseId);  }
  if (moduleId)  { sql += ' AND module_id = ?';  params.push(moduleId);  }
  if (teacherId) { sql += ' AND teacher_id = ?'; params.push(teacherId); }
  sql += ' ORDER BY created_at DESC';

  try {
    const rows = await query<RowDataPacket[]>(sql, params);
    // Parse JSON columns
    const cards = rows.map(r => ({
      ...r,
      word_bank:       r.word_bank      ? JSON.parse(r.word_bank)       : undefined,
      options:         r.options        ? JSON.parse(r.options)         : undefined,
      speakers:        r.speakers       ? JSON.parse(r.speakers)        : undefined,
      layers:          r.layers         ? JSON.parse(r.layers)          : undefined,
      questions:       r.questions      ? JSON.parse(r.questions)       : undefined,
      note_template:   r.note_template  ? JSON.parse(r.note_template)   : undefined,
      pre_teach_words: r.pre_teach_words ? JSON.parse(r.pre_teach_words) : undefined,
    }));
    return NextResponse.json({ success: true, cards });
  } catch (err) {
    console.error('[GET /api/listening-cards]', err);
    return NextResponse.json({ success: false, message: 'DB error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      lesson_id, course_id, module_id, teacher_id,
      card_type, card_stage, title, description,
      audio_source, tts_text, audio_url, audio_duration,
      transcript, word_bank, options, correct_answer,
      speakers, layers, questions, note_template, pre_teach_words,
    } = body;

    const result = await query<ResultSetHeader>(
      `INSERT INTO listening_cards
        (lesson_id, course_id, module_id, teacher_id,
         card_type, card_stage, title, description,
         audio_source, tts_text, audio_url, audio_duration,
         transcript, word_bank, options, correct_answer,
         speakers, layers, questions, note_template, pre_teach_words)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        lesson_id, course_id, module_id, teacher_id,
        card_type, card_stage, title, description ?? null,
        audio_source, tts_text ?? null, audio_url ?? null, audio_duration ?? null,
        transcript ?? null,
        word_bank      ? JSON.stringify(word_bank)      : null,
        options        ? JSON.stringify(options)        : null,
        correct_answer ?? null,
        speakers       ? JSON.stringify(speakers)       : null,
        layers         ? JSON.stringify(layers)         : null,
        questions      ? JSON.stringify(questions)      : null,
        note_template  ? JSON.stringify(note_template)  : null,
        pre_teach_words ? JSON.stringify(pre_teach_words) : null,
      ]
    );

    return NextResponse.json({ success: true, insertId: result.insertId });
  } catch (err) {
    console.error('[POST /api/listening-cards]', err);
    return NextResponse.json({ success: false, message: 'DB error' }, { status: 500 });
  }
}