// src/app/api/notifications/send/route.ts
import { NextRequest, NextResponse } from "next/server";
import { sendEmail, verifyEmailConnection, emailTemplates } from "@/lib/email";
import { query } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    console.log("📥 Body received:", body);

    const { userId, type, data } = body;

    if (!userId || !type) {
      console.log("❌ Missing fields - userId:", userId, "type:", type);
      return NextResponse.json({ success: false, error: "userId and type required", received: body }, { status: 400 });
    }

    const users = await query<any[]>(
      "SELECT id, full_name, email FROM users WHERE id = ? AND is_active = 1",
      [userId]
    );

    if (!users.length) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    const user = users[0];
    console.log("👤 User found:", user.full_name, user.email);

    const settings = await query<any[]>(
      "SELECT * FROM notification_settings WHERE user_id = ?",
      [userId]
    );

    const notifSetting = settings[0];

    const typeMap: Record<string, string> = {
      new_lesson: "new_lessons",
      new_content: "new_content",
      platform_updates: "platform_updates",
      weekly_summary: "weekly_summary",
      streak_reminder: "streak_reminder",
      new_course: "new_course",
    };

    const column = typeMap[type];
    if (column && notifSetting && notifSetting[column] === 0) {
      return NextResponse.json({ success: true, skipped: true, reason: "Notification disabled by user" });
    }

    const isConnected = await verifyEmailConnection();
    if (!isConnected) {
      return NextResponse.json({ success: false, error: "SMTP connection failed - check BREVO_SMTP_USER and BREVO_SMTP_PASS in .env.local" }, { status: 500 });
    }

    let template;
    switch (type) {
      case "new_lesson":
        template = emailTemplates.newLesson(user.full_name, data?.courseName || "", data?.lessonTitle || "");
        break;
      case "new_content":
        template = emailTemplates.newLesson(user.full_name, data?.courseName || "", data?.lessonTitle || "New content published");
        break;
      case "platform_updates":
        template = emailTemplates.newLesson(user.full_name, "EngiDev Platform", data?.lessonTitle || "Platform update available");
        break;
      case "streak_reminder":
        template = emailTemplates.streakReminder(user.full_name, data?.streakDays || 0);
        break;
      case "weekly_summary":
        template = emailTemplates.weeklySummary(user.full_name, data);
        break;
      case "new_course":
        template = emailTemplates.newCourse(user.full_name, data?.courseName || "", data?.courseDesc || "");
        break;
      default:
        return NextResponse.json({ success: false, error: "Unknown notification type: " + type }, { status: 400 });
    }

    const result = await sendEmail({
      to: user.email,
      subject: template.subject,
      html: template.html,
    });

    await query(
      `INSERT INTO notification_logs (user_id, type, subject, status, error_message, sent_at)
       VALUES (?, ?, ?, ?, ?, ${result.success ? "NOW()" : "NULL"})`,
      [
        userId,
        type,
        template.subject,
        result.success ? "sent" : "failed",
        result.success ? null : (result.error || ""),
      ]
    );

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("❌ Send notification error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { type, data } = await req.json();

    if (!type) {
      return NextResponse.json({ success: false, error: "type required" }, { status: 400 });
    }

    const isConnected = await verifyEmailConnection();
    if (!isConnected) {
      return NextResponse.json({ success: false, error: "SMTP connection failed" }, { status: 500 });
    }

    const typeMap: Record<string, string> = {
      new_lesson: "new_lessons",
      new_content: "new_content",
      platform_updates: "platform_updates",
      weekly_summary: "weekly_summary",
      streak_reminder: "streak_reminder",
      new_course: "new_course",
    };

    const column = typeMap[type];
    if (!column) {
      return NextResponse.json({ success: false, error: "Unknown type: " + type }, { status: 400 });
    }

    const users = await query<any[]>(
      `SELECT u.id, u.full_name, u.email 
       FROM users u 
       JOIN notification_settings ns ON u.id = ns.user_id 
       WHERE u.is_active = 1 AND u.role = 'student' AND ns.${column} = 1`
    );

    let sent = 0;
    let failed = 0;

    for (const user of users) {
      try {
        let template;
        switch (type) {
          case "new_lesson":
            template = emailTemplates.newLesson(user.full_name, data?.courseName || "", data?.lessonTitle || "");
            break;
          case "new_content":
            template = emailTemplates.newLesson(user.full_name, data?.courseName || "", data?.lessonTitle || "New content published");
            break;
          case "platform_updates":
            template = emailTemplates.newLesson(user.full_name, "EngiDev Platform", data?.lessonTitle || "Platform update available");
            break;
          case "streak_reminder":
            template = emailTemplates.streakReminder(user.full_name, data?.streakDays || 0);
            break;
          case "weekly_summary":
            template = emailTemplates.weeklySummary(user.full_name, data);
            break;
          case "new_course":
            template = emailTemplates.newCourse(user.full_name, data?.courseName || "", data?.courseDesc || "");
            break;
        }

        if (!template) { failed++; continue; }

        const result = await sendEmail({
          to: user.email,
          subject: template.subject,
          html: template.html,
        });

        await query(
          `INSERT INTO notification_logs (user_id, type, subject, status, error_message, sent_at)
           VALUES (?, ?, ?, ?, ?, ${result.success ? "NOW()" : "NULL"})`,
          [user.id, type, template.subject, result.success ? "sent" : "failed", result.success ? null : (result.error || "")]
        );

        if (result.success) sent++;
        else failed++;
      } catch {
        failed++;
      }
    }

    return NextResponse.json({ success: true, total: users.length, sent, failed });
  } catch (error: any) {
    console.error("❌ Bulk send error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}