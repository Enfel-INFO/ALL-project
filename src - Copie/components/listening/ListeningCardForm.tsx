"use client";
// src/components/listening/ListeningCardForm.tsx
// The form teachers use to create/edit a listening card.
// Renders dynamic fields based on which card type is selected.

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Mic, Type, Plus, Trash2, ChevronDown } from 'lucide-react';
import { CARD_TYPES, STAGE_LABELS, CardStage, ListeningCardFormData, CardTypeInfo } from '@/types/listeningCards';

interface Props {
  courseId: string;
  moduleId: string;
  teacherId: string;
  lessonId: string;
  onSaved?: (cardId: string) => void;
}

const STAGE_COLORS: Record<CardStage, string> = {
  1: '#4f46e5',
  2: '#06b6d4',
  3: '#a855f7',
  4: '#f43f5e',
};

const blankForm = (courseId: string, moduleId: string, teacherId: string, lessonId: string): ListeningCardFormData => ({
  lesson_id: lessonId, course_id: courseId, module_id: moduleId, teacher_id: teacherId,
  card_type: 1, card_stage: 1,
  title: '', description: '',
  audio_source: 'tts', tts_text: '',
  transcript: '', word_bank: [], options: [], correct_answer: '',
  speakers: [{ name: 'Speaker A', color: '#818cf8' }, { name: 'Speaker B', color: '#67e8f9' }],
  layers: ['', '', ''],
  questions: [{ id: 'q1', question: '', answer: '' }],
  note_template: { topic: '', mainIdea: '', example: '', keyTerm: '' },
  pre_teach_words: [{ word: '', definition: '' }],
});

