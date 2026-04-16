// src/app/api/bookmarks/route.ts
import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAuth } from "@/lib/auth-helpers";

// GET /api/bookmarks?user_id=123&target_type=course
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("user_id");
    const targetType = searchParams.get("target_type");

    if (!userId) {
      return NextResponse.json({ error: "user_id is required" }, { status: 400 });
    }

    if (targetType === "course") {
      const bookmarks: any[] = await query(
        `SELECT b.*, c.title, c.thumbnail_url, c.level, c.description
         FROM bookmarks b JOIN courses c ON c.id = b.target_id
         WHERE b.user_id = ? AND b.target_type = 'course'
         ORDER BY b.created_at DESC`,
        [parseInt(userId)]
      );
      return NextResponse.json({ success: true, bookmarks });
    }

    if (targetType === "assessment") {
      const bookmarks: any[] = await query(
        `SELECT b.*, a.title, a.type as assessment_type, a.description
         FROM bookmarks b JOIN assessments a ON a.id = b.target_id
         WHERE b.user_id = ? AND b.target_type = 'assessment'
         ORDER BY b.created_at DESC`,
        [parseInt(userId)]
      );
      return NextResponse.json({ success: true, bookmarks });
    }

    const bookmarks: any[] = await query(
      "SELECT * FROM bookmarks WHERE user_id = ? ORDER BY created_at DESC",
      [parseInt(userId)]
    );
    return NextResponse.json({ success: true, bookmarks });
  } catch (error) {
    console.error("Error fetching bookmarks:", error);
    return NextResponse.json({ error: "Failed to fetch bookmarks" }, { status: 500 });
  }
}

// POST /api/bookmarks — add bookmark
export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const body = await request.json();
    const { target_type, target_id } = body;

    if (!target_type || !target_id) {
      return NextResponse.json({ error: "target_type and target_id are required" }, { status: 400 });
    }
    if (!["course", "lesson", "assessment"].includes(target_type)) {
      return NextResponse.json({ error: "target_type must be course, lesson, or assessment" }, { status: 400 });
    }

    await query(
      "INSERT IGNORE INTO bookmarks (user_id, target_type, target_id) VALUES (?, ?, ?)",
      [user.id, target_type, target_id]
    );

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Error adding bookmark:", error);
    return NextResponse.json({ error: "Failed to add bookmark" }, { status: 500 });
  }
}

// DELETE /api/bookmarks — remove bookmark
export async function DELETE(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const body = await request.json();
    const { target_type, target_id } = body;

    if (!target_type || !target_id) {
      return NextResponse.json({ error: "target_type and target_id are required" }, { status: 400 });
    }

    const result: any = await query(
      "DELETE FROM bookmarks WHERE user_id = ? AND target_type = ? AND target_id = ?",
      [user.id, target_type, target_id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json({ error: "Bookmark not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, removed: true });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Error removing bookmark:", error);
    return NextResponse.json({ error: "Failed to remove bookmark" }, { status: 500 });
  }
}