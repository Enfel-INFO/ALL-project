// src/app/api/courses/[id]/modules/[moduleId]/lessons/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export async function GET(
  _: NextRequest,
  { params }: { params: Promise<{ id: string; moduleId: string }> }
) {
  const { id, moduleId } = await params;
  
  try {
    const rows = await query<RowDataPacket[]>(
      'SELECT * FROM lessons WHERE module_id = ? AND course_id = ? ORDER BY position ASC',
      [moduleId, id]
    );
    
    return NextResponse.json({ success: true, lessons: rows });
  } catch (err) {
    console.error('[GET lessons]', err);
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; moduleId: string }> }
) {
  const { id, moduleId } = await params;
  
  try {
    const { title, description, position, topic, duration_minutes } = await req.json();
    
    if (!title) {
      return NextResponse.json(
        { success: false, message: 'title required' }, 
        { status: 400 }
      );
    }

    // No UUID generation needed - database will auto-increment
    const result = await query<ResultSetHeader>(
      `INSERT INTO lessons (module_id, course_id, title, description, position, topic, duration_minutes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        moduleId, 
        id, 
        title, 
        description ?? null, 
        position ?? 0, 
        topic ?? null, 
        duration_minutes ?? null
      ]
    );

    // Get the auto-generated ID
    const newId = result.insertId;
    
    return NextResponse.json({ success: true, id: newId });
  } catch (err) {
    console.error('[POST lessons]', err);
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}