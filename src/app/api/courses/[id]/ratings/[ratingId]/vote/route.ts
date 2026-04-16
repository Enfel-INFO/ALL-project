import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAuth } from "@/lib/auth-helpers";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; ratingId: string }> }
) {
  try {
    const user = await requireAuth(request);
    const { id, ratingId } = await params;
    const courseId = parseInt(id, 10);
    const ratingIdNum = parseInt(ratingId, 10);

    const ratingCheck: any[] = await query(
      "SELECT id, student_id FROM course_reviews WHERE id = ? AND course_id = ?",
      [ratingIdNum, courseId]
    );
    if (ratingCheck.length === 0) {
      return NextResponse.json({ error: "Rating not found" }, { status: 404 });
    }

    if (ratingCheck[0].student_id === user.id) {
      return NextResponse.json({ error: "You cannot vote on your own review" }, { status: 400 });
    }

    const existingVote: any[] = await query(
      "SELECT id FROM review_votes WHERE rating_id = ? AND user_id = ?",
      [ratingIdNum, user.id]
    );

    if (existingVote.length > 0) {
      await query("DELETE FROM review_votes WHERE id = ?", [existingVote[0].id]);
      const newCount: any[] = await query(
        "SELECT COUNT(*) as count FROM review_votes WHERE rating_id = ?",
        [ratingIdNum]
      );
      await query("UPDATE course_reviews SET helpful_count = ? WHERE id = ?", [newCount[0].count, ratingIdNum]);
      return NextResponse.json({ voted: false, message: "Vote removed" });
    } else {
      await query(
        "INSERT INTO review_votes (rating_id, user_id, vote_type) VALUES (?, ?, 'helpful')",
        [ratingIdNum, user.id]
      );
      const newCount: any[] = await query(
        "SELECT COUNT(*) as count FROM review_votes WHERE rating_id = ?",
        [ratingIdNum]
      );
      await query("UPDATE course_reviews SET helpful_count = ? WHERE id = ?", [newCount[0].count, ratingIdNum]);
      return NextResponse.json({ voted: true, message: "Vote added" });
    }
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Error voting on review:", error);
    return NextResponse.json({ error: "Failed to vote on review" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; ratingId: string }> }
) {
  try {
    const user = await requireAuth(request);
    const { ratingId } = await params;
    const ratingIdNum = parseInt(ratingId, 10);

    await query("DELETE FROM review_votes WHERE rating_id = ? AND user_id = ?", [ratingIdNum, user.id]);

    const newCount: any[] = await query(
      "SELECT COUNT(*) as count FROM review_votes WHERE rating_id = ?",
      [ratingIdNum]
    );
    await query("UPDATE course_reviews SET helpful_count = ? WHERE id = ?", [newCount[0].count, ratingIdNum]);

    return NextResponse.json({ message: "Vote removed" });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Error removing vote:", error);
    return NextResponse.json({ error: "Failed to remove vote" }, { status: 500 });
  }
}