"use client";
// src/components/TeacherProfile.tsx
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Course {
  id: number;
  title: string;
  difficulty_level: string;
  enrollment_count: number;
  average_rating: number;
  is_published: boolean;
  thumbnail_url: string | null;
}

interface TeacherData {
  id: number;
  full_name: string;
  email: string;
  bio: string | null;
  profile_picture: string | null;
}

export default function TeacherProfile() {
  const router = useRouter();
  const [teacher, setTeacher] = useState<TeacherData | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) { router.push("/login"); return; }
    const user = JSON.parse(stored);
    if (user.role !== "teacher") { router.push("/dashboard"); return; }
    setTeacher({
      id: user.userId,
      full_name: user.fullName,
      email: user.email,
      bio: user.bio,
      profile_picture: user.profilePicture,
    });

    fetch(`/api/teacher/courses?teacherId=${user.userId}`)
      .then(r => r.json())
      .then(data => { if (data.success) setCourses(data.courses); })
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) return <div className="flex justify-center items-center min-h-screen"><p>Loading...</p></div>;
  if (!teacher) return null;

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Teacher Info */}
      <div className="flex items-center gap-6 mb-8 p-6 bg-white rounded-2xl shadow">
        <img
          src={teacher.profile_picture || `https://picsum.photos/seed/${teacher.id}/100`}
          alt={teacher.full_name}
          className="w-24 h-24 rounded-full object-cover"
        />
        <div>
          <h1 className="text-2xl font-bold">{teacher.full_name}</h1>
          <p className="text-gray-500">{teacher.email}</p>
          {teacher.bio && <p className="mt-2 text-gray-700">{teacher.bio}</p>}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl p-4 shadow text-center">
          <p className="text-3xl font-bold text-indigo-600">{courses.length}</p>
          <p className="text-sm text-gray-500">Total Courses</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow text-center">
          <p className="text-3xl font-bold text-indigo-600">
            {courses.reduce((s, c) => s + c.enrollment_count, 0)}
          </p>
          <p className="text-sm text-gray-500">Total Students</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow text-center">
          <p className="text-3xl font-bold text-indigo-600">
            {courses.filter(c => c.is_published).length}
          </p>
          <p className="text-sm text-gray-500">Published</p>
        </div>
      </div>

      {/* Courses */}
      <h2 className="text-xl font-semibold mb-4">My Courses</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {courses.map(course => (
          <div key={course.id} className="bg-white rounded-xl shadow p-4 flex gap-4">
            <img
              src={course.thumbnail_url || `https://picsum.photos/seed/${course.id}/80`}
              alt={course.title}
              className="w-20 h-20 rounded-lg object-cover"
            />
            <div>
              <h3 className="font-semibold">{course.title}</h3>
              <span className="text-xs px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full">
                {course.difficulty_level}
              </span>
              <p className="text-sm text-gray-500 mt-1">{course.enrollment_count} students</p>
              <p className="text-xs text-gray-400">⭐ {Number(course.average_rating).toFixed(1)}</p>
            </div>
          </div>
        ))}
        {courses.length === 0 && (
          <p className="text-gray-400 col-span-2">No courses yet.</p>
        )}
      </div>
    </div>
  );
}