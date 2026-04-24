// src/components/CourseList.tsx
"use client";
import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Search, Clock, Star, Users, ChevronRight, UserCircle } from 'lucide-react';
import { MOCK_COURSES } from '../dashboard/constants';

const levels = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export default function CourseList() {
  const [search, setSearch] = useState('');
  const [activeLevel, setActiveLevel] = useState('All');

  const filtered = MOCK_COURSES.filter(c => {
    const matchSearch = c.title.toLowerCase().includes(search.toLowerCase());
    const matchLevel = activeLevel === 'All' || c.level === activeLevel;
    return matchSearch && matchLevel;
  });

  return (
    <div className="space-y-8 pb-12">

      {/* Header + Profile Button */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-widest mb-1"
            style={{ fontFamily: "'JetBrains Mono', monospace", color: 'var(--txt-3)' }}>
            Curriculum
          </p>
          <h1 className="text-3xl font-black"
            style={{ fontFamily: "'Outfit', sans-serif", color: 'var(--txt)', letterSpacing: '-0.03em' }}>
            All <span className="text-grad-secondary">Courses</span>
          </h1>
        </div>
        <Link href="/profile">
          <button className="btn-glass flex items-center gap-2"
            style={{ padding: '10px 18px', fontSize: '0.85rem' }}>
            <UserCircle className="w-5 h-5" />
            My Profile
          </button>
        </Link>
      </motion.div>

      {/* Search + Filter */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}
        className="flex flex-col md:flex-row gap-4">
        <div className="glass flex items-center gap-3 px-4 py-3 flex-1" style={{ borderRadius: 14 }}>
          <Search className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--txt-3)' }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search courses..."
            className="flex-1 bg-transparent outline-none text-sm"
            style={{ color: 'var(--txt)' }}
          />
        </div>
        <div className="flex gap-2">
          {levels.map(lvl => (
            <button key={lvl} onClick={() => setActiveLevel(lvl)}
              className={activeLevel === lvl ? 'btn-primary' : 'btn-glass'}
              style={{ padding: '8px 16px', fontSize: '0.8rem' }}>
              {lvl}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((course, i) => (
          <motion.div key={course.id}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            whileHover={{ y: -5 }}
            className="glass-x overflow-hidden flex flex-col">
            <div className="relative h-44 overflow-hidden">
              <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.7), transparent)' }} />
              <span className="absolute top-3 right-3 text-xs font-bold px-2.5 py-1 rounded-full"
                style={{
                  background: course.level === 'Beginner' ? 'var(--grad-secondary)'
                    : course.level === 'Intermediate' ? 'var(--grad-primary)' : 'var(--grad-violet)',
                  color: '#fff', fontFamily: "'JetBrains Mono', monospace",
                }}>
                {course.level}
              </span>
            </div>
            <div className="p-6 flex flex-col flex-1 gap-3">
              <h3 className="font-black text-lg leading-snug"
                style={{ color: 'var(--txt)', fontFamily: "'Outfit', sans-serif" }}>
                {course.title}
              </h3>
              <p className="text-sm leading-relaxed flex-1" style={{ color: 'var(--txt-2)' }}>
                {course.description}
              </p>
              <div className="flex items-center gap-4 text-xs" style={{ color: 'var(--txt-3)' }}>
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {course.duration}</span>
                <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {course.enrollmentCount.toLocaleString()}</span>
                <span className="flex items-center gap-1"><Star className="w-3 h-3" fill="#fbbf24" style={{ color: '#fbbf24' }} /> {course.rating}</span>
              </div>
              {(course.progress ?? 0) > 0 && (
                <div>
                  <div className="flex justify-between text-xs mb-1" style={{ color: 'var(--txt-3)' }}>
                    <span>Progress</span><span>{course.progress}%</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${course.progress}%`, background: 'var(--grad-primary)' }} />
                  </div>
                </div>
              )}
              <Link href={`/dashboard/course/${course.id}/lesson/${course.modules[0]?.lessons[0]?.id ?? 'intro'}`}>
                <button className="btn-primary w-full flex items-center justify-center gap-2"
                  style={{ padding: '10px', fontSize: '0.85rem' }}>
                  {(course.progress ?? 0) > 0 ? 'Continue Learning' : 'Enroll Now'}
                  <ChevronRight className="w-4 h-4" />
                </button>
              </Link>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Empty State */}
      {filtered.length === 0 && (
        <div className="glass p-12 text-center" style={{ borderRadius: 24 }}>
          <p className="text-lg font-bold mb-1" style={{ color: 'var(--txt)' }}>No courses found</p>
          <p className="text-sm" style={{ color: 'var(--txt-3)' }}>Try adjusting your search or filter.</p>
        </div>
      )}
    </div>
  );
}