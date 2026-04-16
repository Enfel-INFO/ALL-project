// src/app/api/remedial/vak/route.ts
import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireStudent } from "@/lib/auth-helpers";

// GET /api/remedial/vak?user_id=123&course_id=456
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("user_id");
    const courseId = searchParams.get("course_id");

    if (!userId) {
      return NextResponse.json({ error: "user_id is required" }, { status: 400 });
    }

    let remedialQuery = "SELECT * FROM student_remedial_status WHERE student_id = ? AND status = 'active'";
    const remedialParams: any[] = [parseInt(userId)];
    if (courseId) {
      remedialQuery += " AND course_id = ?";
      remedialParams.push(parseInt(courseId));
    }
    const remedialStatus: any[] = await query(remedialQuery, remedialParams);

    let vakContent: any[] = [];
    if (remedialStatus.length > 0) {
      const courseIds = remedialStatus.map((r: any) => r.course_id);
      const placeholders = courseIds.map(() => "?").join(",");
      vakContent = await query(
        `SELECT * FROM vak_content WHERE course_id IN (${placeholders})`,
        courseIds
      );
    } else if (courseId) {
      vakContent = await query("SELECT * FROM vak_content WHERE course_id = ?", [parseInt(courseId)]);
    }

    const vakResponses: any[] = await query(
      "SELECT * FROM vak_responses WHERE student_id = ?",
      [parseInt(userId)]
    );

    return NextResponse.json({
      success: true,
      remedial_status: remedialStatus,
      vak_content: vakContent,
      vak_responses: vakResponses,
    });
  } catch (error) {
    console.error("Error fetching VAK data:", error);
    return NextResponse.json({ error: "Failed to fetch VAK data" }, { status: 500 });
  }
}

// POST /api/remedial/vak — submit VAK response
export async function POST(request: NextRequest) {
  try {
    const user = await requireStudent(request);
    const body = await request.json();
    const { content_id, preferred_style, score } = body;

    if (!content_id || !preferred_style) {
      return NextResponse.json({ error: "content_id and preferred_style are required" }, { status: 400 });
    }

    if (!["visual", "auditory", "kinesthetic"].includes(preferred_style)) {
      return NextResponse.json({ error: "preferred_style must be visual, auditory, or kinesthetic" }, { status: 400 });
    }

    await query(
      `INSERT INTO vak_responses (student_id, content_id, preferred_style, score) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE preferred_style = VALUES(preferred_style), score = VALUES(score), completed_at = NOW()`,
      [user.id, content_id, preferred_style, score || 0]
    );

    return NextResponse.json({ success: true });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error.message.startsWith("Forbidden")) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    console.error("Error submitting VAK response:", error);
    return NextResponse.json({ error: "Failed to submit VAK response" }, { status: 500 });
  }
}