import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

interface EmailConfig {
  to: string;
  subject: string;
  html: string;
}

export async function verifyEmailConnection() {
  try {
    if (!process.env.RESEND_API_KEY) {
      console.error('❌ RESEND_API_KEY not found in .env.local');
      return false;
    }
    console.log('✅ Resend ready');
    return true;
  } catch (error: any) {
    console.error('❌ Resend failed:', error.message);
    return false;
  }
}

export async function sendEmail({ to, subject, html }: EmailConfig) {
  try {
    const { data, error } = await resend.emails.send({
      from: `EngiDev Academy <${process.env.EMAIL_FROM}>`,
      to,
      subject,
      html,
    });

    if (error) {
      console.error('❌ Email failed:', error.message);
      return { success: false, error: error.message };
    }

    console.log('✅ Email sent:', data?.id);
    return { success: true, messageId: data?.id };
  } catch (error: any) {
    console.error('❌ Email failed:', error.message);
    return { success: false, error: error.message };
  }
}

export async function sendBulkNotification(
  users: { email: string; full_name: string; id: number }[],
  type: 'new_lesson' | 'streak_reminder' | 'weekly_summary' | 'new_course',
  data: any
) {
  const isConnected = await verifyEmailConnection();
  if (!isConnected) {
    return { success: false, error: 'Resend not connected', sent: 0, failed: users.length };
  }

  let sent = 0;
  let failed = 0;

  for (const user of users) {
    await new Promise(resolve => setTimeout(resolve, 250)); // Prevent Rate Limit
    try {
      let template;
      switch (type) {
        case 'new_lesson':
          template = emailTemplates.newLesson(user.full_name, data.courseName || '', data.lessonTitle || '');
          break;
        case 'streak_reminder':
          template = emailTemplates.streakReminder(user.full_name, data.streakDays || 0);
          break;
        case 'weekly_summary':
          template = emailTemplates.weeklySummary(user.full_name, data);
          break;
        case 'new_course':
          template = emailTemplates.newCourse(user.full_name, data.courseName || '', data.courseDesc || '');
          break;
      }
      if (template) {
        const result = await sendEmail({ to: user.email, subject: template.subject, html: template.html });
        if (result.success) sent++;
        else failed++;
      } else { failed++; }
    } catch { failed++; }
  }

  return { success: true, sent, failed, total: users.length };
}

