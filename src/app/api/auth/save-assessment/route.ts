// src/app/api/auth/save-assessment/route.ts
import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { userId, level } = await req.json();

    if (!userId) {
      return NextResponse.json({ success: false, message: "User ID required" }, { status: 400 });
    }

    await query(
      `UPDATE users SET assessment_done = 1, level = ? WHERE id = ?`,
      [level, userId]
    );

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("Save assessment error:", err);
    return NextResponse.json({ success: false, message: "Failed to save assessment" }, { status: 500 });
  }
}