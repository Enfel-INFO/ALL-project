import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAuth } from "@/lib/auth-helpers";

// GET /api/notifications — List notifications for a user with pagination and unread count
export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const { searchParams } = new URL(request.url);

    const userIdParam = searchParams.get("user_id");
    if (!userIdParam) {
      return NextResponse.json(
        { error: "user_id is required" },
        { status: 400 }
      );
    }

    const userId = parseInt(userIdParam, 10);
    if (isNaN(userId)) {
      return NextResponse.json(
        { error: "Invalid user_id" },
        { status: 400 }
      );
    }

    if (user.role !== "admin" && userId !== user.id) {
      return NextResponse.json(
        { error: "You can only view your own notifications" },
        { status: 403 }
      );
    }

    const page = Math.max(parseInt(searchParams.get("page") || "1", 10), 1);
    const limit = Math.max(parseInt(searchParams.get("limit") || "20", 10), 1);
    const offset = (page - 1) * limit;

    const notifications: any[] = await query(
      "SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?",
      [userId, limit, offset]
    );

    const unreadResult: any[] = await query(
      "SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0",
      [userId]
    );
    const unread_count = unreadResult[0]?.count ?? 0;

    const totalResult: any[] = await query(
      "SELECT COUNT(*) as total FROM notifications WHERE user_id = ?",
      [userId]
    );
    const total = totalResult[0]?.total ?? 0;

    return NextResponse.json({
      success: true,
      notifications,
      unread_count,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Error fetching notifications:", error);
    return NextResponse.json(
      { error: "Failed to fetch notifications" },
      { status: 500 }
    );
  }
}

// POST /api/notifications — Create a notification
export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const body = await request.json();

    const { user_id, type, title, message, reference_id, reference_type } = body;

    if (!user_id || !type || !title) {
      return NextResponse.json(
        { error: "Missing required fields: user_id, type, title" },
        { status: 400 }
      );
    }

    const targetUserId = parseInt(String(user_id), 10);
    if (isNaN(targetUserId)) {
      return NextResponse.json(
        { error: "Invalid user_id" },
        { status: 400 }
      );
    }

    if (user.role !== "admin" && user.role !== "teacher" && targetUserId !== user.id) {
      return NextResponse.json(
        { error: "You cannot create notifications for other users" },
        { status: 403 }
      );
    }

    const targetUser: any[] = await query(
      "SELECT id FROM users WHERE id = ?",
      [targetUserId]
    );
    if (targetUser.length === 0) {
      return NextResponse.json(
        { error: "Target user not found" },
        { status: 404 }
      );
    }

    const result: any = await query(
      `INSERT INTO notifications (user_id, type, title, message, reference_id, reference_type, is_read, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 0, NOW())`,
      [
        targetUserId,
        type,
        title,
        message ?? null,
        reference_id ?? null,
        reference_type ?? null,
      ]
    );

    return NextResponse.json({
      success: true,
      notification_id: result.insertId,
    });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Error creating notification:", error);
    return NextResponse.json(
      { error: "Failed to create notification" },
      { status: 500 }
    );
  }
}

// PUT /api/notifications — Mark notification(s) as read
export async function PUT(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const body = await request.json();

    const { user_id, notification_id } = body;

    if (!user_id) {
      return NextResponse.json(
        { error: "user_id is required" },
        { status: 400 }
      );
    }

    const targetUserId = parseInt(String(user_id), 10);
    if (isNaN(targetUserId)) {
      return NextResponse.json(
        { error: "Invalid user_id" },
        { status: 400 }
      );
    }

    if (user.role !== "admin" && targetUserId !== user.id) {
      return NextResponse.json(
        { error: "You can only mark your own notifications as read" },
        { status: 403 }
      );
    }

    let updated = 0;

    if (notification_id) {
      const notifId = parseInt(String(notification_id), 10);
      if (isNaN(notifId)) {
        return NextResponse.json(
          { error: "Invalid notification_id" },
          { status: 400 }
        );
      }

      const result: any = await query(
        "UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ? AND is_read = 0",
        [notifId, targetUserId]
      );
      updated = result.affectedRows;
    } else {
      const result: any = await query(
        "UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0",
        [targetUserId]
      );
      updated = result.affectedRows;
    }

    return NextResponse.json({
      success: true,
      updated,
    });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Error marking notifications as read:", error);
    return NextResponse.json(
      { error: "Failed to mark notifications as read" },
      { status: 500 }
    );
  }
}

// DELETE /api/notifications — Delete a notification
export async function DELETE(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const body = await request.json();
    const { user_id, notification_id } = body;

    if (!user_id || !notification_id) {
      return NextResponse.json(
        { error: "user_id and notification_id are required" },
        { status: 400 }
      );
    }

    const targetUserId = parseInt(String(user_id), 10);
    const notifId = parseInt(String(notification_id), 10);

    if (isNaN(targetUserId)) {
      return NextResponse.json(
        { error: "Invalid user_id" },
        { status: 400 }
      );
    }
    if (isNaN(notifId)) {
      return NextResponse.json(
        { error: "Invalid notification_id" },
        { status: 400 }
      );
    }

    if (user.role !== "admin" && targetUserId !== user.id) {
      return NextResponse.json(
        { error: "You can only delete your own notifications" },
        { status: 403 }
      );
    }

    const result: any = await query(
      "DELETE FROM notifications WHERE id = ? AND user_id = ?",
      [notifId, targetUserId]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: "Notification not found or does not belong to this user" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
    });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Error deleting notification:", error);
    return NextResponse.json(
      { error: "Failed to delete notification" },
      { status: 500 }
    );
  }
}