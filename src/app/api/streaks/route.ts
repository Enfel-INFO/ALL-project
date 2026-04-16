// src/app/api/streaks/route.ts
import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireStudent } from "@/lib/auth-helpers";
import { awardPoints } from "@/lib/points-helpers";

// GET /api/streaks?user_id=123
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("user_id");
    if (!userId) {
      return NextResponse.json({ error: "user_id is required" }, { status: 400 });
    }

    const streakRows: any[] = await query(
      "SELECT * FROM streaks WHERE student_id = ?",
      [parseInt(userId)]
    );
    const streak = streakRows[0] || { current_streak: 0, longest_streak: 0, last_activity_date: null };

    const activityLog: any[] = await query(
      "SELECT activity_date, COUNT(*) as cnt FROM streak_logs WHERE student_id = ? AND activity_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) GROUP BY activity_date ORDER BY activity_date",
      [parseInt(userId)]
    );

    return NextResponse.json({ success: true, streak, activity_log: activityLog });
  } catch (error) {
    console.error("Error fetching streak:", error);
    return NextResponse.json({ error: "Failed to fetch streak" }, { status: 500 });
  }
}

// POST /api/streaks — record activity and update streak
export async function POST(request: NextRequest) {
  try {
    const user = await requireStudent(request);
    const body = await request.json();
    const { activity_type, reference_id } = body;

    if (!activity_type) {
      return NextResponse.json({ error: "activity_type is required" }, { status: 400 });
    }

    const today = new Date().toISOString().split("T")[0];
    const newAchievements: any[] = [];

    // Insert activity log (IGNORE duplicates)
    await query(
      "INSERT IGNORE INTO streak_logs (student_id, activity_date, activity_type, reference_id) VALUES (?, ?, ?, ?)",
      [user.id, today, activity_type, reference_id || null]
    );

    // Get or create streak row
    const existing: any[] = await query(
      "SELECT * FROM streaks WHERE student_id = ?",
      [user.id]
    );

    if (existing.length === 0) {
      await query(
        "INSERT INTO streaks (student_id, current_streak, longest_streak, last_activity_date) VALUES (?, 1, 1, ?)",
        [user.id, today]
      );
    } else {
      const streak = existing[0];
      const lastDate = streak.last_activity_date
        ? new Date(streak.last_activity_date).toISOString().split("T")[0]
        : null;

      if (lastDate === today) {
        // Already active today, no streak change
      } else {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split("T")[0];

        let newCurrent: number;
        if (lastDate === yesterdayStr) {
          newCurrent = streak.current_streak + 1;
        } else {
          newCurrent = 1;
        }

        const newLongest = Math.max(streak.longest_streak, newCurrent);

        await query(
          "UPDATE streaks SET current_streak = ?, longest_streak = ?, last_activity_date = ? WHERE student_id = ?",
          [newCurrent, newLongest, today, user.id]
        );

        // Award streak bonus points
        if (newCurrent === 7) {
          await awardPoints(user.id, 5, "streak_bonus", "7-day streak bonus!", null);
        } else if (newCurrent === 30) {
          await awardPoints(user.id, 20, "streak_bonus", "30-day streak bonus!", null);
        } else if (newCurrent === 3) {
          await awardPoints(user.id, 3, "streak_bonus", "3-day streak bonus!", null);
        }
      }
    }

    // Check for new achievements
    const streakRow: any[] = await query("SELECT * FROM streaks WHERE student_id = ?", [user.id]);
    const currentStreak = streakRow[0]?.current_streak ?? 0;

    const streakAchievements = [
      { slug: "streak-3", threshold: 3 },
      { slug: "streak-7", threshold: 7 },
      { slug: "streak-30", threshold: 30 },
    ];

    for (const sa of streakAchievements) {
      if (currentStreak >= sa.threshold) {
        const already: any[] = await query(
          "SELECT ua.id FROM user_achievements ua JOIN achievements a ON a.id = ua.achievement_id WHERE ua.student_id = ? AND a.slug = ?",
          [user.id, sa.slug]
        );
        if (already.length === 0) {
          const ach: any[] = await query("SELECT id, title, points_reward FROM achievements WHERE slug = ?", [sa.slug]);
          if (ach.length > 0) {
            await query("INSERT INTO user_achievements (student_id, achievement_id) VALUES (?, ?)", [user.id, ach[0].id]);
            if (ach[0].points_reward > 0) {
              await awardPoints(user.id, ach[0].points_reward, "achievement", `Achievement: ${ach[0].title}`, null);
            }
            await query(
              "INSERT INTO notifications (user_id, type, title, message) VALUES (?, 'achievement', ?, ?)",
              [user.id, "Achievement Unlocked!", `You earned the "${ach[0].title}" achievement!`]
            );
            newAchievements.push(ach[0]);
          }
        }
      }
    }

    const finalStreak: any[] = await query("SELECT * FROM streaks WHERE student_id = ?", [user.id]);

    return NextResponse.json({
      success: true,
      streak: finalStreak[0],
      new_achievements: newAchievements,
    });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error.message.startsWith("Forbidden")) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    console.error("Error updating streak:", error);
    return NextResponse.json({ error: "Failed to update streak" }, { status: 500 });
  }
}