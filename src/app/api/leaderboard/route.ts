import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAuth } from "@/lib/auth-helpers";

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const { searchParams } = new URL(request.url);

    const type = searchParams.get("type") || "all_time";
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "15", 10);
    const offset = (page - 1) * limit;

    let leaderboard: any[];
    let totalCount: number;

    if (type === "weekly") {
      const countResult: any[] = await query(
        `SELECT COUNT(DISTINCT student_id) as total FROM point_transactions WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) AND points > 0`
      );
      totalCount = countResult[0]?.total ?? 0;

      leaderboard = await query(
        `SELECT pt.student_id, u.full_name as student_name, SUM(pt.points) as total_points, sp.level,
                ROW_NUMBER() OVER (ORDER BY SUM(pt.points) DESC) as rank
         FROM point_transactions pt JOIN users u ON u.id = pt.student_id LEFT JOIN student_points sp ON sp.student_id = pt.student_id
         WHERE pt.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) AND pt.points > 0
         GROUP BY pt.student_id, u.full_name, sp.level ORDER BY total_points DESC LIMIT ? OFFSET ?`,
        [limit, offset]
      );
    } else {
      const countResult: any[] = await query("SELECT COUNT(*) as total FROM student_points");
      totalCount = countResult[0]?.total ?? 0;

      leaderboard = await query(
        `SELECT sp.student_id, u.full_name as student_name, sp.total_points, sp.level,
                RANK() OVER (ORDER BY sp.total_points DESC) as rank
         FROM student_points sp JOIN users u ON u.id = sp.student_id
         ORDER BY sp.total_points DESC LIMIT ? OFFSET ?`,
        [limit, offset]
      );
    }

    let userRank: any = null;
    if (type === "weekly") {
      const userRankResult: any[] = await query(
        `SELECT * FROM (SELECT pt.student_id, SUM(pt.points) as total_points, RANK() OVER (ORDER BY SUM(pt.points) DESC) as rank
         FROM point_transactions pt WHERE pt.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) AND pt.points > 0 GROUP BY pt.student_id) ranked WHERE student_id = ?`,
        [user.id]
      );
      userRank = userRankResult[0] || null;
    } else {
      const userRankResult: any[] = await query(
        `SELECT * FROM (SELECT student_id, total_points, level, RANK() OVER (ORDER BY total_points DESC) as rank FROM student_points) ranked WHERE student_id = ?`,
        [user.id]
      );
      userRank = userRankResult[0] || null;
    }

    return NextResponse.json({
      leaderboard,
      user_rank: userRank,
      type,
      pagination: { page, limit, total: totalCount, pages: Math.ceil(totalCount / limit) },
    });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Error fetching leaderboard:", error);
    return NextResponse.json({ error: "Failed to fetch leaderboard" }, { status: 500 });
  }
}