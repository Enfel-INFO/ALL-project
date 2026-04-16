import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAuth } from "@/lib/auth-helpers";

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const { searchParams } = new URL(request.url);

    const studentId = searchParams.get("student_id");
    const targetStudentId = studentId ? parseInt(studentId, 10) : user.id;

    if (user.role === "student" && targetStudentId !== user.id) {
      return NextResponse.json({ error: "You can only view your own points" }, { status: 403 });
    }

    let pointsRecord: any[] = await query(
      `SELECT sp.*, u.full_name as student_name, u.email as student_email FROM student_points sp JOIN users u ON u.id = sp.student_id WHERE sp.student_id = ?`,
      [targetStudentId]
    );

    if (pointsRecord.length === 0) {
      const studentInfo: any[] = await query("SELECT id, full_name, email FROM users WHERE id = ?", [targetStudentId]);
      if (studentInfo.length === 0) {
        return NextResponse.json({ error: "Student not found" }, { status: 404 });
      }
      pointsRecord = [{
        student_id: targetStudentId,
        total_points: 0,
        level: "beginner",
        student_name: studentInfo[0].full_name,
        student_email: studentInfo[0].email,
      }];
    }

    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "20", 10);
    const offset = (page - 1) * limit;

    const transactions: any[] = await query(
      `SELECT * FROM point_transactions WHERE student_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [targetStudentId, limit, offset]
    );

    const totalTransactions: any[] = await query(
      "SELECT COUNT(*) as total FROM point_transactions WHERE student_id = ?",
      [targetStudentId]
    );

    const breakdown: any[] = await query(
      `SELECT reason, SUM(points) as total_points, COUNT(*) as count FROM point_transactions WHERE student_id = ? GROUP BY reason ORDER BY total_points DESC`,
      [targetStudentId]
    );

    const levelThresholds = {
      beginner: { min: 0, max: 200, next: "intermediate" },
      intermediate: { min: 200, max: 500, next: "advanced" },
      advanced: { min: 500, max: 1000, next: "expert" },
      expert: { min: 1000, max: null, next: null },
    };

    const currentLevel = pointsRecord[0].level;
    const currentPoints = pointsRecord[0].total_points;
    const threshold = levelThresholds[currentLevel as keyof typeof levelThresholds];
    const progressToNext = threshold.max
      ? Math.round(((currentPoints - threshold.min) / (threshold.max - threshold.min)) * 100)
      : 100;

    return NextResponse.json({
      points: pointsRecord[0],
      transactions,
      breakdown,
      level_progress: {
        current_level: currentLevel,
        current_points: currentPoints,
        next_level: threshold.next,
        points_to_next: threshold.max ? threshold.max - currentPoints : 0,
        progress_percentage: Math.min(progressToNext, 100),
      },
      pagination: {
        page,
        limit,
        total: totalTransactions[0]?.total ?? 0,
        pages: Math.ceil((totalTransactions[0]?.total ?? 0) / limit),
      },
    });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Error fetching points:", error);
    return NextResponse.json({ error: "Failed to fetch points" }, { status: 500 });
  }
}