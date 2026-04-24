import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(req: NextRequest) {
  const teacherId = req.nextUrl.searchParams.get("teacherId");
  if (!teacherId)
    return NextResponse.json({ success: false, message: "Missing teacherId" }, { status: 400 });

  try {
    const courses = await query(
      "SELECT * FROM courses WHERE teacher_id = ? ORDER BY created_at DESC",
      [teacherId]
    );
    return NextResponse.json({ success: true, courses });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}