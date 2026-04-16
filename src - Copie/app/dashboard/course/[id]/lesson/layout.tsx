"use client";
// src/app/dashboard/course/[id]/lesson/layout.tsx
import { GlassScene } from "@/components/glass/GlassScene";

export default function LessonLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <GlassScene />
      <div className="relative z-10 min-h-screen">{children}</div>
    </>
  );
}
