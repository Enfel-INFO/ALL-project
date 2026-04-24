// src/app/dashboard/page.tsx
"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import StudentDashboard from "@/pages/StudentDashboard";
import TeacherDashboard from "@/pages/TeacherDashboard";
import { useUser } from "@/context/UserContext";
import { UserRole } from "@/types/dashboard";

export default function DashboardPage() {
  const { user, loading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    // غير مسجل → تسجيل الدخول
    if (!user) {
      router.replace("/login");
      return;
    }

    
  }, [user, loading, router]);

  // شاشة التحميل
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-4 border-indigo-500/30 border-t-indigo-500 animate-spin" />
      </div>
    );
  }

  if (!user) return null;

 

  if (user.role === UserRole.TEACHER) return <TeacherDashboard />;
  return <StudentDashboard />;
}