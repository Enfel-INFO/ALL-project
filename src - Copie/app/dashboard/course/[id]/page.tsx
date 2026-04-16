"use client";
// src/app/dashboard/course/[id]/page.tsx
// - Not enrolled          → /dashboard/courses  (enroll from there)
// - Enrolled, no progress → /dashboard/course/[id]/info  (first visit — show info page)
// - Enrolled + progress   → /dashboard/course/[id]/lesson/[lastLessonId]  (continue)

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useUser } from "@/context/UserContext";

export default function CoursePage() {
  const params   = useParams();
  const router   = useRouter();
  const { user } = useUser();
  const id       = params?.id as string;

  useEffect(() => {
    if (!id || !user?.id) return;

    fetch(`/api/courses/${id}?student_id=${user.id}`)
      .then(r => r.json())
      .then(data => {
        if (!data.success) { router.replace("/dashboard/courses"); return; }

        const isEnrolled   = data.course?.is_enrolled;
        // last_lesson_id can live on courseProgress OR directly on the course object
        const lastLessonId =
          data.courseProgress?.last_lesson_id ??
          data.course?.last_lesson_id ??
          null;

        if (!isEnrolled) {
          router.replace("/dashboard/courses");
          return;
        }

        if (lastLessonId) {
          // Has progress → continue where they left off
          router.replace(`/dashboard/course/${id}/lesson/${lastLessonId}`);
        } else {
          // Enrolled but never started → show the course info/welcome page
          router.replace(`/dashboard/course/${id}/info`);
        }
      })
      .catch(() => router.replace("/dashboard/courses"));
  }, [id, user?.id, router]);

  return (
    <div style={{
      height: "100vh", display: "flex",
      alignItems: "center", justifyContent: "center",
      background: "var(--bg-base)",
    }}>
      <div style={{
        width: 32, height: 32, borderRadius: "50%",
        border: "2px solid rgba(255,255,255,0.1)",
        borderTopColor: "#6366f1",
        animation: "spin 0.8s linear infinite",
      }} />
    </div>
  );
}