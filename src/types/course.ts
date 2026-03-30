// src/types/course.ts
// Extends the existing dashboard types with DB-backed course creation types.
// Your existing DashboardCourse in dashboard.ts stays unchanged —
// these types are used for the teacher creation flow and API responses.

export type CourseLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type CourseStatus = 'draft' | 'published' | 'archived';

// ── Core DB shapes ────────────────────────────────────────────

export interface Course {
  id: string;
  teacher_id: string;
  title: string;
  description: string;
  level: CourseLevel;
  thumbnail_url?: string;
  duration_hours?: number;
  language?: string;
  tags?: string[];
  status: CourseStatus;
  enrollment_count: number;
  rating: number;
  rating_count: number;
  created_at?: string;
  updated_at?: string;
  // Joined from DB when fetched with full detail:
  modules?: CourseModule[];
}

export interface CourseModule {
  id: string;
  course_id: string;
  title: string;
  description?: string;
  position: number;
  listening_stages?: number[];   // e.g. [1, 2]
  speaking_stages?: number[];
  created_at?: string;
  lessons?: CourseLesson[];
}

export interface CourseLesson {
  id: string;
  module_id: string;
  course_id: string;
  title: string;
  description?: string;
  position: number;
  duration_minutes?: number;
  topic?: string;
  created_at?: string;
  // Counts — joined when fetching lesson list
  listening_card_count?: number;
  speaking_card_count?: number;
}

// ── Form shapes (used in creation UI) ────────────────────────

export interface CourseFormData {
  title: string;
  description: string;
  level: CourseLevel;
  thumbnail_url: string;
  duration_hours: string;   // string in form, parsed to number on save
  tags: string[];
  status: CourseStatus;
}

export interface ModuleFormData {
  title: string;
  description: string;
  listening_stages: number[];
  speaking_stages: number[];
}

export interface LessonFormData {
  title: string;
  description: string;
  topic: string;
  duration_minutes: string;
}

// ── Student-facing enriched course (for course list / detail pages) ─────────

export interface EnrichedCourse extends Course {
  modules: EnrichedModule[];
  progress?: number;              // 0-100, present when student is enrolled
  last_lesson_id?: string;
  is_enrolled?: boolean;
}

export interface EnrichedModule extends CourseModule {
  lessons: EnrichedLesson[];
}

export interface EnrichedLesson extends CourseLesson {
  listening_cards_count: number;
  speaking_cards_count: number;
  progress?: {
    listening_done: boolean;
    speaking_done: boolean;
    completed: boolean;
  };
}

// ── Speaking card types ──────────────────────────────────────

export type SpeakingCardStage = 1 | 2 | 3 | 4;

export interface SpeakingCardTypeInfo {
  number: number;
  stage: SpeakingCardStage;
  title: string;
  description: string;
}

export const SPEAKING_CARD_TYPES: SpeakingCardTypeInfo[] = [
  // Stage 1 — Pronunciation & Word Production
  { number: 1,  stage: 1, title: 'Repeat the Word',             description: 'Student hears the word and repeats it. Pronunciation practice.' },
  { number: 2,  stage: 1, title: 'Say the Definition',          description: 'Student reads a simple definition aloud in their own words.' },
  { number: 3,  stage: 1, title: 'Use it in a Sentence',        description: 'Student makes their own sentence using the target word.' },
  { number: 4,  stage: 1, title: 'Word Family Production',      description: 'Student produces the word in different forms: compile / compiler / compilation.' },
  // Stage 2 — Explaining Concepts
  { number: 5,  stage: 2, title: 'Explain in Simple English',   description: 'Student explains a CS concept using basic English.' },
  { number: 6,  stage: 2, title: 'Describe a Process',          description: 'Student describes a step-by-step process using first/then/finally.' },
  { number: 7,  stage: 2, title: 'Give an Analogy',             description: 'Student explains a CS concept using a real-world analogy.' },
  { number: 8,  stage: 2, title: 'Explain from Code',           description: 'Student reads a code snippet and explains what it does.' },
  // Stage 3 — Conversational Use
  { number: 9,  stage: 3, title: 'Answer a Technical Question', description: 'Student answers a question an interviewer or colleague might ask.' },
  { number: 10, stage: 3, title: 'Ask for Clarification',       description: 'Student practises asking clarifying questions naturally.' },
  { number: 11, stage: 3, title: 'Mini Dialogue',               description: 'Student plays one speaker in a short scripted dialogue.' },
  { number: 12, stage: 3, title: 'Explain to a Non-Technical Person', description: 'Student adapts their explanation for a non-CS audience.' },
  // Stage 4 — Extended Speaking
  { number: 13, stage: 4, title: 'Short Presentation (1 min)', description: 'Student gives a 1-minute explanation of a CS topic.' },
  { number: 14, stage: 4, title: 'Compare Two Concepts',        description: 'Student compares and contrasts two CS concepts clearly.' },
  { number: 15, stage: 4, title: 'Technical Interview Simulation', description: 'Student answers a real-style technical interview question.' },
  { number: 16, stage: 4, title: 'Teach it Back',               description: 'Student explains the full concept as if teaching a classmate.' },
];

export const SPEAKING_STAGE_LABELS: Record<SpeakingCardStage, string> = {
  1: 'Stage 1 — Pronunciation & Word Production',
  2: 'Stage 2 — Explaining Concepts',
  3: 'Stage 3 — Conversational Use',
  4: 'Stage 4 — Extended Speaking',
};

export interface SpeakingCard {
  id: string;
  lesson_id: string;
  course_id: string;
  module_id: string;
  teacher_id: string;
  card_type: number;
  card_stage: SpeakingCardStage;
  title: string;
  description?: string;
  position: number;
  linked_listening_card_id?: string;
  prompt: string;
  hints?: string[];
  example_answer?: string;
  target_words?: string[];
  eval_accuracy: boolean;
  eval_fluency: boolean;
  eval_vocabulary: boolean;
  eval_clarity: boolean;
  scenario?: string;
  partner_lines?: Array<{ speaker: string; line: string }>;
  created_at?: string;
}

export type SpeakingCardFormData = Omit<SpeakingCard, 'id' | 'created_at'>;