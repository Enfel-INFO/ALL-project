// src/app/api/auth/login/route.ts
import { NextRequest, NextResponse } from "next/server";
import { pool, query } from "@/lib/db";
import bcrypt from "bcrypt";

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();

  if (!email || !password)
    return NextResponse.json({ success: false, message: "Missing email or password" }, { status: 400 });

  try {
    const results = await query("SELECT * FROM users WHERE email = ?", [email]);

    if (results.length === 0)
      return NextResponse.json({ success: false, message: "User not found" });

    const user = results[0];

    if (!user.is_active)
      return NextResponse.json({ success: false, message: "Account is deactivated" });

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch)
      return NextResponse.json({ success: false, message: "Incorrect password" });

    await query("UPDATE users SET last_login = NOW() WHERE id = ?", [user.id]);

    const levelRows = await query(
      "SELECT * FROM student_levels WHERE student_id = ?", [user.id]
    );
    const levelData = levelRows[0] || null;

    const notifRows = await query(
      "SELECT COUNT(*) AS count FROM notifications WHERE student_id = ? AND is_read = 0", [user.id]
    );

    return NextResponse.json({
      success: true,
      userId:   user.id,
      email:    user.email,
      fullName: user.full_name,
      role:     user.role,
      skillLevel:   user.skill_level || "beginner",
      profilePicture: user.profile_picture || null,
      bio:      user.bio || null,
      currentLevel: levelData?.current_level || user.skill_level || "beginner",
      beginnerCoursesCompleted:      levelData?.beginner_courses_completed      || 0,
      intermediateCoursesCompleted:  levelData?.intermediate_courses_completed  || 0,
      advancedCoursesCompleted:      levelData?.advanced_courses_completed      || 0,
      unreadNotifications: notifRows[0]?.count || 0,
      streak: 0,
      points: 0,
      level:  1,
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}