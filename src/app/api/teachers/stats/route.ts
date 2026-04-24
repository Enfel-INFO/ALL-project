// src/app/api/teachers/stats/route.ts
import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    // 1. نجلب الـ user_id من الرابط
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("user_id");

    // 2. التحقق من وجود الـ user_id
    if (!userId) {
      return NextResponse.json(
        { success: false, message: "User ID is required" },
        { status: 400 }
      );
    }

    // 3. تنفيذ الاستعلام لجلب كود الدعوة وعدد الكورسات والطلاب
    // تأكدنا هنا من جلب عمود teacher_invite_code
    const rows: any = await query(
      `SELECT 
         teacher_invite_code,
         (SELECT COUNT(*) FROM courses WHERE teacher_id = ?) as courses_count
       FROM users 
       WHERE id = ?`,
      [userId, userId]
    );

    // 4. التحقق من وجود المستخدم
    if (rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    const user = rows[0];

    // 5. إرجاع البيانات
    return NextResponse.json({
      success: true,
      teacherCode: user.teacher_invite_code || "—",
      coursesCount: user.courses_count || 0,
      studentsCount: 0, // يمكن تطويرها لاحقاً
    });

  } catch (error) {
    console.error("Error fetching teacher stats:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}