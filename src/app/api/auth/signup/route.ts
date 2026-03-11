// src/app/api/auth/signup/route.ts
import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import bcrypt from "bcrypt";

const SALT_ROUNDS = 10;
const TEACHER_INVITE_CODE = "ENGITEACHER2025"; // change this anytime

export async function POST(req: NextRequest) {
  const { email, password, fullName, skillLevel, teacherCode } = await req.json();

  if (!email || !password || !fullName)
    return NextResponse.json({ success: false, message: "Missing required fields" }, { status: 400 });
  if (password.length < 6)
    return NextResponse.json({ success: false, message: "Password must be at least 6 characters" }, { status: 400 });

  // Determine role from invite code
  let role = "student";
  if (teacherCode) {
    if (teacherCode !== TEACHER_INVITE_CODE)
      return NextResponse.json({ success: false, message: "Invalid teacher invite code" }, { status: 400 });
    role = "teacher";
  }

  try {
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const result = await query(
      `INSERT INTO users (email, password, full_name, role, skill_level)
       VALUES (?, ?, ?, ?, ?)`,
      [email, hashedPassword, fullName, role, skillLevel || "beginner"]
    );

    const userId = result.insertId;

    if (role === "student") {
      await query(
        `INSERT INTO student_levels (student_id, current_level)
         VALUES (?, ?) ON DUPLICATE KEY UPDATE student_id = student_id`,
        [userId, skillLevel || "beginner"]
      );
    }

    return NextResponse.json({
      success: true,
      userId,
      email,
      fullName,
      role,
      skillLevel: skillLevel || "beginner",
    });
  } catch (err: any) {
    if (err.code === "ER_DUP_ENTRY")
      return NextResponse.json({ success: false, message: "Email already exists" });
    console.error("Signup error:", err);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}



