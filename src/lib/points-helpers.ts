import { query } from "@/lib/db";

export interface PointsCalculation {
  basePoints: number;
  bonusPoints: number;
  totalPoints: number;
  reasons: { points: number; reason: string; description: string }[];
}

export function calculateQuizPoints(
  assessmentType: "module_quiz" | "course_final" | "practice",
  scorePercentage: number,
  isCourseCompleted: boolean = false
): PointsCalculation {
  const reasons: { points: number; reason: string; description: string }[] = [];
  let basePoints = 0;
  let bonusPoints = 0;

  if (assessmentType === "module_quiz") {
    basePoints = Math.round((scorePercentage / 100) * 10);
    reasons.push({
      points: basePoints,
      reason: "module_quiz",
      description: `Module quiz: ${scorePercentage.toFixed(1)}% x 10 = ${basePoints} points`,
    });
  } else if (assessmentType === "course_final") {
    basePoints = Math.round((scorePercentage / 100) * 50);
    reasons.push({
      points: basePoints,
      reason: "course_final",
      description: `Course final: ${scorePercentage.toFixed(1)}% x 50 = ${basePoints} points`,
    });
  }

  if (scorePercentage === 100 && assessmentType !== "practice") {
    bonusPoints += 10;
    reasons.push({
      points: 10,
      reason: "perfect_score",
      description: "Perfect score bonus: +10 points",
    });
  }

  if (isCourseCompleted) {
    bonusPoints += 20;
    reasons.push({
      points: 20,
      reason: "course_complete",
      description: "Course completion bonus: +20 points",
    });
  }

  return { basePoints, bonusPoints, totalPoints: basePoints + bonusPoints, reasons };
}

export async function awardPoints(
  studentId: number,
  points: number,
  reason: "module_quiz" | "course_final" | "perfect_score" | "course_complete" | "streak_bonus" | "achievement" | "other",
  description: string | null,
  referenceId: number | null = null
): Promise<void> {
  await query(
    `INSERT INTO point_transactions (student_id, points, reason, description, reference_id) VALUES (?, ?, ?, ?, ?)`,
    [studentId, points, reason, description, referenceId]
  );
}

export function needsRemedial(scorePercentage: number, attemptNumber: number): boolean {
  return attemptNumber === 1 && scorePercentage < 50;
}

export function hasPassedRemedial(scorePercentage: number): boolean {
  return scorePercentage >= 70;
}

export function getLevelForPoints(totalPoints: number): "beginner" | "intermediate" | "advanced" | "expert" {
  if (totalPoints >= 1000) return "expert";
  if (totalPoints >= 500) return "advanced";
  if (totalPoints >= 200) return "intermediate";
  return "beginner";
}

export async function isCourseCompleted(studentId: number, courseId: number): Promise<boolean> {
  const progress: any[] = await query(
    `SELECT percent FROM course_progress WHERE student_id = ? AND course_id = ?`,
    [String(studentId), String(courseId)]
  );
  if (progress.length === 0) return false;
  return progress[0].percent >= 100;
}