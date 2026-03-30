"use client";
// src/app/dashboard/teacher/courses/create/page.tsx
// Full multi-step course creation flow for teachers.
// Step 1 → Course Info  →  Step 2 → Modules  →  Step 3 → Lessons  →  Step 4 → Cards  →  Done

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
  BookOpen, Layers, FileText, Headphones, Mic,
  Plus, ChevronRight, ChevronDown, Check, Trash2, ArrowLeft, Eye
} from 'lucide-react';
import { useUser } from '@/context/UserContext';
import { useTeacherCourses, useModuleBuilder, useLessonBuilder } from '@/hooks/useCourseBuilder';
import { CourseFormData, ModuleFormData, LessonFormData, CourseLevel } from '@/types/course';
import { ListeningCardForm } from '@/components/listening/ListeningCardForm';

// ── Helpers ──────────────────────────────────────────────────────────────────

const STEPS = [
  { id: 1, label: 'Course Info',  icon: BookOpen   },
  { id: 2, label: 'Modules',      icon: Layers     },
  { id: 3, label: 'Lessons',      icon: FileText   },
  { id: 4, label: 'Cards',        icon: Headphones },
];

const LEVEL_INFO: Record<CourseLevel, { color: string; desc: string }> = {
  Beginner:     { color: '#34d399', desc: 'Stages 1–2 · Basic words and simple explanations' },
  Intermediate: { color: '#60a5fa', desc: 'Stages 2–3 · Explanations and conversations'     },
  Advanced:     { color: '#f472b6', desc: 'Stages 3–4 · Conversations and full lectures'     },
};

const STAGE_PAIRS: Record<CourseLevel, { listening: number[]; speaking: number[] }> = {
  Beginner:     { listening: [1, 2], speaking: [1, 2] },
  Intermediate: { listening: [2, 3], speaking: [2, 3] },
  Advanced:     { listening: [3, 4], speaking: [3, 4] },
};

