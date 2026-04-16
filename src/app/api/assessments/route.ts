import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

// GET /api/assessments — List assessments with optional filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get("course_id");
    const createdBy = searchParams.get("created_by");
    const teacherId = searchParams.get("teacherId"); // Support both param names
    const type = searchParams.get("type");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const offset = (page - 1) * limit;

    // Use teacherId if created_by not provided (fixes the mismatch)
    const effectiveCreatedBy = createdBy || teacherId;

    let whereConditions: string[] = ["1=1"];
    let params: any[] = [];

    if (courseId) {
      whereConditions.push("a.course_id = ?");
      params.push(courseId);
    }

    if (effectiveCreatedBy) {
      whereConditions.push("a.created_by = ?");
      params.push(effectiveCreatedBy);
    }

    if (type) {
      whereConditions.push("a.type = ?");
      params.push(type);
    }

    const whereClause = whereConditions.join(" AND ");

    // Get total count
    const countResult: any = await query(
      `SELECT COUNT(*) as total FROM assessments a WHERE ${whereClause}`,
      params
    );
    const total = countResult[0]?.total || 0;

    // Get assessments with course info
    const assessments: any = await query(
      `SELECT 
        a.id,
        a.title,
        a.description,
        a.type,
        a.course_id,
        a.time_limit,
        a.passing_score,
        a.max_attempts,
        a.is_published,
        a.created_by,
        a.created_at,
        a.updated_at,
        c.title as course_name,
        (SELECT COUNT(*) FROM questions q WHERE q.assessment_id = a.id) as question_count
      FROM assessments a
      LEFT JOIN courses c ON a.course_id = c.id
      WHERE ${whereClause}
      ORDER BY a.created_at DESC
      LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return NextResponse.json({
      success: true,
      assessments,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error("Error fetching assessments:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch assessments", details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/assessments — Create a new assessment
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      title,
      description,
      type,
      course_id,
      time_limit,
      passing_score,
      max_attempts,
      is_published,
      created_by,
    } = body;

    // Validate required fields — course_id is optional
    if (!title || !created_by) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: title, created_by" },
        { status: 400 }
      );
    }

    const result: any = await query(
      `INSERT INTO assessments (title, description, type, course_id, time_limit, passing_score, max_attempts, is_published, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        description || null,
        type || "module_quiz",
        course_id || null,
        time_limit || 30,
        passing_score || 50,
        max_attempts || 1,
        is_published ? 1 : 0,
        created_by,
      ]
    );

    return NextResponse.json(
      { success: true, id: result.insertId },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating assessment:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create assessment", details: error.message },
      { status: 500 }
    );
  }
}