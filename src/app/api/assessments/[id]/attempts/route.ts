import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAuth } from "@/lib/auth-helpers";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth(request);
    const { id } = await params;
    const assessmentId = parseInt(id, 10);

    const assessmentCheck: any[] = await query("SELECT id FROM assessments WHERE id = ?", [assessmentId]);
    if (assessmentCheck.length === 0) {
      return NextResponse.json({ error: "Assessment not found" }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "20", 10);
    const offset = (page - 1) * limit;

    let attempts: any[];
    let totalCount: number;

    if (user.role === "student") {
      const countResult: any[] = await query(
        `SELECT COUNT(*) as total FROM assessment_attempts WHERE assessment_id = ? AND student_id = ?`,
        [assessmentId, user.id]
      );
      totalCount = countResult[0]?.total ?? 0;

      attempts = await query(
        `SELECT aa.*, a.title as assessment_title FROM assessment_attempts aa JOIN assessments a ON a.id = aa.assessment_id WHERE aa.assessment_id = ? AND aa.student_id = ? ORDER BY aa.attempt_number DESC LIMIT ? OFFSET ?`,
        [assessmentId, user.id, limit, offset]
      );
    } else {
      const countResult: any[] = await query(
        `SELECT COUNT(*) as total FROM assessment_attempts WHERE assessment_id = ?`,
        [assessmentId]
      );
      totalCount = countResult[0]?.total ?? 0;

      attempts = await query(
        `SELECT aa.*, u.full_name as student_name, u.email as student_email FROM assessment_attempts aa JOIN users u ON u.id = aa.student_id WHERE aa.assessment_id = ? ORDER BY aa.completed_at DESC LIMIT ? OFFSET ?`,
        [assessmentId, limit, offset]
      );
    }

    return NextResponse.json({
      attempts,
      pagination: { page, limit, total: totalCount, pages: Math.ceil(totalCount / limit) },
    });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Error fetching attempts:", error);
    return NextResponse.json({ error: "Failed to fetch attempts" }, { status: 500 });
  }
}