function StepBar({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-0 mb-10">
      {STEPS.map((s, i) => {
        const done    = current > s.id;
        const active  = current === s.id;
        const Icon    = s.icon;
        return (
          <div key={s.id} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1.5">
              <motion.div animate={{ scale: active ? 1.1 : 1 }}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all`}
                style={{
                  background: done ? '#34d399' : active ? 'var(--grad-primary)' : 'var(--gl-fill-md)',
                  border: active ? '2px solid rgba(129,140,248,0.6)' : '1px solid var(--gl-stroke)',
                  boxShadow: active ? '0 0 20px rgba(79,70,229,0.4)' : 'none',
                }}>
                {done
                  ? <Check className="w-4 h-4 text-white" />
                  : <Icon className="w-4 h-4" style={{ color: active ? '#fff' : 'var(--txt-3)' }} />}
              </motion.div>
              <span className="text-xs whitespace-nowrap"
                style={{ color: active ? 'var(--txt)' : 'var(--txt-3)', fontFamily: "'JetBrains Mono', monospace" }}>
                {s.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className="flex-1 h-px mx-3 mb-5"
                style={{ background: current > s.id ? '#34d399' : 'var(--gl-stroke)' }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Step 1: Course Info ────────────────────────────────────────────────────────

function Step1CourseInfo({
  form, setForm, onNext, saving,
}: {
  form: CourseFormData;
  setForm: (f: CourseFormData) => void;
  onNext: () => void;
  saving: boolean;
}) {
  const set = <K extends keyof CourseFormData>(k: K, v: CourseFormData[K]) =>
    setForm({ ...form, [k]: v });

  const [tagInput, setTagInput] = useState('');
  const addTag = () => {
    const t = tagInput.trim();
    if (t && !form.tags.includes(t)) { set('tags', [...form.tags, t]); setTagInput(''); }
  };

  return (
    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
      className="space-y-6">

      <div>
        <h2 className="text-2xl font-black mb-1" style={{ color: 'var(--txt)', fontFamily: "'Outfit', sans-serif" }}>
          Course Information
        </h2>
        <p className="text-sm" style={{ color: 'var(--txt-3)' }}>Set the basics — students see all of this on the course card.</p>
      </div>

      {/* Title */}
      <Field label="Course Title *">
        <input value={form.title} onChange={e => set('title', e.target.value)}
          placeholder="e.g. Introduction to Programming in English"
          className="glass w-full px-4 py-3 text-sm outline-none"
          style={{ borderRadius: 12, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)' }} />
      </Field>

      {/* Description */}
      <Field label="Description *">
        <textarea value={form.description} onChange={e => set('description', e.target.value)}
          rows={3} placeholder="What will students learn? Who is this course for?"
          className="glass w-full px-4 py-3 text-sm outline-none resize-none"
          style={{ borderRadius: 12, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)', lineHeight: 1.7 }} />
      </Field>

      {/* Level */}
      <Field label="Level *">
        <div className="grid grid-cols-3 gap-3">
          {(['Beginner', 'Intermediate', 'Advanced'] as CourseLevel[]).map(lv => {
            const info = LEVEL_INFO[lv];
            return (
              <motion.button key={lv} whileTap={{ scale: 0.97 }}
                onClick={() => set('level', lv)}
                className={form.level === lv ? 'glass-xx' : 'glass'}
                style={{
                  padding: '14px 12px', borderRadius: 14, textAlign: 'left', cursor: 'pointer',
                  border: form.level === lv ? `1.5px solid ${info.color}` : undefined,
                }}>
                <div className="w-2 h-2 rounded-full mb-2" style={{ background: info.color }} />
                <p className="text-sm font-bold mb-0.5" style={{ color: 'var(--txt)' }}>{lv}</p>
                <p className="text-xs" style={{ color: 'var(--txt-3)', lineHeight: 1.5 }}>{info.desc}</p>
              </motion.button>
            );
          })}
        </div>
      </Field>

      {/* Thumbnail + Duration row */}
      <div className="grid grid-cols-2 gap-4">
        <Field label="Thumbnail URL">
          <input value={form.thumbnail_url} onChange={e => set('thumbnail_url', e.target.value)}
            placeholder="https://images.unsplash.com/…"
            className="glass w-full px-4 py-3 text-sm outline-none"
            style={{ borderRadius: 12, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)' }} />
        </Field>
        <Field label="Duration (hours)">
          <input value={form.duration_hours} onChange={e => set('duration_hours', e.target.value)}
            type="number" min="0.5" step="0.5" placeholder="e.g. 8"
            className="glass w-full px-4 py-3 text-sm outline-none"
            style={{ borderRadius: 12, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)' }} />
        </Field>
      </div>

      {/* Tags */}
      <Field label="Tags">
        <div className="flex flex-wrap gap-2 mb-2">
          {form.tags.map(t => (
            <span key={t} className="glass px-3 py-1 text-xs flex items-center gap-1.5"
              style={{ borderRadius: 20, color: 'var(--txt)' }}>
              {t}
              <button onClick={() => set('tags', form.tags.filter(x => x !== t))}>
                <Trash2 className="w-3 h-3" style={{ color: 'var(--txt-3)' }} />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input value={tagInput} onChange={e => setTagInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addTag()}
            placeholder="Add tag…  (press Enter)"
            className="glass flex-1 px-4 py-2 text-sm outline-none"
            style={{ borderRadius: 10, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)' }} />
        </div>
      </Field>

      {/* Thumbnail preview */}
      {form.thumbnail_url && (
        <div className="glass overflow-hidden" style={{ borderRadius: 16, height: 140 }}>
          <img src={form.thumbnail_url} alt="preview" className="w-full h-full object-cover" />
        </div>
      )}

      <NextButton onClick={onNext} disabled={!form.title.trim() || saving} loading={saving} label="Save & Continue" />
    </motion.div>
  );
}

// ── Step 2: Modules ────────────────────────────────────────────────────────────

function Step2Modules({
  courseId, courseLevel, onNext, onBack,
}: {
  courseId: string;
  courseLevel: CourseLevel;
  onNext: (moduleId: string) => void;
  onBack: () => void;
}) {
  const { modules, loading, addModule } = useModuleBuilder(courseId);
  const [form, setForm] = useState<ModuleFormData>({
    title: '',
    description: '',
    listening_stages: STAGE_PAIRS[courseLevel].listening,
    speaking_stages:  STAGE_PAIRS[courseLevel].speaking,
  });
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const handleAdd = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    const id = await addModule(form);
    setSaving(false);
    if (id) { setForm({ ...form, title: '', description: '' }); setShowForm(false); }
  };

  return (
    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
      className="space-y-6">

      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-black mb-1" style={{ color: 'var(--txt)', fontFamily: "'Outfit', sans-serif" }}>
            Course Modules
          </h2>
          <p className="text-sm" style={{ color: 'var(--txt-3)' }}>
            Each module groups related lessons. Add at least one to continue.
          </p>
        </div>
        <button onClick={() => setShowForm(v => !v)} className="btn-primary"
          style={{ padding: '9px 20px', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
          <Plus className="w-4 h-4 inline mr-1.5" /> Add Module
        </button>
      </div>

      {/* Add form */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }} className="glass-x p-5 space-y-4 overflow-hidden"
            style={{ borderRadius: 16 }}>
            <Field label="Module Title *">
              <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Module 1 — Functions"
                className="glass w-full px-4 py-3 text-sm outline-none"
                style={{ borderRadius: 12, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)' }} />
            </Field>
            <Field label="Description">
              <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                rows={2} placeholder="What topics does this module cover?"
                className="glass w-full px-4 py-2 text-sm outline-none resize-none"
                style={{ borderRadius: 12, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)' }} />
            </Field>
            <StageSelector
              label="Listening stages"
              selected={form.listening_stages}
              onChange={s => setForm(f => ({ ...f, listening_stages: s }))}
              color="#60a5fa"
            />
            <StageSelector
              label="Speaking stages"
              selected={form.speaking_stages}
              onChange={s => setForm(f => ({ ...f, speaking_stages: s }))}
              color="#34d399"
            />
            <button onClick={handleAdd} disabled={saving || !form.title.trim()} className="btn-primary"
              style={{ padding: '10px 24px', fontSize: '0.9rem', opacity: saving ? 0.7 : 1 }}>
              {saving ? 'Adding…' : 'Add Module'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Module list */}
      {loading
        ? <Spinner />
        : modules.length === 0
          ? <EmptyState icon={Layers} text="No modules yet. Add your first module above." />
          : (
            <div className="space-y-3">
              {modules.map((mod, i) => (
                <motion.div key={mod.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass-x p-4 flex items-center gap-4 cursor-pointer"
                  style={{ borderRadius: 14 }}
                  onClick={() => onNext(mod.id)}>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: 'var(--grad-primary)' }}>
                    <span className="text-white text-xs font-bold font-mono">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate" style={{ color: 'var(--txt)' }}>{mod.title}</p>
                    {mod.description && <p className="text-xs truncate mt-0.5" style={{ color: 'var(--txt-3)' }}>{mod.description}</p>}
                    <div className="flex gap-3 mt-1.5">
                      <StagePill stages={mod.listening_stages ?? []} color="#60a5fa" label="L" />
                      <StagePill stages={mod.speaking_stages ?? []}  color="#34d399" label="S" />
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--txt-3)' }} />
                </motion.div>
              ))}
            </div>
          )
      }

      <div className="flex gap-3 pt-2">
        <BackButton onClick={onBack} />
        <NextButton onClick={() => modules[0] && onNext(modules[0].id)}
          disabled={modules.length === 0} label="Go to Lessons →" />
      </div>
    </motion.div>
  );
}

// ── Step 3: Lessons ────────────────────────────────────────────────────────────

function Step3Lessons({
  courseId, moduleId, onNext, onBack,
}: {
  courseId: string;
  moduleId: string;
  onNext: (lessonId: string) => void;
  onBack: () => void;
}) {
  const { lessons, loading, addLesson } = useLessonBuilder(courseId, moduleId);
  const [form, setForm] = useState<LessonFormData>({ title: '', description: '', topic: '', duration_minutes: '15' });
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const handleAdd = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    const id = await addLesson(form);
    setSaving(false);
    if (id) { setForm({ title: '', description: '', topic: '', duration_minutes: '15' }); setShowForm(false); }
  };

  return (
    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
      className="space-y-6">

      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-black mb-1" style={{ color: 'var(--txt)', fontFamily: "'Outfit', sans-serif" }}>
            Lessons
          </h2>
          <p className="text-sm" style={{ color: 'var(--txt-3)' }}>
            Each lesson holds listening cards first, then speaking cards.
          </p>
        </div>
        <button onClick={() => setShowForm(v => !v)} className="btn-primary"
          style={{ padding: '9px 20px', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
          <Plus className="w-4 h-4 inline mr-1.5" /> Add Lesson
        </button>
      </div>

      {/* Hear-first rule reminder */}
      <div className="glass p-4 flex gap-3" style={{ borderRadius: 14, borderLeft: '3px solid #60a5fa' }}>
        <Headphones className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: '#60a5fa' }} />
        <p className="text-xs leading-relaxed" style={{ color: 'var(--txt-2)' }}>
          <strong>Rule:</strong> Inside every lesson, listening cards always come before speaking cards.
          Students hear the language first — then produce it.
        </p>
      </div>

      {/* Add form */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }} className="glass-x p-5 space-y-4 overflow-hidden"
            style={{ borderRadius: 16 }}>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Lesson Title *">
                <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  placeholder="e.g. What is a function?"
                  className="glass w-full px-4 py-3 text-sm outline-none"
                  style={{ borderRadius: 12, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)' }} />
              </Field>
              <Field label="Topic / CS Concept">
                <input value={form.topic} onChange={e => setForm(f => ({ ...f, topic: e.target.value }))}
                  placeholder="e.g. Functions"
                  className="glass w-full px-4 py-3 text-sm outline-none"
                  style={{ borderRadius: 12, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)' }} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Description">
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  rows={2} placeholder="What will students do?"
                  className="glass w-full px-4 py-2 text-sm outline-none resize-none"
                  style={{ borderRadius: 12, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)' }} />
              </Field>
              <Field label="Estimated duration (minutes)">
                <input value={form.duration_minutes} onChange={e => setForm(f => ({ ...f, duration_minutes: e.target.value }))}
                  type="number" min="5" step="5"
                  className="glass w-full px-4 py-3 text-sm outline-none"
                  style={{ borderRadius: 12, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)' }} />
              </Field>
            </div>
            <button onClick={handleAdd} disabled={saving || !form.title.trim()} className="btn-primary"
              style={{ padding: '10px 24px', fontSize: '0.9rem', opacity: saving ? 0.7 : 1 }}>
              {saving ? 'Adding…' : 'Add Lesson'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lesson list */}
      {loading
        ? <Spinner />
        : lessons.length === 0
          ? <EmptyState icon={FileText} text="No lessons yet. Add your first lesson above." />
          : (
            <div className="space-y-3">
              {lessons.map((les, i) => (
                <motion.div key={les.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass-x p-4 flex items-center gap-4 cursor-pointer"
                  style={{ borderRadius: 14 }}
                  onClick={() => onNext(les.id)}>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: 'var(--grad-secondary)' }}>
                    <span className="text-white text-xs font-bold font-mono">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm" style={{ color: 'var(--txt)' }}>{les.title}</p>
                    {les.topic && <p className="text-xs mt-0.5" style={{ color: 'var(--txt-3)' }}>Topic: {les.topic}</p>}
                    <div className="flex gap-3 mt-1.5">
                      <CardCount count={les.listening_card_count ?? 0} color="#60a5fa" label="Listening" icon={Headphones} />
                      <CardCount count={les.speaking_card_count  ?? 0} color="#34d399" label="Speaking"  icon={Mic}       />
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--txt-3)' }} />
                </motion.div>
              ))}
            </div>
          )
      }

      <div className="flex gap-3 pt-2">
        <BackButton onClick={onBack} />
        <NextButton onClick={() => lessons[0] && onNext(lessons[0].id)}
          disabled={lessons.length === 0} label="Add Cards →" />
      </div>
    </motion.div>
  );
}

// ── Step 4: Cards ─────────────────────────────────────────────────────────────

function Step4Cards({
  courseId, moduleId, lessonId, teacherId, onFinish, onBack,
}: {
  courseId: string;
  moduleId: string;
  lessonId: string;
  teacherId: string;
  onFinish: () => void;
  onBack: () => void;
}) {
  const [tab, setTab] = useState<'listening' | 'speaking'>('listening');

  return (
    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
      className="space-y-6">

      <div>
        <h2 className="text-2xl font-black mb-1" style={{ color: 'var(--txt)', fontFamily: "'Outfit', sans-serif" }}>
          Add Cards to Lesson
        </h2>
        <p className="text-sm" style={{ color: 'var(--txt-3)' }}>
          Add listening cards first, then speaking cards. Students always hear before they speak.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {(['listening', 'speaking'] as const).map(t => (
          <motion.button key={t} whileTap={{ scale: 0.97 }}
            onClick={() => setTab(t)}
            className={tab === t ? 'glass-xx' : 'glass'}
            style={{
              padding: '10px 20px', borderRadius: 12, cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600,
              color: t === 'listening' ? '#60a5fa' : '#34d399',
              border: tab === t ? `1.5px solid ${t === 'listening' ? '#60a5fa' : '#34d399'}` : undefined,
            }}>
            {t === 'listening' ? <Headphones className="w-4 h-4 inline mr-2" /> : <Mic className="w-4 h-4 inline mr-2" />}
            {t === 'listening' ? 'Listening Cards' : 'Speaking Cards'}
          </motion.button>
        ))}
      </div>

      {/* Card form */}
      <AnimatePresence mode="wait">
        {tab === 'listening' ? (
          <motion.div key="listening" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <ListeningCardForm
              courseId={courseId}
              moduleId={moduleId}
              teacherId={teacherId}
              lessonId={lessonId}
            />
          </motion.div>
        ) : (
          <motion.div key="speaking" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <SpeakingCardFormInline
              courseId={courseId}
              moduleId={moduleId}
              teacherId={teacherId}
              lessonId={lessonId}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex gap-3 pt-2">
        <BackButton onClick={onBack} />
        <button onClick={onFinish} className="btn-primary flex-1"
          style={{ padding: '12px 0', fontSize: '0.95rem' }}>
          Finish & Publish Course
        </button>
      </div>
    </motion.div>
  );
}

// ── Speaking Card inline form (simplified) ────────────────────────────────────

function SpeakingCardFormInline({
  courseId, moduleId, teacherId, lessonId,
}: { courseId: string; moduleId: string; teacherId: string; lessonId: string }) {
  const { SPEAKING_CARD_TYPES, SPEAKING_STAGE_LABELS } = require('@/types/course');
  const [cardType, setCardType] = useState(9);  // default: Answer a Technical Question
  const [prompt, setPrompt]   = useState('');
  const [hints, setHints]     = useState('');
  const [example, setExample] = useState('');
  const [saving, setSaving]   = useState(false);
  const [msg, setMsg]         = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const cardInfo = SPEAKING_CARD_TYPES.find((c: any) => c.number === cardType);

  const handleSave = async () => {
    if (!prompt.trim()) { setMsg({ type: 'err', text: 'Prompt is required.' }); return; }
    setSaving(true);
    const res = await fetch('/api/speaking-cards', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lesson_id: lessonId, course_id: courseId, module_id: moduleId, teacher_id: teacherId,
        card_type: cardType, card_stage: cardInfo.stage,
        title: cardInfo.title, prompt,
        hints: hints.split(',').map((h: string) => h.trim()).filter(Boolean),
        example_answer: example || null,
        eval_accuracy: true, eval_fluency: true, eval_vocabulary: true, eval_clarity: true,
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (data.success) {
      setMsg({ type: 'ok', text: 'Speaking card saved!' });
      setPrompt(''); setHints(''); setExample('');
    } else {
      setMsg({ type: 'err', text: data.message });
    }
  };

  return (
    <div className="glass-x p-6 space-y-5" style={{ borderRadius: 20 }}>
      <h3 className="text-lg font-bold" style={{ color: 'var(--txt)', fontFamily: "'Outfit', sans-serif" }}>
        + New Speaking Card
      </h3>

      <Field label="Card Type">
        <div className="grid grid-cols-2 gap-2" style={{ maxHeight: 240, overflowY: 'auto' }}>
          {SPEAKING_CARD_TYPES.map((ct: any) => (
            <motion.button key={ct.number} whileTap={{ scale: 0.98 }}
              onClick={() => setCardType(ct.number)}
              className={cardType === ct.number ? 'glass-xx' : 'glass'}
              style={{ padding: '10px 12px', borderRadius: 10, textAlign: 'left', cursor: 'pointer',
                border: cardType === ct.number ? '1.5px solid #34d399' : undefined }}>
              <p className="text-xs font-semibold" style={{ color: 'var(--txt)' }}>{ct.title}</p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--txt-3)' }}>Stage {ct.stage}</p>
            </motion.button>
          ))}
        </div>
        <p className="text-xs mt-1" style={{ color: 'var(--txt-3)' }}>{SPEAKING_STAGE_LABELS[cardInfo?.stage]}</p>
      </Field>

      <Field label="Speaking Prompt *">
        <textarea value={prompt} onChange={e => setPrompt(e.target.value)} rows={3}
          placeholder="e.g. Explain what a function is to a non-technical person using a real-world analogy."
          className="glass w-full px-4 py-3 text-sm outline-none resize-none"
          style={{ borderRadius: 12, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)', lineHeight: 1.7 }} />
      </Field>

      <Field label="Hint Words (comma-separated)">
        <input value={hints} onChange={e => setHints(e.target.value)}
          placeholder="e.g. reusable, parameter, return value, call"
          className="glass w-full px-4 py-3 text-sm outline-none"
          style={{ borderRadius: 12, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)' }} />
      </Field>

      <Field label="Example / Model Answer (shown after attempt)">
        <textarea value={example} onChange={e => setExample(e.target.value)} rows={2}
          placeholder="e.g. A function is like a recipe. You write it once, then use it whenever you need it…"
          className="glass w-full px-4 py-3 text-sm outline-none resize-none"
          style={{ borderRadius: 12, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)', lineHeight: 1.7 }} />
      </Field>

      {msg && (
        <p style={{ color: msg.type === 'ok' ? '#34d399' : '#f87171', fontSize: '0.85rem' }}>{msg.text}</p>
      )}

      <button onClick={handleSave} disabled={saving} className="btn-primary w-full"
        style={{ padding: '12px 0', fontSize: '0.95rem', background: 'linear-gradient(135deg,#059669,#34d399)', opacity: saving ? 0.7 : 1 }}>
        {saving ? 'Saving…' : 'Save Speaking Card'}
      </button>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function CreateCoursePage() {
  const router = useRouter();
  const { user } = useUser();

  const [step, setStep] = useState(1);
  const [courseId, setCourseId]   = useState<string | null>(null);
  const [moduleId, setModuleId]   = useState<string | null>(null);
  const [lessonId, setLessonId]   = useState<string | null>(null);
  const [saving, setSaving]       = useState(false);

  const [courseForm, setCourseForm] = useState<CourseFormData>({
    title: '', description: '', level: 'Beginner',
    thumbnail_url: '', duration_hours: '', tags: [], status: 'draft',
  });

  const { createCourse, publishCourse } = useTeacherCourses(user?.id ?? '');

  const handleCourseNext = async () => {
    setSaving(true);
    const id = await createCourse(courseForm);
    setSaving(false);
    if (id) { setCourseId(id); setStep(2); }
  };

  const handleFinish = async () => {
    if (courseId) {
      await publishCourse(courseId);
      router.push('/dashboard/teacher');
    }
  };

  return (
    <div className="min-h-screen px-4 py-10" style={{ maxWidth: 760, margin: '0 auto' }}>
      {/* Back link */}
      <button onClick={() => router.back()} className="flex items-center gap-2 mb-8 text-sm"
        style={{ color: 'var(--txt-3)', background: 'none', border: 'none', cursor: 'pointer' }}>
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <StepBar current={step} />

      <div className="glass-x p-8" style={{ borderRadius: 24 }}>
        <AnimatePresence mode="wait">
          {step === 1 && (
            <Step1CourseInfo key="step1"
              form={courseForm} setForm={setCourseForm}
              onNext={handleCourseNext} saving={saving} />
          )}
          {step === 2 && courseId && (
            <Step2Modules key="step2"
              courseId={courseId} courseLevel={courseForm.level}
              onNext={(mid) => { setModuleId(mid); setStep(3); }}
              onBack={() => setStep(1)} />
          )}
          {step === 3 && courseId && moduleId && (
            <Step3Lessons key="step3"
              courseId={courseId} moduleId={moduleId}
              onNext={(lid) => { setLessonId(lid); setStep(4); }}
              onBack={() => setStep(2)} />
          )}
          {step === 4 && courseId && moduleId && lessonId && user && (
            <Step4Cards key="step4"
              courseId={courseId} moduleId={moduleId}
              lessonId={lessonId} teacherId={user.id}
              onFinish={handleFinish} onBack={() => setStep(3)} />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ── Shared micro-components ──────────────────────────────────────────────────

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-semibold" style={{ color: 'var(--txt-2)' }}>{label}</label>
      {children}
    </div>
  );
}

function NextButton({ onClick, disabled, loading, label }: { onClick: () => void; disabled?: boolean; loading?: boolean; label: string }) {
  return (
    <motion.button whileTap={{ scale: 0.97 }} onClick={onClick} disabled={disabled || loading}
      className="btn-primary flex-1" style={{ padding: '12px 0', fontSize: '0.95rem', opacity: (disabled || loading) ? 0.6 : 1 }}>
      {loading ? 'Saving…' : label}
    </motion.button>
  );
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="btn-glass" style={{ padding: '12px 20px', fontSize: '0.9rem' }}>
      ← Back
    </button>
  );
}

function StageSelector({ label, selected, onChange, color }: {
  label: string; selected: number[]; onChange: (s: number[]) => void; color: string;
}) {
  return (
    <Field label={label}>
      <div className="flex gap-2">
        {[1, 2, 3, 4].map(s => {
          const active = selected.includes(s);
          return (
            <button key={s} onClick={() => onChange(active ? selected.filter(x => x !== s) : [...selected, s].sort())}
              className={active ? 'glass-xx' : 'glass'}
              style={{ width: 40, height: 40, borderRadius: 10, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700,
                color: active ? color : 'var(--txt-3)',
                border: active ? `1.5px solid ${color}` : undefined }}>
              {s}
            </button>
          );
        })}
      </div>
    </Field>
  );
}

function StagePill({ stages, color, label }: { stages: number[]; color: string; label: string }) {
  if (!stages.length) return null;
  return (
    <span className="text-xs flex items-center gap-1" style={{ color }}>
      {label}: Stage {stages.join('+')}
    </span>
  );
}

function CardCount({ count, color, label, icon: Icon }: { count: number; color: string; label: string; icon: any }) {
  return (
    <span className="text-xs flex items-center gap-1" style={{ color }}>
      <Icon className="w-3 h-3" /> {count} {label}
    </span>
  );
}

function Spinner() {
  return <div className="flex justify-center py-8"><div className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'var(--gl-stroke)', borderTopColor: '#4f46e5' }} /></div>;
}

function EmptyState({ icon: Icon, text }: { icon: any; text: string }) {
  return (
    <div className="glass flex flex-col items-center gap-3 py-12" style={{ borderRadius: 16 }}>
      <Icon className="w-8 h-8" style={{ color: 'var(--txt-4)' }} />
      <p className="text-sm" style={{ color: 'var(--txt-3)' }}>{text}</p>
    </div>
  );
}