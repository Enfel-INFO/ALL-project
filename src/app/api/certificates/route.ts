// src/app/api/certificates/route.ts
import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAuth } from "@/lib/auth-helpers";

// GET /api/certificates?user_id=123&course_id=456
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("user_id");
    const courseId = searchParams.get("course_id");

    if (!userId) {
      return NextResponse.json({ error: "user_id is required" }, { status: 400 });
    }

    if (courseId) {
      const certs: any[] = await query(
        `SELECT c.*, co.title as course_title, u.full_name as student_name
         FROM certificates c JOIN courses co ON co.id = c.course_id JOIN users u ON u.id = c.student_id
         WHERE c.student_id = ? AND c.course_id = ?`,
        [parseInt(userId), parseInt(courseId)]
      );
      return NextResponse.json({ success: true, certificates: certs });
    }

    const certs: any[] = await query(
      `SELECT c.*, co.title as course_title, co.level as course_level, co.thumbnail_url
       FROM certificates c JOIN courses co ON co.id = c.course_id
       WHERE c.student_id = ? ORDER BY c.issued_at DESC`,
      [parseInt(userId)]
    );

    return NextResponse.json({ success: true, certificates: certs });
  } catch (error) {
    console.error("Error fetching certificates:", error);
    return NextResponse.json({ error: "Failed to fetch certificates" }, { status: 500 });
  }
}

// POST /api/certificates — generate certificate
export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const body = await request.json();
    const { student_id, course_id } = body;

    const targetStudentId = student_id || user.id;

    if (user.role === "student" && String(user.id) !== String(targetStudentId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (!course_id) {
      return NextResponse.json({ error: "course_id is required" }, { status: 400 });
    }

    const existing: any[] = await query(
      "SELECT id FROM certificates WHERE student_id = ? AND course_id = ?",
      [targetStudentId, course_id]
    );
    if (existing.length > 0) {
      return NextResponse.json({ error: "Certificate already exists for this course", existing_id: existing[0].id }, { status: 409 });
    }

    const progress: any[] = await query(
      "SELECT percent FROM course_progress WHERE student_id = ? AND course_id = ?",
      [targetStudentId, course_id]
    );
    if (progress.length === 0 || progress[0].percent < 100) {
      const passedAssessments: any[] = await query(
        `SELECT aa.score FROM assessment_attempts aa JOIN assessments a ON a.id = aa.assessment_id
         WHERE aa.student_id = ? AND a.course_id = ? AND aa.status = 'completed' AND aa.score >= a.passing_score`,
        [targetStudentId, course_id]
      );
      const totalAssessments: any[] = await query(
        "SELECT COUNT(*) as cnt FROM assessments WHERE course_id = ? AND type != 'practice'",
        [course_id]
      );
      if (totalAssessments[0].cnt > 0 && passedAssessments.length < totalAssessments[0].cnt) {
        return NextResponse.json({ error: "Course not yet completed" }, { status: 400 });
      }
    }

    const course: any[] = await query(
      "SELECT c.*, u.full_name as teacher_name FROM courses c JOIN users u ON u.id = c.teacher_id WHERE c.id = ?",
      [course_id]
    );
    const teacherName = course[0]?.teacher_name || "EngiDev Academy";

    const avgScore: any[] = await query(
      `SELECT AVG(aa.score) as avg_score FROM assessment_attempts aa JOIN assessments a ON a.id = aa.assessment_id
       WHERE aa.student_id = ? AND a.course_id = ? AND aa.status = 'completed'`,
      [targetStudentId, course_id]
    );
    const finalScore = avgScore[0]?.avg_score ? Math.round(avgScore[0].avg_score * 100) / 100 : null;

    const certNumber = `ENG-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    const result: any = await query(
      "INSERT INTO certificates (student_id, course_id, certificate_number, final_score, teacher_name) VALUES (?, ?, ?, ?, ?)",
      [targetStudentId, course_id, certNumber, finalScore, teacherName]
    );

    await query(
      "INSERT INTO notifications (user_id, type, title, message, reference_id, reference_type) VALUES (?, 'certificate', ?, ?, ?, 'certificate')",
      [targetStudentId, "Certificate Earned!", `Congratulations! You earned a certificate for completing "${course[0]?.title || 'the course'}"!`, result.insertId]
    );

    const newCert: any[] = await query(
      `SELECT c.*, co.title as course_title FROM certificates c JOIN courses co ON co.id = c.course_id WHERE c.id = ?`,
      [result.insertId]
    );

    return NextResponse.json({ success: true, certificate: newCert[0] }, { status: 201 });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Error generating certificate:", error);
    return NextResponse.json({ error: "Failed to generate certificate" }, { status: 500 });
  }
}