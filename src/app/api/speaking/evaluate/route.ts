// src/app/api/speaking/evaluate/route.ts
import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function POST(req: NextRequest) {
  const { userId, lessonId, transcript, overallScore, breakdown, feedback } = await req.json();

  try {
    await query(
      `INSERT INTO speaking_evaluations
        (user_id, lesson_id, transcript, overall_score, accuracy_score, clarity_score, vocabulary_score, fluency_score, feedback)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId, lessonId, transcript, overallScore,
        breakdown.accuracy, breakdown.clarity, breakdown.vocabulary, breakdown.fluency,
        feedback,
      ]
    );
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}