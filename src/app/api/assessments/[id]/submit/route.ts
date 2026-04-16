import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireStudent } from "@/lib/auth-helpers";
import { calculateQuizPoints, awardPoints, needsRemedial, isCourseCompleted } from "@/lib/points-helpers";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireStudent(request);
    const { id } = await params;
    const assessmentId = parseInt(id, 10);

    const assessments: any[] = await query(
      `SELECT a.*, c.id as course_id_internal FROM assessments a JOIN courses c ON c.id = a.course_id WHERE a.id = ? AND a.is_published = 1`,
      [assessmentId]
    );

    if (assessments.length === 0) {
      return NextResponse.json({ error: "Assessment not found or not published" }, { status: 404 });
    }

    const assessment = assessments[0];

    const enrollmentCheck: any[] = await query(
      `SELECT id FROM enrollments WHERE student_id = ? AND course_id = ?`,
      [String(user.id), String(assessment.course_id)]
    );
    if (enrollmentCheck.length === 0) {
      return NextResponse.json({ error: "You must be enrolled in this course to take the assessment" }, { status: 403 });
    }

    const attemptCount: any[] = await query(
      `SELECT COUNT(*) as count FROM assessment_attempts WHERE assessment_id = ? AND student_id = ?`,
      [assessmentId, user.id]
    );
    const currentAttemptCount = attemptCount[0]?.count ?? 0;

    if (currentAttemptCount >= assessment.max_attempts) {
      return NextResponse.json(
        { error: `You have reached the maximum number of attempts (${assessment.max_attempts})` },
        { status: 400 }
      );
    }

    const inProgress: any[] = await query(
      `SELECT id FROM assessment_attempts WHERE assessment_id = ? AND student_id = ? AND status = 'in_progress'`,
      [assessmentId, user.id]
    );

    let attemptId: number;

    if (inProgress.length > 0) {
      attemptId = inProgress[0].id;
    } else {
      const attemptResult: any = await query(
        `INSERT INTO assessment_attempts (assessment_id, student_id, attempt_number, status) VALUES (?, ?, ?, 'in_progress')`,
        [assessmentId, user.id, currentAttemptCount + 1]
      );
      attemptId = attemptResult.insertId;
    }

    const body = await request.json();
    const { answers, time_spent } = body;

    if (!answers || !Array.isArray(answers) || answers.length === 0) {
      return NextResponse.json({ error: "Answers are required" }, { status: 400 });
    }

    const questions: any[] = await query(
      `SELECT q.*, 
        (SELECT JSON_ARRAYAGG(JSON_OBJECT('id', o.id, 'option_text', o.option_text, 'is_correct', o.is_correct, 'order_index', o.order_index))
         FROM question_options o WHERE o.question_id = q.id) as options_json
       FROM questions q WHERE q.assessment_id = ? ORDER BY q.order_index`,
      [assessmentId]
    );

    for (const q of questions) {
      try {
        q.options = q.options_json ? JSON.parse(q.options_json) : [];
      } catch {
        q.options = [];
      }
      delete q.options_json;
    }

    let totalPossiblePoints = 0;
    let totalEarnedPoints = 0;
    const gradedAnswers: any[] = [];

    for (const question of questions) {
      totalPossiblePoints += question.points;

      const studentAnswer = answers.find((a: any) => a.question_id === question.id);

      let isCorrect = false;
      let pointsEarned = 0;
      let selectedOptionId = null;
      let answerText = null;

      if (studentAnswer) {
        selectedOptionId = studentAnswer.selected_option_id || null;
        answerText = studentAnswer.answer_text || null;

        if (question.question_type === "multiple_choice" || question.question_type === "true_false") {
          const correctOption = question.options.find((o: any) => o.is_correct === 1 || o.is_correct === true);
          if (correctOption && selectedOptionId === correctOption.id) {
            isCorrect = true;
            pointsEarned = question.points;
          }
        } else if (question.question_type === "short_answer") {
          if (answerText && answerText.trim().length > 0) {
            const correctOptions = question.options.filter((o: any) => o.is_correct === 1 || o.is_correct === true);
            if (correctOptions.length > 0) {
              const isMatch = correctOptions.some(
                (o: any) => o.option_text.trim().toLowerCase() === answerText.trim().toLowerCase()
              );
              if (isMatch) {
                isCorrect = true;
                pointsEarned = question.points;
              }
            }
          }
        }

        totalEarnedPoints += pointsEarned;
      }

      gradedAnswers.push({
        attempt_id: attemptId,
        question_id: question.id,
        selected_option_id: selectedOptionId,
        answer_text: answerText,
        is_correct: isCorrect,
        points_earned: pointsEarned,
      });
    }

    for (const answer of gradedAnswers) {
      await query(
        `INSERT INTO attempt_answers (attempt_id, question_id, selected_option_id, answer_text, is_correct, points_earned) VALUES (?, ?, ?, ?, ?, ?)`,
        [answer.attempt_id, answer.question_id, answer.selected_option_id, answer.answer_text, answer.is_correct ? 1 : 0, answer.points_earned]
      );
    }

    const scorePercentage = totalPossiblePoints > 0
      ? Math.round((totalEarnedPoints / totalPossiblePoints) * 100 * 100) / 100
      : 0;

    const attemptNumber = currentAttemptCount + 1;
    const shouldFlagRemedial = needsRemedial(scorePercentage, attemptNumber);

    await query(
      `UPDATE assessment_attempts SET score = ?, total_points = ?, earned_points = ?, completed_at = NOW(), time_spent = ?, status = 'completed', needs_remedial = ? WHERE id = ?`,
      [scorePercentage, totalPossiblePoints, totalEarnedPoints, time_spent || null, shouldFlagRemedial ? 1 : 0, attemptId]
    );

    const previousCompletedAttempts: any[] = await query(
      `SELECT id FROM assessment_attempts WHERE assessment_id = ? AND student_id = ? AND status = 'completed' AND id != ?`,
      [assessmentId, user.id, attemptId]
    );

    if (previousCompletedAttempts.length === 0 && assessment.type !== "practice") {
      const courseComplete = await isCourseCompleted(user.id, assessment.course_id);
      const pointsCalc = calculateQuizPoints(assessment.type, scorePercentage, courseComplete);

      for (const reason of pointsCalc.reasons) {
        await awardPoints(user.id, reason.points, reason.reason as any, reason.description, attemptId);
      }
    }

    if (shouldFlagRemedial) {
      await query(
        `INSERT INTO student_remedial_status (student_id, course_id, triggered_by_attempt_id, status) VALUES (?, ?, ?, 'active') ON DUPLICATE KEY UPDATE status = 'active', triggered_by_attempt_id = ?, completed_at = NULL`,
        [user.id, assessment.course_id, attemptId, attemptId]
      );
    } else if (scorePercentage >= 70) {
      await query(
        `UPDATE student_remedial_status SET status = 'completed', completed_at = NOW() WHERE student_id = ? AND course_id = ? AND status = 'active'`,
        [user.id, assessment.course_id]
      );
    }

    const resultAnswers = gradedAnswers.map((a) => ({
      question_id: a.question_id,
      is_correct: a.is_correct,
      points_earned: a.points_earned,
    }));

    const questionResults = questions.map((q) => ({
      id: q.id,
      question_text: q.question_text,
      question_type: q.question_type,
      points: q.points,
      options: q.options.map((o: any) => ({ id: o.id, option_text: o.option_text, is_correct: undefined })),
    }));

    return NextResponse.json({
      attempt: {
        id: attemptId,
        score: scorePercentage,
        total_points: totalPossiblePoints,
        earned_points: totalEarnedPoints,
        attempt_number: attemptNumber,
        needs_remedial: shouldFlagRemedial,
        passed: scorePercentage >= assessment.passing_score,
        time_spent: time_spent || null,
      },
      questions: questionResults,
      answers: resultAnswers,
    });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error.message.startsWith("Forbidden")) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    console.error("Error submitting assessment:", error);
    return NextResponse.json({ error: "Failed to submit assessment" }, { status: 500 });
  }
}