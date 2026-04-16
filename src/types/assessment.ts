export type AssessmentType = "module_quiz" | "course_final" | "practice";
export type QuestionType = "multiple_choice" | "true_false" | "short_answer";
export type AttemptStatus = "in_progress" | "completed" | "timed_out";
export type StudentLevel = "beginner" | "intermediate" | "advanced" | "expert";
export type PointReason = "module_quiz" | "course_final" | "perfect_score" | "course_complete" | "streak_bonus" | "achievement" | "other";

export interface Assessment {
  id: number;
  title: string;
  description: string | null;
  type: AssessmentType;
  course_id: number;
  module_id: number | null;
  time_limit: number | null;
  passing_score: number;
  max_attempts: number;
  is_published: boolean;
  created_by: number;
  created_at: string;
  updated_at: string;
  question_count?: number;
  course_name?: string;
  module_name?: string;
  creator_name?: string;
}

export interface Question {
  id: number;
  assessment_id: number;
  question_text: string;
  question_type: QuestionType;
  points: number;
  order_index: number;
  created_at: string;
  updated_at: string;
  options?: QuestionOption[];
}

export interface QuestionOption {
  id: number;
  question_id: number;
  option_text: string;
  is_correct: boolean;
  order_index: number;
}

export interface AssessmentAttempt {
  id: number;
  assessment_id: number;
  student_id: number;
  score: number | null;
  total_points: number | null;
  earned_points: number | null;
  started_at: string;
  completed_at: string | null;
  time_spent: number | null;
  attempt_number: number;
  status: AttemptStatus;
  needs_remedial: boolean;
  assessment_title?: string;
  student_name?: string;
}

export interface AttemptAnswer {
  id: number;
  attempt_id: number;
  question_id: number;
  selected_option_id: number | null;
  answer_text: string | null;
  is_correct: boolean | null;
  points_earned: number;
  answered_at: string;
  question_text?: string;
  question_type?: QuestionType;
  option_text?: string;
}

export interface StudentPoints {
  id: number;
  student_id: number;
  total_points: number;
  level: StudentLevel;
  updated_at: string;
  student_name?: string;
}

export interface PointTransaction {
  id: number;
  student_id: number;
  points: number;
  reason: PointReason;
  description: string | null;
  reference_id: number | null;
  created_at: string;
}

export interface CourseReview {
  id: number;
  course_id: number;
  student_id: number;
  rating: number;
  review_text: string | null;
  helpful_count: number;
  is_approved: boolean;
  created_at: string;
  updated_at: string;
  student_name?: string;
  user_voted?: boolean;
}

export interface ReviewVote {
  id: number;
  rating_id: number;
  user_id: number;
  vote_type: "helpful";
  created_at: string;
}

export interface LeaderboardEntry {
  student_id: number;
  student_name: string;
  total_points: number;
  level: StudentLevel;
  rank: number;
}

export interface SubmitQuizPayload {
  answers: {
    question_id: number;
    selected_option_id?: number;
    answer_text?: string;
  }[];
  time_spent: number;
}