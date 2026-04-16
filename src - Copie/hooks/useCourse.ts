// src/hooks/useCourse.ts
"use client";
import { useEffect, useState } from "react";
import { DashboardCourse } from "../types/dashboard";

export function useCourse(courseId: string) {
  const [course, setCourse] = useState<DashboardCourse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  useEffect(() => {
    if (!courseId) return;
    setLoading(true);
    fetch(`/api/courses/${courseId}`)
      .then(r => r.json())
      .then(data => {
        if (data.success) setCourse(data.course);
        else setError(data.message);
      })
      .catch(() => setError("Failed to load course"))
      .finally(() => setLoading(false));
  }, [courseId]);

  return { course, loading, error };
}

export function useCourses() {
  const [courses, setCourses] = useState<DashboardCourse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/courses')
      .then(r => r.json())
      .then(data => { if (data.success) setCourses(data.courses); })
      .finally(() => setLoading(false));
  }, []);

  return { courses, loading };
}