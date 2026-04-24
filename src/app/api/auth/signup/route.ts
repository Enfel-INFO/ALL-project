// src/app/api/auth/signup/route.ts
import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import bcrypt from "bcryptjs";

// دالة لتوليد كود دعوة عشوائي للمعلم
function generateTeacherCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "TCHR-";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code; // مثال: TCHR-A7X9B2
}

export async function POST(request: Request) {
  try {
    // 1. قراءة البيانات
    const body = await request.json();
    const { fullName, email, password, teacherCode } = body;

    // 2. التحقق من الحقول الفارغة
    if (!fullName || !email || !password) {
      return NextResponse.json(
        { success: false, message: "All fields are required" },
        { status: 400 }
      );
    }

    // 3. التحقق من الإيميل المكرر
    const existingUsers: any = await query(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );
    if (existingUsers.length > 0) {
      return NextResponse.json(
        { success: false, message: "Email already exists" },
        { status: 400 }
      );
    }

    // 4. تحديد الرول (دور المستخدم)
    let role = "student";
    let inviteCodeForDb = null; // متغير لتخزين الكود الذي سيُدخل في الداتا بيز

    if (teacherCode) {
      // نقبل الكود حتى لو كان بحروف صغيرة
      if (teacherCode.toUpperCase() === "TEACHER2025") {
        role = "teacher";
        inviteCodeForDb = generateTeacherCode(); // توليد كود دعوة خاص بهذا المعلم الجديد
      } else {
        return NextResponse.json(
          { success: false, message: "Invalid teacher invite code" },
          { status: 400 }
        );
      }
    }

    // 5. تشفير كلمة السر
    const hashedPassword = await bcrypt.hash(password, 10);

    // 6. الإدخال في قاعدة البيانات
    // لاحظ إضافة عمود teacher_invite_code في الـ Query
    const result: any = await query(
      `INSERT INTO users (full_name, email, password_hash, role, teacher_invite_code, created_at) VALUES (?, ?, ?, ?, ?, NOW())`,
      [fullName, email, hashedPassword, role, inviteCodeForDb]
    );
    
    // 7. إرجاع النتيجة
    return NextResponse.json({
      success: true,
      userId: result.insertId,
      role: role,
      fullName: fullName,
      email: email,
      teacherInviteCode: inviteCodeForDb // نرجع الكود عشان تتأكد منو (اختياري)
    });

  } catch (error: any) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}