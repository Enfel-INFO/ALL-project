import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAuth } from "@/lib/auth-helpers";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; attemptId: string }> }
) {
  try {
    const user = await requireAuth(request);
    const { id, attemptId } = await params;
    const assessmentId = parseInt(id, 10);
    const attemptIdNum = parseInt(attemptId, 10);

    const attempts: any[] = await query(
      `SELECT aa.*, a.title as assessment_title, a.type as assessment_type, a.passing_score, u.full_name as student_name, u.email as student_email
       FROM assessment_attempts aa JOIN assessments a ON a.id = aa.assessment_id JOIN users u ON u.id = aa.student_id
       WHERE aa.id = ? AND aa.assessment_id = ?`,
      [attemptIdNum, assessmentId]
    );

    if (attempts.length === 0) {
      return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
    }

    const attempt = attempts[0];

    if (user.role === "student" && attempt.student_id !== user.id) {
      return NextResponse.json({ error: "Not authorized to view this attempt" }, { status: 403 });
    }

    const answers: any[] = await query(
      `SELECT ans.*, q.question_text, q.question_type, q.points as question_points, q.order_index as question_order
       FROM attempt_answers ans JOIN questions q ON q.id = ans.question_id
       WHERE ans.attempt_id = ? ORDER BY q.order_index`,
      [attemptIdNum]
    );

    for (const answer of answers) {
      if (user.role === "teacher") {
        const options: any[] = await query(
          `SELECT * FROM question_options WHERE question_id = ? ORDER BY order_index`,
          [answer.question_id]
        );
        answer.options = options;

        if (answer.selected_option_id) {
          const selectedOption: any[] = await query(
            "SELECT option_text FROM question_options WHERE id = ?",
            [answer.selected_option_id]
          );
          answer.selected_option_text = selectedOption[0]?.option_text ?? null;
        }
      } else {
        const options: any[] = await query(
          `SELECT id, option_text, order_index FROM question_options WHERE question_id = ? ORDER BY order_index`,
          [answer.question_id]
        );
        answer.options = options;
      }
    }

    attempt.answers = answers;

    return NextResponse.json({ attempt });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Error fetching attempt detail:", error);
    return NextResponse.json({ error: "Failed to fetch attempt detail" }, { status: 500 });
  }
}