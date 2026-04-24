"use client";
// src/pages/TeacherDashboard.tsx  — REPLACE existing file
// Shows teacher's courses with status badges, edit / publish / delete actions.
// "+ New Course" links to the multi-step creation page.

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
  Plus, BookOpen, Users, Star, Clock,
  Globe, Archive, Pencil, Trash2, Eye, ChevronRight,
  Headphones, Mic, TrendingUp,
} from 'lucide-react';
import { useTeacherCourses } from "@/hooks/useCourseBuilder";
import { useUser } from "@/context/UserContext";
import type { Course, CourseStatus } from '@/types/course';

const STATUS_STYLE: Record<CourseStatus, { label: string; color: string; bg: string; icon: any }> = {
  draft:     { label: 'Draft',     color: '#94a3b8', bg: 'rgba(148,163,184,0.12)', icon: Pencil  },
  published: { label: 'Published', color: '#34d399', bg: 'rgba(52,211,153,0.12)',  icon: Globe   },
  archived:  { label: 'Archived',  color: '#f87171', bg: 'rgba(248,113,113,0.12)', icon: Archive },
};

function StatCard({ icon: Icon, label, value, gradient }: {
  icon: any; label: string; value: string | number; gradient: string;
}) {
  return (
    <div className="glass-x p-5 flex items-center gap-4" style={{ borderRadius: 18 }}>
      <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: gradient, boxShadow: '0 8px 20px rgba(79,70,229,0.25)' }}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div>
        <p className="text-2xl font-black" style={{ color: 'var(--txt)', fontFamily: "'Outfit', sans-serif" }}>{value}</p>
        <p className="text-xs" style={{ color: 'var(--txt-3)' }}>{label}</p>
      </div>
    </div>
  );
}

