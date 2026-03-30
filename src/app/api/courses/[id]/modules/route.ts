// src/app/api/courses/[id]/modules/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export async function GET(
  _: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  
  try {
    const rows = await query<RowDataPacket[]>(
      'SELECT * FROM modules WHERE course_id = ? ORDER BY position ASC', 
      [id]
    );
    
    return NextResponse.json({
      success: true,
      modules: rows.map((r: any) => ({
        ...r,
        listening_stages: r.listening_stages ? JSON.parse(r.listening_stages) : [],
        speaking_stages:  r.speaking_stages  ? JSON.parse(r.speaking_stages)  : [],
      })),
    });
  } catch (err) {
    console.error('[GET modules]', err);
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  
  try {
    const { title, description, position, listening_stages, speaking_stages } = await req.json();
    
    if (!title) {
      return NextResponse.json(
        { success: false, message: 'title required' }, 
        { status: 400 }
      );
    }

    // No UUID generation needed - database will auto-increment
    const result = await query<ResultSetHeader>(
      `INSERT INTO modules (course_id, title, description, position, listening_stages, speaking_stages)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        id,
        title,
        description ?? null,
        position ?? 0,
        listening_stages ? JSON.stringify(listening_stages) : null,
        speaking_stages  ? JSON.stringify(speaking_stages)  : null,
      ]
    );

    // Get the auto-generated ID
    const newId = result.insertId;
    
    return NextResponse.json({ success: true, id: newId });
  } catch (err) {
    console.error('[POST modules]', err);
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}