export function ListeningCardForm({ courseId, moduleId, teacherId, lessonId, onSaved }: Props) {
  const [form, setForm]         = useState<ListeningCardFormData>(blankForm(courseId, moduleId, teacherId, lessonId));
  const [saving, setSaving]     = useState(false);
  const [ttsLoading, setTtsLoad] = useState(false);
  const [preview, setPreview]   = useState<string | null>(null);
  const [uploadName, setUpName] = useState('');
  const [uploadFile, setUpFile] = useState<File | null>(null);
  const [msg, setMsg]           = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const cardInfo: CardTypeInfo = CARD_TYPES.find(c => c.number === form.card_type)!;

  const set = <K extends keyof ListeningCardFormData>(key: K, value: ListeningCardFormData[K]) =>
    setForm(f => ({ ...f, [key]: value }));

  // ── Card type picker ────────────────────────────────────────────────────
  const handleCardTypeChange = (num: number) => {
    const info = CARD_TYPES.find(c => c.number === num)!;
    set('card_type', num);
    set('card_stage', info.stage);
  };

  // ── TTS preview ─────────────────────────────────────────────────────────
  const handleTTSPreview = async () => {
    if (!form.tts_text?.trim()) return;
    setTtsLoad(true);
    try {
      const res  = await fetch('/api/listening-cards/tts', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: form.tts_text }),
      });
      const data = await res.json();
      if (data.provider === 'webspeech') {
        // Fall back to browser TTS
        const utter = new SpeechSynthesisUtterance(form.tts_text);
        utter.rate = 0.9;
        window.speechSynthesis.speak(utter);
      } else if (data.audioUrl) {
        setPreview(data.audioUrl);
        setTimeout(() => audioRef.current?.play(), 100);
      }
    } finally { setTtsLoad(false); }
  };

  // ── File upload ──────────────────────────────────────────────────────────
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUpFile(file);
    setUpName(file.name);
    setPreview(URL.createObjectURL(file));
  };

  // ── Save ────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!form.title.trim()) { setMsg({ type: 'err', text: 'Title is required.' }); return; }
    setSaving(true);
    try {
      let finalForm = { ...form };

      // If upload mode, send file first
      if (form.audio_source === 'upload' && uploadFile) {
        const fd = new FormData();
        fd.append('audio', uploadFile);
        fd.append('courseId', courseId);
        const upRes  = await fetch('/api/listening-cards/upload', { method: 'POST', body: fd });
        const upData = await upRes.json();
        if (upData.success) finalForm = { ...finalForm, audio_url: upData.audioUrl };
        else { setMsg({ type: 'err', text: upData.message }); setSaving(false); return; }
      }

      const res  = await fetch('/api/listening-cards', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(finalForm),
      });
      const data = await res.json();

      if (data.success) {
        // If TTS, now generate and attach audio with the new card id
        if (form.audio_source === 'tts' && form.tts_text?.trim()) {
          await fetch('/api/listening-cards/tts', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: form.tts_text, cardId: data.insertId }),
          });
        }
        setMsg({ type: 'ok', text: 'Card saved!' });
        onSaved?.(data.insertId);
        setForm(blankForm(courseId, moduleId, teacherId, lessonId));
        setPreview(null); setUpFile(null); setUpName('');
      } else {
        setMsg({ type: 'err', text: data.message });
      }
    } finally { setSaving(false); }
  };

  // ── Dynamic field helpers ────────────────────────────────────────────────
  const needs = (field: string) => cardInfo.fields.includes(field as any);

  return (
    <div className="glass-x p-6 space-y-6" style={{ maxWidth: 720 }}>
      <h2 className="text-xl font-bold" style={{ color: 'var(--txt)', fontFamily: "'Outfit', sans-serif" }}>
        ＋ New Listening Card
      </h2>

      {/* ── Card Type Selector ── */}
      <div className="space-y-2">
        <label className="text-sm font-semibold" style={{ color: 'var(--txt-2)' }}>Card Type</label>
        <div className="grid grid-cols-2 gap-2" style={{ maxHeight: 260, overflowY: 'auto' }}>
          {CARD_TYPES.map(ct => (
            <motion.button key={ct.number} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={() => handleCardTypeChange(ct.number)}
              className={form.card_type === ct.number ? 'glass-xx' : 'glass'}
              style={{
                padding: '10px 12px', borderRadius: 12, textAlign: 'left', cursor: 'pointer',
                border: form.card_type === ct.number ? `1.5px solid ${STAGE_COLORS[ct.stage]}` : undefined,
              }}>
              <div className="flex items-center gap-2">
                <span style={{
                  fontSize: '0.65rem', fontFamily: "'JetBrains Mono', monospace",
                  background: STAGE_COLORS[ct.stage], color: '#fff',
                  padding: '2px 7px', borderRadius: 6,
                }}>
                  S{ct.stage} · C{String(ct.number).padStart(2, '0')}
                </span>
              </div>
              <p className="text-xs mt-1 font-semibold" style={{ color: 'var(--txt)' }}>{ct.title}</p>
            </motion.button>
          ))}
        </div>
        <p className="text-xs" style={{ color: 'var(--txt-3)' }}>{STAGE_LABELS[form.card_stage]}</p>
      </div>

      {/* ── Title & Description ── */}
      <div className="space-y-3">
        <div>
          <label className="text-sm font-semibold" style={{ color: 'var(--txt-2)' }}>Lesson Title *</label>
          <input value={form.title} onChange={e => set('title', e.target.value)}
            placeholder="e.g. Hear the Word: Variable"
            className="glass w-full mt-1 px-4 py-2 text-sm outline-none"
            style={{ borderRadius: 10, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)' }} />
        </div>
        <div>
          <label className="text-sm font-semibold" style={{ color: 'var(--txt-2)' }}>Description</label>
          <textarea value={form.description} onChange={e => set('description', e.target.value)}
            rows={2} placeholder="What will students do in this card?"
            className="glass w-full mt-1 px-4 py-2 text-sm outline-none resize-none"
            style={{ borderRadius: 10, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)' }} />
        </div>
      </div>

      {/* ── Audio Source ── */}
      <div className="space-y-3">
        <label className="text-sm font-semibold" style={{ color: 'var(--txt-2)' }}>Audio Source</label>
        <div className="flex gap-3">
          {(['tts', 'upload'] as const).map(src => (
            <motion.button key={src} whileTap={{ scale: 0.97 }}
              onClick={() => set('audio_source', src)}
              className={form.audio_source === src ? 'glass-xx' : 'glass'}
              style={{ flex: 1, padding: '10px 0', borderRadius: 12, cursor: 'pointer',
                border: form.audio_source === src ? '1.5px solid #4f46e5' : undefined }}>
              <div className="flex flex-col items-center gap-1">
                {src === 'tts' ? <Type className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
                <span className="text-xs font-semibold" style={{ color: 'var(--txt)' }}>
                  {src === 'tts' ? 'Type Text → TTS' : 'Upload Audio'}
                </span>
              </div>
            </motion.button>
          ))}
        </div>

        {form.audio_source === 'tts' ? (
          <div className="space-y-2">
            <textarea value={form.tts_text ?? ''} onChange={e => set('tts_text', e.target.value)}
              rows={5} placeholder="Type the full audio script here. This text will be converted to speech."
              className="glass w-full px-4 py-3 text-sm outline-none resize-none"
              style={{ borderRadius: 10, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)', lineHeight: 1.7 }} />
            <button onClick={handleTTSPreview} disabled={ttsLoading || !form.tts_text?.trim()}
              className="btn-glass text-sm flex items-center gap-2" style={{ padding: '8px 18px' }}>
              <Mic className="w-4 h-4" />
              {ttsLoading ? 'Generating…' : 'Preview Audio'}
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <label className="glass flex flex-col items-center justify-center gap-2 cursor-pointer"
              style={{ padding: '24px', borderRadius: 12, border: '2px dashed var(--gl-stroke-hi)' }}>
              <Upload className="w-6 h-6" style={{ color: 'var(--txt-3)' }} />
              <span className="text-sm" style={{ color: 'var(--txt-2)' }}>
                {uploadName || 'Click to upload MP3, WAV, OGG, or WEBM (max 50MB)'}
              </span>
              <input type="file" accept="audio/*" className="hidden" onChange={handleFileChange} />
            </label>
          </div>
        )}

        {preview && (
          <audio ref={audioRef} controls src={preview} className="w-full" style={{ borderRadius: 8 }} />
        )}
      </div>

      {/* ── Transcript ── */}
      {needs('transcript') && (
        <div>
          <label className="text-sm font-semibold" style={{ color: 'var(--txt-2)' }}>
            Transcript <span style={{ color: 'var(--txt-3)', fontWeight: 400 }}>(shown to student after listening)</span>
          </label>
          <textarea value={form.transcript ?? ''} onChange={e => set('transcript', e.target.value)}
            rows={4} placeholder="Full transcript of the audio…"
            className="glass w-full mt-1 px-4 py-3 text-sm outline-none resize-none"
            style={{ borderRadius: 10, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)' }} />
        </div>
      )}

      {/* ── Options (multiple choice) ── */}
      {needs('options') && (
        <div className="space-y-2">
          <label className="text-sm font-semibold" style={{ color: 'var(--txt-2)' }}>Answer Options</label>
          {(form.options ?? []).map((opt, i) => (
            <div key={i} className="flex gap-2 items-center">
              <input value={opt.id} onChange={e => {
                const opts = [...(form.options ?? [])];
                opts[i] = { ...opts[i], id: e.target.value };
                set('options', opts);
              }} placeholder="id" className="glass px-3 py-2 text-sm outline-none w-16"
                style={{ borderRadius: 8, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)' }} />
              <input value={opt.text} onChange={e => {
                const opts = [...(form.options ?? [])];
                opts[i] = { ...opts[i], text: e.target.value };
                set('options', opts);
              }} placeholder={`Option ${i + 1}`} className="glass flex-1 px-3 py-2 text-sm outline-none"
                style={{ borderRadius: 8, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)' }} />
              <button onClick={() => set('options', (form.options ?? []).filter((_, j) => j !== i))}>
                <Trash2 className="w-4 h-4" style={{ color: 'var(--txt-3)' }} />
              </button>
            </div>
          ))}
          <button onClick={() => set('options', [...(form.options ?? []), { id: `o${(form.options?.length ?? 0) + 1}`, text: '' }])}
            className="btn-glass text-xs flex items-center gap-1" style={{ padding: '6px 14px' }}>
            <Plus className="w-3 h-3" /> Add Option
          </button>
          <div>
            <label className="text-xs" style={{ color: 'var(--txt-3)' }}>Correct option ID</label>
            <input value={form.correct_answer ?? ''} onChange={e => set('correct_answer', e.target.value)}
              placeholder="e.g. o2" className="glass ml-2 px-3 py-1 text-sm outline-none"
              style={{ borderRadius: 8, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)', width: 80 }} />
          </div>
        </div>
      )}

      {/* ── Word Bank ── */}
      {needs('word_bank') && (
        <div className="space-y-2">
          <label className="text-sm font-semibold" style={{ color: 'var(--txt-2)' }}>
            Word Bank <span style={{ color: 'var(--txt-3)', fontWeight: 400 }}>(words student clicks as they hear them)</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {(form.word_bank ?? []).map((w, i) => (
              <span key={i} className="glass px-3 py-1 text-sm flex items-center gap-1"
                style={{ borderRadius: 20, color: 'var(--txt)' }}>
                {w}
                <button onClick={() => set('word_bank', (form.word_bank ?? []).filter((_, j) => j !== i))}>
                  <Trash2 className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input id="wb-input" placeholder="Add word…" className="glass px-3 py-2 text-sm outline-none"
              style={{ borderRadius: 8, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)', width: 160 }}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  const val = (e.target as HTMLInputElement).value.trim();
                  if (val) { set('word_bank', [...(form.word_bank ?? []), val]); (e.target as HTMLInputElement).value = ''; }
                }
              }} />
            <span className="text-xs self-center" style={{ color: 'var(--txt-3)' }}>Press Enter to add</span>
          </div>
        </div>
      )}

      {/* ── Layers (Card 09) ── */}
      {needs('layers') && (
        <div className="space-y-2">
          <label className="text-sm font-semibold" style={{ color: 'var(--txt-2)' }}>
            3 Definition Layers <span style={{ color: 'var(--txt-3)', fontWeight: 400 }}>(simple → detailed)</span>
          </label>
          {(form.layers ?? ['', '', '']).map((layer, i) => (
            <div key={i}>
              <label className="text-xs" style={{ color: 'var(--txt-3)' }}>Layer {i + 1}</label>
              <input value={layer} onChange={e => {
                const ls = [...(form.layers ?? ['', '', ''])];
                ls[i] = e.target.value;
                set('layers', ls);
              }} placeholder={`Layer ${i + 1} text…`} className="glass w-full px-3 py-2 text-sm outline-none mt-0.5"
                style={{ borderRadius: 8, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)' }} />
            </div>
          ))}
        </div>
      )}

      {/* ── Speakers ── */}
      {needs('speakers') && (
        <div className="space-y-2">
          <label className="text-sm font-semibold" style={{ color: 'var(--txt-2)' }}>Speakers</label>
          {(form.speakers ?? []).map((sp, i) => (
            <div key={i} className="flex gap-2 items-center">
              <input value={sp.name} onChange={e => {
                const sps = [...(form.speakers ?? [])];
                sps[i] = { ...sps[i], name: e.target.value };
                set('speakers', sps);
              }} placeholder="Name" className="glass flex-1 px-3 py-2 text-sm outline-none"
                style={{ borderRadius: 8, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)' }} />
              <input type="color" value={sp.color} onChange={e => {
                const sps = [...(form.speakers ?? [])];
                sps[i] = { ...sps[i], color: e.target.value };
                set('speakers', sps);
              }} style={{ width: 36, height: 36, borderRadius: 8, border: 'none', cursor: 'pointer', background: 'none' }} />
            </div>
          ))}
        </div>
      )}

      {/* ── Questions ── */}
      {needs('questions') && (
        <div className="space-y-2">
          <label className="text-sm font-semibold" style={{ color: 'var(--txt-2)' }}>Comprehension Questions</label>
          {(form.questions ?? []).map((q, i) => (
            <div key={i} className="glass p-3 space-y-2" style={{ borderRadius: 10 }}>
              <input value={q.question} onChange={e => {
                const qs = [...(form.questions ?? [])];
                qs[i] = { ...qs[i], question: e.target.value };
                set('questions', qs);
              }} placeholder={`Question ${i + 1}`} className="glass w-full px-3 py-2 text-sm outline-none"
                style={{ borderRadius: 8, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)' }} />
              <input value={q.answer ?? ''} onChange={e => {
                const qs = [...(form.questions ?? [])];
                qs[i] = { ...qs[i], answer: e.target.value };
                set('questions', qs);
              }} placeholder="Model answer (optional)" className="glass w-full px-3 py-2 text-sm outline-none"
                style={{ borderRadius: 8, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)' }} />
            </div>
          ))}
          <button onClick={() => set('questions', [...(form.questions ?? []), { id: `q${(form.questions?.length ?? 0) + 1}`, question: '', answer: '' }])}
            className="btn-glass text-xs flex items-center gap-1" style={{ padding: '6px 14px' }}>
            <Plus className="w-3 h-3" /> Add Question
          </button>
        </div>
      )}

      {/* ── Pre-teach Words (Card 24) ── */}
      {needs('pre_teach_words') && (
        <div className="space-y-2">
          <label className="text-sm font-semibold" style={{ color: 'var(--txt-2)' }}>Pre-Taught Vocabulary</label>
          {(form.pre_teach_words ?? []).map((pw, i) => (
            <div key={i} className="flex gap-2">
              <input value={pw.word} onChange={e => {
                const pws = [...(form.pre_teach_words ?? [])];
                pws[i] = { ...pws[i], word: e.target.value };
                set('pre_teach_words', pws);
              }} placeholder="Word" className="glass px-3 py-2 text-sm outline-none w-28"
                style={{ borderRadius: 8, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)' }} />
              <input value={pw.definition} onChange={e => {
                const pws = [...(form.pre_teach_words ?? [])];
                pws[i] = { ...pws[i], definition: e.target.value };
                set('pre_teach_words', pws);
              }} placeholder="Short definition" className="glass flex-1 px-3 py-2 text-sm outline-none"
                style={{ borderRadius: 8, color: 'var(--txt)', background: 'var(--gl-fill)', border: '1px solid var(--gl-stroke)' }} />
            </div>
          ))}
          <button onClick={() => set('pre_teach_words', [...(form.pre_teach_words ?? []), { word: '', definition: '' }])}
            className="btn-glass text-xs flex items-center gap-1" style={{ padding: '6px 14px' }}>
            <Plus className="w-3 h-3" /> Add Word
          </button>
        </div>
      )}

      {/* ── Save ── */}
      <AnimatePresence>
        {msg && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ color: msg.type === 'ok' ? '#34d399' : '#f87171', fontSize: '0.85rem' }}>
            {msg.text}
          </motion.p>
        )}
      </AnimatePresence>

      <button onClick={handleSave} disabled={saving}
        className="btn-primary w-full" style={{ padding: '12px 0', fontSize: '0.95rem', opacity: saving ? 0.7 : 1 }}>
        {saving ? 'Saving…' : 'Save Listening Card'}
      </button>
    </div>
  );
}