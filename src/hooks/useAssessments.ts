"use client";

import { useState, useCallback, useEffect } from "react";
import { useUser } from "@/context/UserContext";

export interface Assessment {
  id: number;
  title: string;
  description: string | null;
  type: "module_quiz" | "course_final" | "practice";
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
}

export interface Question {
  id: number;
  assessment_id: number;
  question_text: string;
  question_type: "multiple_choice" | "true_false" | "short_answer";
  points: number;
  order_index: number;
  options?: QuestionOption[];
}

export interface QuestionOption {
  id: number;
  question_id: number;
  option_text: string;
  is_correct: boolean;
  order_index: number;
}

export interface AttemptResult {
  id: number;
  score: number;
  total_points: number;
  earned_points: number;
  attempt_number: number;
  needs_remedial: boolean;
  passed: boolean;
  time_spent: number | null;
}

export interface LeaderboardEntry {
  student_id: number;
  student_name: string;
  total_points: number;
  level: string;
  rank: number;
}

export interface PointsData {
  student_id: number;
  total_points: number;
  level: string;
  student_name?: string;
}

function getAuthParams(user: any): string {
  if (!user) return "";
  return `user_id=${user.id}`;
}

export function useAssessments(filters?: { course_id?: number; module_id?: number; type?: string }) {
  const { user } = useUser();
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAssessments = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const params = new URLSearchParams(getAuthParams(user));
      if (filters?.course_id) params.set("course_id", String(filters.course_id));
      if (filters?.module_id) params.set("module_id", String(filters.module_id));
      if (filters?.type) params.set("type", filters.type);
      const res = await fetch(`/api/assessments?${params}`);
      const data = await res.json();
      setAssessments(data.assessments || []);
    } catch (err) {
      console.error("Error fetching assessments:", err);
    } finally {
      setLoading(false);
    }
  }, [user, filters?.course_id, filters?.module_id, filters?.type]);

  useEffect(() => { fetchAssessments(); }, [fetchAssessments]);

  const createAssessment = useCallback(async (assessmentData: any) => {
    if (!user) return null;
    try {
      const res = await fetch(`/api/assessments?${getAuthParams(user)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...assessmentData, user_id: user.id }),
      });
      const data = await res.json();
      if (res.ok) { fetchAssessments(); return data.assessment; }
      return null;
    } catch (err) { console.error(err); return null; }
  }, [user, fetchAssessments]);

  return { assessments, loading, refetch: fetchAssessments, createAssessment };
}

export function useAssessmentDetail(assessmentId: number | null) {
  const { user } = useUser();
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDetail = useCallback(async () => {
    if (!user || !assessmentId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/assessments/${assessmentId}?${getAuthParams(user)}`);
      const data = await res.json();
      setAssessment(data.assessment || null);
      setQuestions(data.assessment?.questions || []);
    } catch (err) {
      console.error("Error fetching assessment detail:", err);
    } finally {
      setLoading(false);
    }
  }, [user, assessmentId]);

  useEffect(() => { fetchDetail(); }, [fetchDetail]);

  const updateAssessment = useCallback(async (updateData: any) => {
    if (!user || !assessmentId) return null;
    try {
      const res = await fetch(`/api/assessments/${assessmentId}?${getAuthParams(user)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...updateData, user_id: user.id }),
      });
      const data = await res.json();
      if (res.ok) { fetchDetail(); return data.assessment; }
      return null;
    } catch (err) { console.error(err); return null; }
  }, [user, assessmentId, fetchDetail]);

  const deleteAssessment = useCallback(async () => {
    if (!user || !assessmentId) return false;
    try {
      const res = await fetch(`/api/assessments/${assessmentId}?${getAuthParams(user)}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: user.id }),
      });
      return res.ok;
    } catch (err) { console.error(err); return false; }
  }, [user, assessmentId]);

  const addQuestion = useCallback(async (questionData: any) => {
    if (!user || !assessmentId) return null;
    try {
      const res = await fetch(`/api/assessments/${assessmentId}/questions?${getAuthParams(user)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...questionData, user_id: user.id }),
      });
      const data = await res.json();
      if (res.ok) { fetchDetail(); return data.question; }
      return null;
    } catch (err) { console.error(err); return null; }
  }, [user, assessmentId, fetchDetail]);

  const updateQuestion = useCallback(async (questionId: number, questionData: any) => {
    if (!user || !assessmentId) return null;
    try {
      const res = await fetch(`/api/assessments/${assessmentId}/questions/${questionId}?${getAuthParams(user)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...questionData, user_id: user.id }),
      });
      const data = await res.json();
      if (res.ok) { fetchDetail(); return data.question; }
      return null;
    } catch (err) { console.error(err); return null; }
  }, [user, assessmentId]);

  const deleteQuestion = useCallback(async (questionId: number) => {
    if (!user || !assessmentId) return false;
    try {
      const res = await fetch(`/api/assessments/${assessmentId}/questions/${questionId}?${getAuthParams(user)}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: user.id }),
      });
      if (res.ok) { fetchDetail(); return true; }
      return false;
    } catch (err) { console.error(err); return false; }
  }, [user, assessmentId, fetchDetail]);

  return {
    assessment, questions, loading, refetch: fetchDetail,
    updateAssessment, deleteAssessment, addQuestion, updateQuestion, deleteQuestion,
  };
}

export function useQuizSubmit(assessmentId: number | null) {
  const { user } = useUser();
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submitQuiz = useCallback(async (answers: { question_id: number; selected_option_id?: number; answer_text?: string }[], timeSpent: number) => {
    if (!user || !assessmentId) return null;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/assessments/${assessmentId}/submit?${getAuthParams(user)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers, time_spent: timeSpent, user_id: user.id }),
      });
      const data = await res.json();
      if (res.ok) { setResult(data.attempt); return data; }
      else { setError(data.error || "Failed to submit quiz"); return null; }
    } catch (err) { setError("Failed to submit quiz"); return null; }
    finally { setSubmitting(false); }
  }, [user, assessmentId]);

  return { submitQuiz, submitting, result, error };
}

export function usePoints(studentId?: number) {
  const { user } = useUser();
  const [pointsData, setPointsData] = useState<PointsData | null>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [levelProgress, setLevelProgress] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchPoints = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const targetId = studentId || user.id;
      const res = await fetch(`/api/points?student_id=${targetId}&${getAuthParams(user)}`);
      const data = await res.json();
      setPointsData(data.points || null);
      setTransactions(data.transactions || []);
      setLevelProgress(data.level_progress || null);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [user, studentId]);

  useEffect(() => { fetchPoints(); }, [fetchPoints]);

  return { pointsData, transactions, levelProgress, loading, refetch: fetchPoints };
}

export function useLeaderboard(type: "all_time" | "weekly" = "all_time") {
  const { user } = useUser();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [userRank, setUserRank] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchLeaderboard = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/leaderboard?type=${type}&${getAuthParams(user)}`);
      const data = await res.json();
      setLeaderboard(data.leaderboard || []);
      setUserRank(data.user_rank || null);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [user, type]);

  useEffect(() => { fetchLeaderboard(); }, [fetchLeaderboard]);

  return { leaderboard, userRank, loading, refetch: fetchLeaderboard };
}

export function useCourseRatings(courseId: number | null) {
  const { user } = useUser();
  const [ratings, setRatings] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [userRating, setUserRating] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchRatings = useCallback(async () => {
    if (!user || !courseId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/courses/${courseId}/ratings?${getAuthParams(user)}`);
      const data = await res.json();
      setRatings(data.ratings || []);
      setStats(data.stats || null);
      setUserRating(data.user_rating || null);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [user, courseId]);

  useEffect(() => { fetchRatings(); }, [fetchRatings]);

  const submitRating = useCallback(async (rating: number, reviewText?: string) => {
    if (!user || !courseId) return null;
    try {
      const res = await fetch(`/api/courses/${courseId}/ratings?${getAuthParams(user)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, review_text: reviewText, user_id: user.id }),
      });
      const data = await res.json();
      if (res.ok) { fetchRatings(); return data; }
      return null;
    } catch (err) { console.error(err); return null; }
  }, [user, courseId, fetchRatings]);

  const toggleVote = useCallback(async (ratingId: number) => {
    if (!user || !courseId) return null;
    try {
      const res = await fetch(`/api/courses/${courseId}/ratings/${ratingId}/vote?${getAuthParams(user)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: user.id }),
      });
      const data = await res.json();
      if (res.ok) { fetchRatings(); return data; }
      return null;
    } catch (err) { console.error(err); return null; }
  }, [user, courseId, fetchRatings]);

  return { ratings, stats, userRating, loading, submitRating, toggleVote, refetch: fetchRatings };
}