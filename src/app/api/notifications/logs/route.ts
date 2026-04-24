// src/app/api/notifications/logs/route.ts
import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET() {
  try {
    const logs = await query<any[]>(
      `SELECT nl.*, u.full_name, u.email
       FROM notification_logs nl
       LEFT JOIN users u ON nl.user_id = u.id
       ORDER BY nl.sent_at DESC
       LIMIT 50`
    );

    return NextResponse.json({ success: true, logs });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Failed to fetch logs" }, { status: 500 });
  }
}