import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

// GET /api/assessments/[id] — Get single assessment with questions and options
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get("student_id");
    const userId = searchParams.get("user_id");

    // Fetch assessment (simple query, no JOIN that might fail)
    const assessments: any = await query(
      `SELECT * FROM assessments WHERE id = ?`,
      [id]
    );

    if (!assessments || assessments.length === 0) {
      return NextResponse.json(
        { success: false, message: "Assessment not found" },
        { status: 404 }
      );
    }

    const assessment = assessments[0];

    // Try to get course name if course_id exists
    try {
      if (assessment.course_id) {
        const courseRows: any = await query(
          `SELECT title FROM courses WHERE id = ?`,
          [assessment.course_id]
        );
        if (courseRows && courseRows.length > 0) {
          assessment.course_name = courseRows[0].title;
        }
      }
    } catch {
      // courses table might not have 'title' — that's ok
      assessment.course_name = assessment.course_name || "";
    }

    // Fetch questions — try position first, fallback to id ordering
    let questions: any;
    try {
      questions = await query(
        `SELECT * FROM questions WHERE assessment_id = ? ORDER BY position ASC, id ASC`,
        [id]
      );
    } catch {
      try {
        questions = await query(
          `SELECT * FROM questions WHERE assessment_id = ? ORDER BY order_index ASC, id ASC`,
          [id]
        );
      } catch {
        // Final fallback — just order by id
        questions = await query(
          `SELECT * FROM questions WHERE assessment_id = ? ORDER BY id ASC`,
          [id]
        );
      }
    }

    // Fetch options from question_options table for each question
    for (const q of questions) {
      try {
        const options: any[] = await query(
          "SELECT * FROM question_options WHERE question_id = ? ORDER BY order_index ASC, id ASC",
          [q.id]
        );
        q.options = options;
      } catch {
        // If question_options table doesn't have order_index
        try {
          const options: any[] = await query(
            "SELECT * FROM question_options WHERE question_id = ? ORDER BY id ASC",
            [q.id]
          );
          q.options = options;
        } catch {
          q.options = [];
        }
      }

      // Parse JSON options if stored as string (for old data)
      if (q.options.length === 0 && typeof q.options_raw === "string") {
        try {
          q.options = JSON.parse(q.options_raw);
        } catch {
          // keep empty
        }
      }
      // Also check if questions table has an 'options' column with JSON
      if (q.options.length === 0 && typeof q.options === "string") {
        try {
          const parsed = JSON.parse(q.options);
          q.options = parsed;
        } catch {
          // keep as-is
        }
      }

      // For students: remove correct answers to prevent cheating
      if (studentId) {
        delete q.correct_answer;
        delete q.explanation;
        if (Array.isArray(q.options)) {
          q.options = q.options.map((o: any) => ({
            id: o.id,
            option_text: o.option_text,
          }));
        }
      }
    }

    // Attach questions to assessment
    assessment.questions = questions;

    // Fetch student attempts if student_id provided
    let attempts: any[] = [];
    if (studentId) {
      try {
        attempts = await query(
          `SELECT id, attempt_number, score, max_score, percentage, points_earned, started_at, completed_at, time_spent_seconds, is_first_attempt FROM assessment_attempts WHERE assessment_id = ? AND student_id = ? ORDER BY started_at DESC`,
          [id, studentId]
        );
      } catch {
        attempts = [];
      }
    }

    return NextResponse.json({
      success: true,
      assessment,
      questions,
      attempts,
    });
  } catch (error) {
    console.error("Error fetching assessment:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch assessment", error: String(error) },
      { status: 500 }
    );
  }
}

// PUT /api/assessments/[id] — Update assessment
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // Handle is_published toggle
    if (body.is_published !== undefined) {
      try {
        await query(
          "UPDATE assessments SET is_published = ?, updated_at = NOW() WHERE id = ?",
          [body.is_published ? 1 : 0, id]
        );
      } catch {
        // Column might not exist — try without updated_at
        await query(
          "UPDATE assessments SET is_published = ? WHERE id = ?",
          [body.is_published ? 1 : 0, id]
        );
      }
      return NextResponse.json({ success: true });
    }

    const {
      course_id,
      module_id,
      title,
      description,
      assessment_type,
      time_limit_minutes,
      passing_score,
      max_attempts,
      position,
    } = body;

    const sql = `
      UPDATE assessments SET
        course_id = COALESCE(?, course_id),
        module_id = COALESCE(?, module_id),
        title = COALESCE(?, title),
        description = COALESCE(?, description),
        assessment_type = COALESCE(?, assessment_type),
        time_limit_minutes = COALESCE(?, time_limit_minutes),
        passing_score = COALESCE(?, passing_score),
        max_attempts = COALESCE(?, max_attempts),
        position = COALESCE(?, position),
        updated_at = NOW()
      WHERE id = ?
    `;
    const sqlParams = [
      course_id ?? null,
      module_id ?? null,
      title ?? null,
      description ?? null,
      assessment_type ?? null,
      time_limit_minutes ?? null,
      passing_score ?? null,
      max_attempts ?? null,
      position ?? null,
      id,
    ];

    const result: any = await query(sql, sqlParams);

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: "Assessment not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating assessment:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update assessment", error: String(error) },
      { status: 500 }
    );
  }
}

// DELETE /api/assessments/[id] — Delete assessment
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const result: any = await query(`DELETE FROM assessments WHERE id = ?`, [id]);

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: "Assessment not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting assessment:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete assessment" },
      { status: 500 }
    );
  }
}