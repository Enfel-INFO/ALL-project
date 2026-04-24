// src/app/api/users/notifications/route.ts
import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

// تحويل snake_case (DB) ← camelCase (Frontend)
function toCamel(row: any) {
  return {
    new_lessons: row.new_lessons === 1,
    new_content: row.new_content === 1,
    platform_updates: row.platform_updates === 1,
    weekly_summary: row.weekly_summary === 1,
    streakReminder: row.streak_reminder === 1,
    newCourse: row.new_course === 1,
    soundEnabled: row.sound_enabled === 1,
  };
}

// تحويل camelCase (Frontend) ← snake_case (DB)
function toSnake(settings: any) {
  return {
    new_lessons: settings.new_lessons ? 1 : 0,
    new_content: settings.new_content ? 1 : 0,
    platform_updates: settings.platform_updates ? 1 : 0,
    weekly_summary: settings.weekly_summary ? 1 : 0,
    streak_reminder: settings.streakReminder ? 1 : 0,
    new_course: settings.newCourse ? 1 : 0,
    sound_enabled: settings.soundEnabled ? 1 : 0,
  };
}

export async function GET(req: NextRequest) {
  try {
    const userId = req.nextUrl.searchParams.get("userId");
    if (!userId) return NextResponse.json({ success: false }, { status: 400 });

    const rows = await query<any[]>(
      `SELECT * FROM notification_settings WHERE user_id = ?`,
      [userId]
    );

    if (!rows.length) {
      return NextResponse.json({
        success: true,
        settings: {
          new_lessons: true,
          new_content: true,
          platform_updates: true,
          weekly_summary: true,
          streakReminder: true,
          newCourse: true,
          soundEnabled: true,
        },
      });
    }

    return NextResponse.json({ success: true, settings: toCamel(rows[0]) });
  } catch (err) {
    console.error("GET notifications error:", err);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { userId, settings } = await req.json();
    if (!userId) return NextResponse.json({ success: false }, { status: 400 });

    const s = toSnake(settings);

    await query(
      `INSERT INTO notification_settings 
        (user_id, new_lessons, new_content, platform_updates, weekly_summary, streak_reminder, new_course, sound_enabled)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         new_lessons = VALUES(new_lessons),
         new_content = VALUES(new_content),
         platform_updates = VALUES(platform_updates),
         weekly_summary = VALUES(weekly_summary),
         streak_reminder = VALUES(streak_reminder),
         new_course = VALUES(new_course),
         sound_enabled = VALUES(sound_enabled)`,
      [
        userId,
        s.new_lessons,
        s.new_content,
        s.platform_updates,
        s.weekly_summary,
        s.streak_reminder,
        s.new_course,
        s.sound_enabled,
      ]
    );

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("PATCH notifications error:", err);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}