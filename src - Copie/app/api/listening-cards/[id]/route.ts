// src/app/api/listening-cards/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const rows: any[] = await query('SELECT * FROM listening_cards WHERE id = ?', [id]);
  if (!rows.length) return NextResponse.json({ success: false, message: 'Not found' }, { status: 404 });
  const r = rows[0];
  return NextResponse.json({
    success: true,
    card: {
      ...r,
      word_bank:       r.word_bank       ? JSON.parse(r.word_bank)       : undefined,
      options:         r.options         ? JSON.parse(r.options)         : undefined,
      speakers:        r.speakers        ? JSON.parse(r.speakers)        : undefined,
      layers:          r.layers          ? JSON.parse(r.layers)          : undefined,
      questions:       r.questions       ? JSON.parse(r.questions)       : undefined,
      note_template:   r.note_template   ? JSON.parse(r.note_template)   : undefined,
      pre_teach_words: r.pre_teach_words ? JSON.parse(r.pre_teach_words) : undefined,
    },
  });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const jsonFields = ['word_bank','options','speakers','layers','questions','note_template','pre_teach_words'];
  const sets: string[] = [];
  const vals: unknown[] = [];
  for (const [key, val] of Object.entries(body)) {
    sets.push(`${key} = ?`);
    vals.push(jsonFields.includes(key) && val ? JSON.stringify(val) : val);
  }
  vals.push(id);
  await query(`UPDATE listening_cards SET ${sets.join(', ')} WHERE id = ?`, vals);
  return NextResponse.json({ success: true });
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await query('DELETE FROM listening_cards WHERE id = ?', [id]);
  return NextResponse.json({ success: true });
}