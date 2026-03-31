// src/app/api/lesson/complete/route.ts
import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function POST(req: NextRequest) {
  const { userId, lessonId, score } = await req.json();
  if (!userId || !lessonId)
    return NextResponse.json({ success: false, message: "Missing fields" }, { status: 400 });

  try {
    const existing: any[] = await query(
      'SELECT user_id FROM lesson_completions WHERE user_id = ? AND lesson_id = ?',
      [userId, lessonId]
    );

    if (existing.length > 0) {
      await query(
        "UPDATE lesson_completions SET completed_at = datetime('now'), score = ? WHERE user_id = ? AND lesson_id = ?",
        [score ?? null, userId, lessonId]
      );
    } else {
      await query(
        'INSERT INTO lesson_completions (user_id, lesson_id, score) VALUES (?, ?, ?)',
        [userId, lessonId, score ?? null]
      );
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}