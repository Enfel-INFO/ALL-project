// src/hooks/useCourseBuilder.ts
"use client";
import { useState, useEffect, useCallback } from 'react';
import { Course, CourseModule, CourseLesson, CourseFormData, ModuleFormData, LessonFormData } from '@/types/course';
import { ListeningCard, ListeningCardFormData } from '@/types/listeningCards';

// ── Teacher: manage their own courses ────────────────────────────────────────

export function useTeacherCourses(teacherId: string) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(false);

  const fetch_ = useCallback(async () => {
    if (!teacherId) return;
    setLoading(true);
    try {
      const res  = await fetch(`/api/courses?teacher_id=${teacherId}&status=all`);
      const data = await res.json();
      if (data.success) setCourses(data.courses);
    } finally { setLoading(false); }
  }, [teacherId]);

  useEffect(() => { fetch_(); }, [fetch_]);

  const createCourse = async (form: CourseFormData): Promise<string | null> => {
    const res  = await fetch('/api/courses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, teacher_id: teacherId,
        duration_hours: parseFloat(form.duration_hours) || null }),
    });
    const data = await res.json();
    if (data.success) { await fetch_(); return data.id; }
    return null;
  };

  const updateCourse = async (id: string, changes: Partial<CourseFormData>) => {
    await fetch(`/api/courses/${id}`, {
method: 'PUT', headers: { 'Content-Type': 'application/json' },      body: JSON.stringify(changes),
    });
    await fetch_();
  };

  const publishCourse = (id: string) => updateCourse(id, { status: 'published' } as any);
  const archiveCourse = (id: string) => updateCourse(id, { status: 'archived' } as any);
  const deleteCourse  = async (id: string) => {
    await fetch(`/api/courses/${id}`, { method: 'DELETE' });
    await fetch_();
  };

  return { courses, loading, refetch: fetch_, createCourse, updateCourse, publishCourse, archiveCourse, deleteCourse };
}

// ── Full course detail (with modules+lessons) ────────────────────────────────

export function useCourseDetail(courseId: string, studentId?: string) {
  const [course, setCourse]   = useState<Course | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  const fetch_ = useCallback(async () => {
    if (!courseId) return;
    setLoading(true);
    try {
      const params = studentId ? `?student_id=${studentId}` : '';
      const res  = await fetch(`/api/courses/${courseId}${params}`);
      const data = await res.json();
      if (data.success) setCourse(data.course);
      else setError(data.message);
    } catch { setError('Failed to load course'); }
    finally { setLoading(false); }
  }, [courseId, studentId]);

  useEffect(() => { fetch_(); }, [fetch_]);
  return { course, loading, error, refetch: fetch_ };
}

// ── Module builder ───────────────────────────────────────────────────────────

export function useModuleBuilder(courseId: string) {
  const [modules, setModules] = useState<CourseModule[]>([]);
  const [loading, setLoading] = useState(false);

  const fetch_ = useCallback(async () => {
    if (!courseId) return;
    setLoading(true);
    try {
      const res  = await fetch(`/api/courses/${courseId}/modules`);
      const data = await res.json();
      if (data.success) setModules(data.modules);
    } finally { setLoading(false); }
  }, [courseId]);

  useEffect(() => { fetch_(); }, [fetch_]);

  const addModule = async (form: ModuleFormData): Promise<string | null> => {
    const res  = await fetch(`/api/courses/${courseId}/modules`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, position: modules.length }),
    });
    const data = await res.json();
    if (data.success) { await fetch_(); return data.id; }
    return null;
  };

  return { modules, loading, refetch: fetch_, addModule };
}

// ── Lesson builder ───────────────────────────────────────────────────────────

export function useLessonBuilder(courseId: string, moduleId: string) {
  const [lessons, setLessons] = useState<CourseLesson[]>([]);
  const [loading, setLoading] = useState(false);

  const fetch_ = useCallback(async () => {
    if (!courseId || !moduleId) return;
    setLoading(true);
    try {
      const res  = await fetch(`/api/courses/${courseId}/modules/${moduleId}/lessons`);
      const data = await res.json();
      if (data.success) setLessons(data.lessons);
    } finally { setLoading(false); }
  }, [courseId, moduleId]);

  useEffect(() => { fetch_(); }, [fetch_]);

  const addLesson = async (form: LessonFormData): Promise<string | null> => {
  if (!courseId || !moduleId) {
    console.error("Add lesson failed: courseId or moduleId is missing", { courseId, moduleId });
    return null;
  }
  
  console.log("📤 Adding lesson with data:", { ...form, position: lessons.length });
  
  try {
    const res = await fetch(`/api/courses/${courseId}/modules/${moduleId}/lessons`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        ...form, 
        position: lessons.length,
        duration_minutes: parseInt(form.duration_minutes) || null 
      }),
    });
    
    console.log("📥 Response status:", res.status);
    
    const data = await res.json();
    console.log("📥 Response data:", data);
    
    if (data.success) { 
      await fetch_(); 
      return data.id; 
    }
    return null;
  } catch (err) {
    console.error("❌ Add lesson network error:", err);
    return null;
  }
};

  return { lessons, loading, refetch: fetch_, addLesson };
}

// ── Listening cards ──────────────────────────────────────────────────────────

export function useListeningCards(lessonId: string | null) {
  const [cards, setCards] = useState<ListeningCard[]>([]);
  const [loading, setLoading] = useState(false);

  const fetch_ = useCallback(async () => {
    if (!lessonId) return;
    setLoading(true);
    try {
      const res  = await fetch(`/api/listening-cards?lesson_id=${lessonId}`);
      const data = await res.json();
      if (data.cards) setCards(data.cards);
    } catch (err) {
      console.error("Fetch listening cards failed", err);
    } finally { setLoading(false); }
  }, [lessonId]);

  useEffect(() => { fetch_(); }, [fetch_]);

  const createCard = async (form: ListeningCardFormData): Promise<string | null> => {
    try {
      const res  = await fetch('/api/listening-cards', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.card?.id) {
        await fetch_();
        return data.card.id;
      }
      return null;
    } catch (err) {
      console.error("Create listening card failed", err);
      return null;
    }
  };

  return { cards, loading, refetch: fetch_, createCard };
}

// ── Student: enrolled courses with progress ───────────────────────────────────

export function useStudentCourses(studentId: string) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(false);

  const refreshCourses = useCallback(async () => {
    if (!studentId) return;
    const res  = await fetch(`/api/courses?student_id=${studentId}`);
    const data = await res.json();
    if (data.success) setCourses(data.courses);
  }, [studentId]);

  useEffect(() => {
    if (!studentId) return;
    setLoading(true);
    refreshCourses().finally(() => setLoading(false));
  }, [studentId, refreshCourses]);

  const enroll = async (courseId: string): Promise<string | null> => {
    const res  = await fetch(`/api/courses/${courseId}/enroll`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ student_id: studentId }),
    });
    const data = await res.json();

    await refreshCourses();

    if (data.success) return courseId;
    return null;
  };

  return { courses, loading, enroll };
}

// ── Progress updater ─────────────────────────────────────────────────────────

export function useProgress() {
  const updateProgress = async (params: {
    student_id: string;
    lesson_id: string;
    course_id: string;
    listening_done?: boolean;
    speaking_done?: boolean;
    listening_score?: number;
    speaking_score?: number;
  }) => {
    const res  = await fetch('/api/progress', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    return res.json();
  };

  return { updateProgress };
}