function CourseRow({ course, onPublish, onArchive, onDelete }: {
  course: Course;
  onPublish: () => void;
  onArchive: () => void;
  onDelete:  () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const st = STATUS_STYLE[course.status];
  const St = st.icon;

  return (
    <motion.div layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="glass-x p-4 flex items-center gap-4" style={{ borderRadius: 16 }}>

      {/* Thumbnail */}
      <div className="w-16 h-14 rounded-xl overflow-hidden flex-shrink-0">
        {course.thumbnail_url
          ? <img src={course.thumbnail_url} alt="" className="w-full h-full object-cover" />
          : <div className="w-full h-full" style={{ background: 'var(--grad-primary)', opacity: 0.5 }} />}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <p className="font-bold text-sm truncate" style={{ color: 'var(--txt)', fontFamily: "'Outfit', sans-serif" }}>
            {course.title}
          </p>
          <span className="text-xs px-2 py-0.5 flex items-center gap-1 flex-shrink-0"
            style={{ borderRadius: 20, background: st.bg, color: st.color }}>
            <St className="w-3 h-3" /> {st.label}
          </span>
        </div>
        <p className="text-xs truncate" style={{ color: 'var(--txt-3)' }}>{course.description}</p>
        <div className="flex items-center gap-4 mt-1.5 text-xs" style={{ color: 'var(--txt-3)' }}>
          <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {course.enrollment_count ?? 0}</span>
          {course.duration_hours && <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {course.duration_hours}h</span>}
          <span className="px-2 py-0.5 rounded-full"
            style={{ background: 'var(--gl-fill-md)', color: 'var(--txt-3)' }}>{course.level}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <Link href={`/dashboard/course/${course.id}`}>
          <motion.button whileTap={{ scale: 0.94 }} title="Preview"
            className="btn-glass w-8 h-8 flex items-center justify-center" style={{ padding: 0, borderRadius: 10 }}>
            <Eye className="w-3.5 h-3.5" />
          </motion.button>
        </Link>

        <div className="relative">
          <motion.button whileTap={{ scale: 0.94 }} onClick={() => setMenuOpen(v => !v)}
            className="btn-glass w-8 h-8 flex items-center justify-center" style={{ padding: 0, borderRadius: 10 }}>
            <ChevronRight className="w-3.5 h-3.5" style={{ transform: menuOpen ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }} />
          </motion.button>

          <AnimatePresence>
            {menuOpen && (
              <motion.div initial={{ opacity: 0, scale: 0.9, y: -5 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }} className="glass-xx absolute right-0 top-10 z-50 py-1 min-w-36"
                style={{ borderRadius: 14 }}>
                {course.status !== 'published' && (
                  <button onClick={() => { onPublish(); setMenuOpen(false); }}
                    className="w-full text-left px-4 py-2.5 text-xs flex items-center gap-2 hover:opacity-70"
                    style={{ color: '#34d399' }}>
                    <Globe className="w-3.5 h-3.5" /> Publish
                  </button>
                )}
                {course.status !== 'archived' && (
                  <button onClick={() => { onArchive(); setMenuOpen(false); }}
                    className="w-full text-left px-4 py-2.5 text-xs flex items-center gap-2 hover:opacity-70"
                    style={{ color: '#94a3b8' }}>
                    <Archive className="w-3.5 h-3.5" /> Archive
                  </button>
                )}
                <button onClick={() => { onDelete(); setMenuOpen(false); }}
                  className="w-full text-left px-4 py-2.5 text-xs flex items-center gap-2 hover:opacity-70"
                  style={{ color: '#f87171' }}>
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}

export default function TeacherDashboard() {
  const { user } = useUser();
  
  const { courses, loading, publishCourse, archiveCourse, deleteCourse } = useTeacherCourses(user?.id ?? '');

  const published = courses.filter(c => c.status === 'published');
  const drafts    = courses.filter(c => c.status === 'draft');
  const totalStudents = courses.reduce((s, c) => s + (c.enrollment_count ?? 0), 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-widest mb-1"
            style={{ fontFamily: "'JetBrains Mono', monospace", color: 'var(--txt-3)' }}>Teacher Portal</p>
          <h1 className="text-3xl font-black" style={{ color: 'var(--txt)', fontFamily: "'Outfit', sans-serif" }}>
            Welcome back, {user?.name?.split(' ')[0]} 👋
          </h1>
        </div>
        <Link href="/dashboard/teacher/courses/create">
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
            className="btn-primary flex items-center gap-2" style={{ padding: '11px 22px', fontSize: '0.9rem' }}>
            <Plus className="w-4 h-4" /> New Course
          </motion.button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={BookOpen}   label="Published Courses" value={published.length}  gradient="var(--grad-primary)"   />
        <StatCard icon={Pencil}     label="Drafts"            value={drafts.length}    gradient="var(--grad-secondary)"  />
        <StatCard icon={Users}      label="Total Students"    value={totalStudents}    gradient="var(--grad-violet)"     />
        <StatCard icon={TrendingUp} label="Avg Rating"
          value={courses.length ? (courses.reduce((s, c) => s + (c.rating ?? 0), 0) / courses.length).toFixed(1) : '—'}
          gradient="var(--grad-accent)" />
      </div>

      {/* Hear-first reminder */}
      <div className="glass p-4 flex gap-3 items-start" style={{ borderRadius: 16, borderLeft: '3px solid #60a5fa' }}>
        <div className="flex items-center gap-2 mt-0.5">
          <Headphones className="w-4 h-4 flex-shrink-0" style={{ color: '#60a5fa' }} />
          <Mic        className="w-4 h-4 flex-shrink-0" style={{ color: '#34d399' }} />
        </div>
        <div>
          <p className="text-sm font-semibold mb-0.5" style={{ color: 'var(--txt)' }}>Design principle</p>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--txt-3)' }}>
            Inside every lesson, <strong style={{ color: '#60a5fa' }}>listening cards always come first</strong>, then <strong style={{ color: '#34d399' }}>speaking cards</strong>. Students hear the language before they produce it.
            As modules advance, both listening and speaking move up the stages together.
          </p>
        </div>
      </div>

      {/* Course list */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold" style={{ color: 'var(--txt)', fontFamily: "'Outfit', sans-serif" }}>
            Your Courses
          </h2>
          <span className="text-sm" style={{ color: 'var(--txt-3)' }}>{courses.length} total</span>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-7 h-7 rounded-full border-2 animate-spin"
              style={{ borderColor: 'var(--gl-stroke)', borderTopColor: '#4f46e5' }} />
          </div>
        ) : courses.length === 0 ? (
          <div className="glass flex flex-col items-center gap-5 py-16" style={{ borderRadius: 20 }}>
            <BookOpen className="w-10 h-10" style={{ color: 'var(--txt-4)' }} />
            <p style={{ color: 'var(--txt-3)' }}>You have no courses yet.</p>
            <Link href="/dashboard/teacher/courses/create">
              <button className="btn-primary" style={{ padding: '10px 24px' }}>Create your first course</button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {courses.map(course => (
              <CourseRow key={course.id}
                course={course}
                onPublish={() => publishCourse(course.id)}
                onArchive={() => archiveCourse(course.id)}
                onDelete={() => deleteCourse(course.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}