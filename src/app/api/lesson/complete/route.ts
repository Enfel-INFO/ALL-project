// src/app/api/lessons/complete/route.ts
import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function POST(req: NextRequest) {
  const { userId, lessonId, score } = await req.json();
  if (!userId || !lessonId)
    return NextResponse.json({ success: false, message: "Missing fields" }, { status: 400 });

  try {
    await query(
      `INSERT INTO lesson_completions (user_id, lesson_id, score)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE completed_at = NOW(), score = VALUES(score)`,
      [userId, lessonId, score ?? null]
    );
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}