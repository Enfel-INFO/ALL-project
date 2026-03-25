"use client";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MOCK_COURSES } from "@/dashboard/constants";

export default function CoursePage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const course = MOCK_COURSES.find(c => c.id === id);

  useEffect(() => {
    // Auto-redirect to first lesson
    if (course?.modules[0]?.lessons[0]) {
      router.replace(`/dashboard/course/${id}/lesson/${course.modules[0].lessons[0].id}`);
    }
  }, [course, id, router]);

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }}>
        <p style={{ color: "var(--txt)" }}>Course not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }}>
      <p style={{ color: "var(--txt-3)" }}>Loading lesson...</p>
    </div>
  );
}