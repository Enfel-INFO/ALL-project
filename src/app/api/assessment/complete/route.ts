import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db"; // use query instead of db

export async function GET(req: NextRequest) {
  const userId = req.nextUrl.searchParams.get("userId");

  if (!userId) {
    return NextResponse.json(
      { success: false, message: "userId required" },
      { status: 400 }
    );
  }

  try {
    const codeRows: any = await query(
      "SELECT code FROM teacher_codes WHERE used_by = ?",
      [userId]
    );

    const courseRows: any = await query(
      "SELECT COUNT(*) as count FROM courses WHERE teacher_id = ?",
      [userId]
    );

    const studentRows: any = await query(
      `SELECT COUNT(DISTINCT e.student_id) as count 
       FROM enrollments e 
       JOIN courses c ON e.course_id = c.id 
       WHERE c.teacher_id = ?`,
      [userId]
    );

    return NextResponse.json({
      success: true,
      teacherCode: codeRows[0]?.code ?? "—",
      coursesCount: courseRows[0]?.count ?? 0,
      studentsCount: studentRows[0]?.count ?? 0,
    });

  } catch (error) {
    console.error("خطأ:", error);
    return NextResponse.json(
      { success: false, message: "خطأ في السيرفر" },
      { status: 500 }
    );
  }
}