export const emailTemplates = {
  newLesson: (userName: string, courseName: string, lessonTitle: string) => ({
    subject: `📚 New Lesson: ${lessonTitle}`,
    html: `
      <div style="max-width:600px;margin:0 auto;background:#0f172a;border-radius:20px;overflow:hidden;font-family:Arial,sans-serif;">
        <div style="background:linear-gradient(135deg,#4f46e5,#818cf8);padding:30px;text-align:center;">
          <h1 style="color:white;margin:0;font-size:24px;">📚 New Lesson Available!</h1>
        </div>
        <div style="padding:30px;background:#1e293b;">
          <p style="color:#94a3b8;font-size:16px;">Hi <strong style="color:#818cf8;">${userName}</strong>,</p>
          <p style="color:#cbd5e1;font-size:15px;margin:20px 0;">A new lesson has been added to the course <strong style="color:#60a5fa;">${courseName}</strong></p>
          <div style="background:#0f172a;border-radius:12px;padding:20px;border:1px solid rgba(129,140,248,0.2);">
            <p style="color:white;margin:0;font-size:18px;font-weight:700;">📖 ${lessonTitle}</p>
          </div>
          <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard/courses" style="display:inline-block;margin-top:25px;padding:14px 30px;background:linear-gradient(135deg,#4f46e5,#818cf8);color:white;text-decoration:none;border-radius:12px;font-weight:700;">
            Start Learning Now ←
          </a>
        </div>
        <div style="padding:20px;text-align:center;background:#0f172a;">
          <p style="color:#475569;font-size:12px;margin:0;">EngiDev Academy © ${new Date().getFullYear()}</p>
        </div>
      </div>
    `,
  }),

  streakReminder: (userName: string, streakDays: number) => ({
    subject: `🔥 Don't lose your ${streakDays}-day streak!`,
    html: `
      <div style="max-width:600px;margin:0 auto;background:#0f172a;border-radius:20px;overflow:hidden;font-family:Arial,sans-serif;">
        <div style="background:linear-gradient(135deg,#f97316,#fb923c);padding:30px;text-align:center;">
          <h1 style="color:white;margin:0;font-size:24px;">🔥 Don't lose your streak!</h1>
        </div>
        <div style="padding:30px;background:#1e293b;">
          <p style="color:#94a3b8;font-size:16px;">Hi <strong style="color:#fb923c;">${userName}</strong>,</p>
          <p style="color:#cbd5e1;font-size:15px;margin:20px 0;">You have a <strong style="color:#f97316;">${streakDays}-day streak</strong> going!</p>
          <div style="text-align:center;margin:20px 0;">
            <span style="font-size:60px;">🔥</span>
            <p style="color:white;font-size:36px;font-weight:900;margin:10px 0;">${streakDays}</p>
            <p style="color:#94a3b8;">Days in a row</p>
          </div>
          <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard" style="display:block;text-align:center;margin-top:25px;padding:14px 30px;background:linear-gradient(135deg,#f97316,#fb923c);color:white;text-decoration:none;border-radius:12px;font-weight:700;">
            Keep it going ←
          </a>
        </div>
        <div style="padding:20px;text-align:center;background:#0f172a;">
          <p style="color:#475569;font-size:12px;margin:0;">EngiDev Academy © ${new Date().getFullYear()}</p>
        </div>
      </div>
    `,
  }),

  weeklySummary: (userName: string, data: { lessonsCompleted: number; streak: number; points: number }) => ({
    subject: '📊 Your Weekly Report - EngiDev',
    html: `
      <div style="max-width:600px;margin:0 auto;background:#0f172a;border-radius:20px;overflow:hidden;font-family:Arial,sans-serif;">
        <div style="background:linear-gradient(135deg,#6366f1,#a78bfa);padding:30px;text-align:center;">
          <h1 style="color:white;margin:0;font-size:24px;">📊 Your Weekly Report</h1>
        </div>
        <div style="padding:30px;background:#1e293b;">
          <p style="color:#94a3b8;font-size:16px;">Hi <strong style="color:#a78bfa;">${userName}</strong>,</p>
          <p style="color:#cbd5e1;font-size:15px;margin:20px 0;">Here's a summary of your performance this week:</p>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:15px;margin:25px 0;">
            <div style="background:#0f172a;border-radius:12px;padding:20px;text-align:center;border:1px solid rgba(99,102,241,0.2);">
              <p style="color:#60a5fa;font-size:28px;font-weight:900;margin:0;">${data.lessonsCompleted}</p>
              <p style="color:#94a3b8;font-size:12px;margin:5px 0 0;">Lessons Done</p>
            </div>
            <div style="background:#0f172a;border-radius:12px;padding:20px;text-align:center;border:1px solid rgba(249,115,22,0.2);">
              <p style="color:#f97316;font-size:28px;font-weight:900;margin:0;">${data.streak}</p>
              <p style="color:#94a3b8;font-size:12px;margin:5px 0 0;">Day Streak</p>
            </div>
            <div style="background:#0f172a;border-radius:12px;padding:20px;text-align:center;border:1px solid rgba(168,85,247,0.2);">
              <p style="color:#a855f7;font-size:28px;font-weight:900;margin:0;">${data.points}</p>
              <p style="color:#94a3b8;font-size:12px;margin:5px 0 0;">Points Earned</p>
            </div>
          </div>
          <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard/progress" style="display:block;text-align:center;margin-top:25px;padding:14px 30px;background:linear-gradient(135deg,#6366f1,#a78bfa);color:white;text-decoration:none;border-radius:12px;font-weight:700;">
            View Details ←
          </a>
        </div>
        <div style="padding:20px;text-align:center;background:#0f172a;">
          <p style="color:#475569;font-size:12px;margin:0;">EngiDev Academy © ${new Date().getFullYear()}</p>
        </div>
      </div>
    `,
  }),

  newCourse: (userName: string, courseName: string, courseDesc: string) => ({
    subject: `✨ New Course: ${courseName}`,
    html: `
      <div style="max-width:600px;margin:0 auto;background:#0f172a;border-radius:20px;overflow:hidden;font-family:Arial,sans-serif;">
        <div style="background:linear-gradient(135deg,#7c3aed,#a78bfa);padding:30px;text-align:center;">
          <h1 style="color:white;margin:0;font-size:24px;">✨ New Course Available!</h1>
        </div>
        <div style="padding:30px;background:#1e293b;">
          <p style="color:#94a3b8;font-size:16px;">Hi <strong style="color:#a78bfa;">${userName}</strong>,</p>
          <p style="color:#cbd5e1;font-size:15px;margin:20px 0;">A brand new course has just been added:</p>
          <div style="background:#0f172a;border-radius:12px;padding:20px;border:1px solid rgba(124,58,237,0.2);">
            <h2 style="color:white;margin:0 0 10px;font-size:20px;">🎯 ${courseName}</h2>
            <p style="color:#94a3b8;margin:0;font-size:14px;">${courseDesc}</p>
          </div>
          <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard/courses" style="display:block;text-align:center;margin-top:25px;padding:14px 30px;background:linear-gradient(135deg,#7c3aed,#a78bfa);color:white;text-decoration:none;border-radius:12px;font-weight:700;">
            Discover the Course ←
          </a>
        </div>
        <div style="padding:20px;text-align:center;background:#0f172a;">
          <p style="color:#475569;font-size:12px;margin:0;">EngiDev Academy © ${new Date().getFullYear()}</p>
        </div>
      </div>
    `,
  }),
};