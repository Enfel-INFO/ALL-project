import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

// GET /api/assessments/[id]/questions — List questions with options
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const assessmentId = parseInt(id, 10);

    if (isNaN(assessmentId)) {
      return NextResponse.json(
        { success: false, message: "Invalid assessment ID" },
        { status: 400 }
      );
    }

    // Verify assessment exists
    const assessmentCheck: any[] = await query(
      "SELECT id FROM assessments WHERE id = ?",
      [assessmentId]
    );
    if (assessmentCheck.length === 0) {
      return NextResponse.json(
        { success: false, message: "Assessment not found" },
        { status: 404 }
      );
    }

    // Get questions — try position, then order_index, then id
    let questions: any[];
    try {
      questions = await query(
        "SELECT * FROM questions WHERE assessment_id = ? ORDER BY position ASC, id ASC",
        [assessmentId]
      );
    } catch {
      try {
        questions = await query(
          "SELECT * FROM questions WHERE assessment_id = ? ORDER BY order_index ASC, id ASC",
          [assessmentId]
        );
      } catch {
        questions = await query(
          "SELECT * FROM questions WHERE assessment_id = ? ORDER BY id ASC",
          [assessmentId]
        );
      }
    }

    // Get options for each question
    for (const q of questions) {
      try {
        const options: any[] = await query(
          "SELECT * FROM question_options WHERE question_id = ? ORDER BY order_index ASC, id ASC",
          [q.id]
        );
        q.options = options;
      } catch {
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

      // If no options from question_options table, check if options stored as JSON in questions table
      if (q.options.length === 0 && typeof q.options === "string") {
        try {
          q.options = JSON.parse(q.options);
        } catch {
          // keep empty
        }
      }
    }

    return NextResponse.json({ success: true, questions });
  } catch (error) {
    console.error("Error fetching questions:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch questions", error: String(error) },
      { status: 500 }
    );
  }
}

// POST /api/assessments/[id]/questions — Add a question with options
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const assessmentId = parseInt(id, 10);

    if (isNaN(assessmentId)) {
      return NextResponse.json(
        { success: false, message: "Invalid assessment ID" },
        { status: 400 }
      );
    }

    // Verify assessment exists
    const assessmentCheck: any[] = await query(
      "SELECT * FROM assessments WHERE id = ?",
      [assessmentId]
    );
    if (assessmentCheck.length === 0) {
      return NextResponse.json(
        { success: false, message: "Assessment not found" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { question_text, question_type = "multiple_choice", points = 1, options } = body;

    // Validate required fields
    if (!question_text || question_text.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "Question text is required" },
        { status: 400 }
      );
    }

    // For multiple_choice, validate options
    if (question_type === "multiple_choice") {
      if (!options || !Array.isArray(options) || options.length < 2) {
        return NextResponse.json(
          { success: false, error: "Multiple choice questions must have at least 2 options" },
          { status: 400 }
        );
      }
      const correctCount = options.filter((o: any) => o.is_correct).length;
      if (correctCount !== 1) {
        return NextResponse.json(
          { success: false, error: "Multiple choice questions must have exactly 1 correct answer" },
          { status: 400 }
        );
      }
    }

    // For true/false, validate exactly 2 options with 1 correct
    if (question_type === "true_false") {
      if (!options || !Array.isArray(options) || options.length !== 2) {
        return NextResponse.json(
          { success: false, error: "True/False questions must have exactly 2 options" },
          { status: 400 }
        );
      }
      const correctCount = options.filter((o: any) => o.is_correct).length;
      if (correctCount !== 1) {
        return NextResponse.json(
          { success: false, error: "True/False questions must have exactly 1 correct answer" },
          { status: 400 }
        );
      }
    }

    // Get the next position/order_index
    let nextOrder = 0;
    try {
      const orderResult: any[] = await query(
        "SELECT COALESCE(MAX(position), -1) + 1 as next_order FROM questions WHERE assessment_id = ?",
        [assessmentId]
      );
      nextOrder = orderResult[0]?.next_order ?? 0;
    } catch {
      try {
        const orderResult: any[] = await query(
          "SELECT COALESCE(MAX(order_index), -1) + 1 as next_order FROM questions WHERE assessment_id = ?",
          [assessmentId]
        );
        nextOrder = orderResult[0]?.next_order ?? 0;
      } catch {
        nextOrder = 0;
      }
    }

    // Insert question — try with position first, then order_index, then without
    let questionResult: any;
    try {
      questionResult = await query(
        `INSERT INTO questions (assessment_id, question_text, question_type, points, position)
         VALUES (?, ?, ?, ?, ?)`,
        [assessmentId, question_text.trim(), question_type, points, nextOrder]
      );
    } catch {
      try {
        questionResult = await query(
          `INSERT INTO questions (assessment_id, question_text, question_type, points, order_index)
           VALUES (?, ?, ?, ?, ?)`,
          [assessmentId, question_text.trim(), question_type, points, nextOrder]
        );
      } catch {
        questionResult = await query(
          `INSERT INTO questions (assessment_id, question_text, question_type, points)
           VALUES (?, ?, ?, ?)`,
          [assessmentId, question_text.trim(), question_type, points]
        );
      }
    }

    const questionId = questionResult.insertId;

    // Insert options into question_options table
    if (options && Array.isArray(options)) {
      for (let i = 0; i < options.length; i++) {
        const opt = options[i];
        if (!opt.option_text || !opt.option_text.trim()) continue;
        try {
          await query(
            `INSERT INTO question_options (question_id, option_text, is_correct, order_index)
             VALUES (?, ?, ?, ?)`,
            [questionId, opt.option_text.trim(), opt.is_correct ? 1 : 0, i]
          );
        } catch {
          // Try without order_index column
          try {
            await query(
              `INSERT INTO question_options (question_id, option_text, is_correct)
               VALUES (?, ?, ?)`,
              [questionId, opt.option_text.trim(), opt.is_correct ? 1 : 0]
            );
          } catch (optErr) {
            console.error("Failed to insert option:", optErr);
          }
        }
      }
    }

    // Return the created question with options
    const newQuestion: any[] = await query(
      "SELECT * FROM questions WHERE id = ?",
      [questionId]
    );
    try {
      const newOptions: any[] = await query(
        "SELECT * FROM question_options WHERE question_id = ? ORDER BY order_index ASC, id ASC",
        [questionId]
      );
      newQuestion[0].options = newOptions;
    } catch {
      try {
        const newOptions: any[] = await query(
          "SELECT * FROM question_options WHERE question_id = ? ORDER BY id ASC",
          [questionId]
        );
        newQuestion[0].options = newOptions;
      } catch {
        newQuestion[0].options = [];
      }
    }

    return NextResponse.json({ success: true, question: newQuestion[0] }, { status: 201 });
  } catch (error) {
    console.error("Error creating question:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create question", error: String(error) },
      { status: 500 }
    );
  }
}