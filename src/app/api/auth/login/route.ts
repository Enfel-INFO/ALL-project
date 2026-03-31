// src/app/api/auth/login/route.ts
import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();

  if (!email || !password)
    return NextResponse.json({ success: false, message: "Missing email or password" }, { status: 400 });

  try {
    const results: any[] = await query("SELECT * FROM users WHERE email = ?", [email]);

    if (results.length === 0)
      return NextResponse.json({ success: false, message: "User not found" });

    const user = results[0];

    if (!user.is_active)
      return NextResponse.json({ success: false, message: "Account is deactivated" });

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch)
      return NextResponse.json({ success: false, message: "Incorrect password" });

    await query("UPDATE users SET last_login = datetime('now') WHERE id = ?", [user.id]);

    let levelData: any = null;
    try {
      const levelRows: any[] = await query("SELECT * FROM student_levels WHERE student_id = ?", [user.id]);
      levelData = levelRows[0] || null;
    } catch { /* table may not exist */ }

    let notifCount = 0;
    try {
      const notifRows: any[] = await query(
        "SELECT COUNT(*) AS count FROM notifications WHERE student_id = ? AND is_read = 0", [user.id]
      );
      notifCount = notifRows[0]?.count || 0;
    } catch { /* table may not exist */ }

    return NextResponse.json({
      success: true,
      userId:   user.id,
      email:    user.email,
      fullName: user.full_name || user.name,
      role:     user.role || 'student',
      skillLevel:   user.skill_level || "beginner",
      profilePicture: user.profile_picture || user.avatar || null,
      bio:      user.bio || null,
      currentLevel: levelData?.current_level || user.skill_level || "beginner",
      beginnerCoursesCompleted:      levelData?.beginner_courses_completed      || 0,
      intermediateCoursesCompleted:  levelData?.intermediate_courses_completed  || 0,
      advancedCoursesCompleted:      levelData?.advanced_courses_completed      || 0,
      unreadNotifications: notifCount,
      streak: user.streak || 0,
      points: user.points || 0,
      level:  user.level || 1,
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}