import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAuth, requireStudent } from "@/lib/auth-helpers";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth(request);
    const { id } = await params;
    const courseId = parseInt(id, 10);

    const { searchParams } = new URL(request.url);
    const sortBy = searchParams.get("sort") || "recent";
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);
    const offset = (page - 1) * limit;

    const courseCheck: any[] = await query("SELECT id FROM courses WHERE id = ?", [courseId]);
    if (courseCheck.length === 0) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const stats: any[] = await query(
      `SELECT
        COUNT(*) as total_ratings,
        AVG(rating) as average_rating,
        SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END) as five_star,
        SUM(CASE WHEN rating = 4 THEN 1 ELSE 0 END) as four_star,
        SUM(CASE WHEN rating = 3 THEN 1 ELSE 0 END) as three_star,
        SUM(CASE WHEN rating = 2 THEN 1 ELSE 0 END) as two_star,
        SUM(CASE WHEN rating = 1 THEN 1 ELSE 0 END) as one_star
       FROM course_reviews WHERE course_id = ?`,
      [courseId]
    );

    let orderClause = "cr.created_at DESC";
    switch (sortBy) {
      case "highest": orderClause = "cr.rating DESC, cr.created_at DESC"; break;
      case "lowest": orderClause = "cr.rating ASC, cr.created_at DESC"; break;
      case "helpful": orderClause = "cr.helpful_count DESC, cr.created_at DESC"; break;
    }

    const ratings: any[] = await query(
      `SELECT cr.*, u.full_name as student_name,
        (SELECT COUNT(*) FROM review_votes rv WHERE rv.rating_id = cr.id) as vote_count,
        (SELECT COUNT(*) FROM review_votes rv WHERE rv.rating_id = cr.id AND rv.user_id = ?) as user_voted
       FROM course_reviews cr JOIN users u ON u.id = cr.student_id
       WHERE cr.course_id = ? ORDER BY ${orderClause} LIMIT ? OFFSET ?`,
      [user.id, courseId, limit, offset]
    );

    for (const rating of ratings) {
      rating.user_voted = rating.user_voted > 0;
      rating.helpful_count = rating.helpful_count ?? 0;
    }

    const userRating: any[] = await query(
      "SELECT * FROM course_reviews WHERE course_id = ? AND student_id = ?",
      [courseId, user.id]
    );

    return NextResponse.json({
      stats: stats[0] || { total_ratings: 0, average_rating: 0 },
      ratings,
      user_rating: userRating.length > 0 ? userRating[0] : null,
      pagination: {
        page, limit,
        total: stats[0]?.total_ratings ?? 0,
        pages: Math.ceil((stats[0]?.total_ratings ?? 0) / limit),
      },
    });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Error fetching ratings:", error);
    return NextResponse.json({ error: "Failed to fetch ratings" }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireStudent(request);
    const { id } = await params;
    const courseId = parseInt(id, 10);

    const body = await request.json();
    const { rating, review_text } = body;

    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Rating must be between 1 and 5" }, { status: 400 });
    }

    const courseCheck: any[] = await query("SELECT id FROM courses WHERE id = ?", [courseId]);
    if (courseCheck.length === 0) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const enrollmentCheck: any[] = await query(
      "SELECT id FROM enrollments WHERE student_id = ? AND course_id = ?",
      [String(user.id), String(courseId)]
    );
    if (enrollmentCheck.length === 0) {
      return NextResponse.json({ error: "You must be enrolled in this course to rate it" }, { status: 403 });
    }

    const existing: any[] = await query(
      "SELECT id FROM course_reviews WHERE course_id = ? AND student_id = ?",
      [courseId, user.id]
    );

    let reviewId: number;

    if (existing.length > 0) {
      reviewId = existing[0].id;
      await query(
        `UPDATE course_reviews SET rating = ?, review_text = ? WHERE id = ?`,
        [rating, review_text || null, reviewId]
      );
    } else {
      const result: any = await query(
        `INSERT INTO course_reviews (course_id, student_id, rating, review_text) VALUES (?, ?, ?, ?)`,
        [courseId, user.id, rating, review_text || null]
      );
      reviewId = result.insertId;
    }

    await query(
      `UPDATE courses SET
        average_rating = (SELECT AVG(rating) FROM course_reviews WHERE course_id = ?),
        rating_count = (SELECT COUNT(*) FROM course_reviews WHERE course_id = ?),
        rating = (SELECT AVG(rating) FROM course_reviews WHERE course_id = ?)
       WHERE id = ?`,
      [courseId, courseId, courseId, courseId]
    );

    const newReview: any[] = await query("SELECT * FROM course_reviews WHERE id = ?", [reviewId]);

    return NextResponse.json({ rating: newReview[0], is_update: existing.length > 0 });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error.message.startsWith("Forbidden")) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    console.error("Error creating rating:", error);
    return NextResponse.json({ error: "Failed to create rating" }, { status: 500 });
  }
}