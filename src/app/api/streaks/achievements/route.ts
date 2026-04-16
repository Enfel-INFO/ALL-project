// src/app/api/streaks/achievements/route.ts
import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

// GET /api/streaks/achievements?user_id=123
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("user_id");
    if (!userId) {
      return NextResponse.json({ error: "user_id is required" }, { status: 400 });
    }

    // Fetch earned achievements
    const earned: any[] = await query(
      `SELECT ua.earned_at, a.id, a.slug, a.title, a.description, a.icon, a.category, a.tier, a.threshold, a.points_reward
       FROM user_achievements ua JOIN achievements a ON a.id = ua.achievement_id
       WHERE ua.student_id = ? ORDER BY ua.earned_at DESC`,
      [parseInt(userId)]
    );

    // Fetch all achievements
    const all: any[] = await query(
      "SELECT * FROM achievements ORDER BY category, tier, threshold"
    );

    // Mark which are earned
    const earnedSlugs = new Set(earned.map((e: any) => e.slug));
    const merged = all.map((a: any) => ({
      ...a,
      earned: earnedSlugs.has(a.slug),
      earned_at: earned.find((e: any) => e.slug === a.slug)?.earned_at || null,
    }));

    const totalPoints = earned.reduce((sum: number, e: any) => sum + (e.points_reward || 0), 0);

    return NextResponse.json({ success: true, earned, all: merged, total_points: totalPoints });
  } catch (error) {
    console.error("Error fetching achievements:", error);
    return NextResponse.json({ error: "Failed to fetch achievements" }, { status: 500 });
  }
}