// src/types/listeningCards.ts

export type CardStage = 1 | 2 | 3 | 4;

export interface CardTypeInfo {
  number: number;      // 1–24
  stage: CardStage;
  title: string;
  description: string;
  fields: CardFieldKey[];  // which content fields this card type uses
}

export type CardFieldKey =
  | 'tts_text'
  | 'transcript'
  | 'word_bank'
  | 'options'
  | 'correct_answer'
  | 'speakers'
  | 'layers'
  | 'questions'
  | 'note_template'
  | 'pre_teach_words';

export const CARD_TYPES: CardTypeInfo[] = [
  // Stage 1
  { number: 1,  stage: 1, title: 'Hear the Word + See It',          description: 'Student hears a term at slow/normal/natural speed. No quiz.',         fields: ['tts_text'] },
  { number: 2,  stage: 1, title: 'Word + Simple Definition',         description: 'Term then a simple definition using basic English.',                   fields: ['tts_text', 'transcript'] },
  { number: 3,  stage: 1, title: 'Word in a Sentence',               description: 'Word alone, then 2 example sentences in context.',                     fields: ['tts_text', 'transcript'] },
  { number: 4,  stage: 1, title: 'Which Word Did You Hear?',         description: 'Student hears one word and selects it from 3 options.',                fields: ['tts_text', 'options', 'correct_answer'] },
  { number: 5,  stage: 1, title: 'Hear Abbreviation + Full Form',    description: 'Abbreviation spoken then its full expanded form.',                     fields: ['tts_text', 'transcript'] },
  { number: 6,  stage: 1, title: 'Word Family Group',                description: 'Related words from same root spoken together.',                        fields: ['tts_text', 'transcript'] },
  // Stage 2
  { number: 7,  stage: 2, title: 'Explanation with Visual Support',  description: 'Explanation with optional diagram description.',                       fields: ['tts_text', 'transcript'] },
  { number: 8,  stage: 2, title: 'Step-by-Step Process',             description: 'Sequential steps using first/then/finally structure.',                 fields: ['tts_text', 'transcript'] },
  { number: 9,  stage: 2, title: 'Definition Built Slowly',          description: 'Concept explained in 3 layers — simple to technical.',                 fields: ['layers'] },
  { number: 10, stage: 2, title: 'Analogy Explanation',              description: 'Real-life analogy then connects to CS concept.',                       fields: ['tts_text', 'transcript'] },
  { number: 11, stage: 2, title: 'Keyword Spotting',                 description: 'Student clicks words from a bank as they hear them.',                  fields: ['tts_text', 'word_bank', 'transcript'] },
  { number: 12, stage: 2, title: 'Fill the Gap While Listening',     description: 'Explanation with a missing word the student selects.',                 fields: ['tts_text', 'options', 'correct_answer', 'transcript'] },
  // Stage 3
  { number: 13, stage: 3, title: 'Two-Person Technical Dialogue',    description: 'Natural conversation between two named speakers.',                     fields: ['speakers', 'tts_text', 'transcript'] },
  { number: 14, stage: 3, title: 'Question & Answer Pattern',        description: 'Technical question then model answer.',                                fields: ['tts_text', 'transcript'] },
  { number: 15, stage: 3, title: 'Conversation with Hidden Transcript', description: 'Listen first, answer questions, then reveal transcript.',           fields: ['tts_text', 'transcript', 'questions'] },
  { number: 16, stage: 3, title: 'Asking for Clarification',         description: 'Phrases for asking clarification heard in context.',                   fields: ['tts_text', 'transcript'] },
  { number: 17, stage: 3, title: 'Problem-Solving Dialogue',         description: 'Two developers thinking through a real problem.',                      fields: ['speakers', 'tts_text', 'transcript'] },
  { number: 18, stage: 3, title: 'Predict What Comes Next',          description: 'Audio stops — student predicts — audio continues.',                    fields: ['tts_text', 'options', 'correct_answer', 'transcript'] },
  // Stage 4
  { number: 19, stage: 4, title: 'Mini Lecture (2–3 minutes)',       description: 'Short lecture then 2–3 comprehension questions.',                      fields: ['tts_text', 'transcript', 'questions'] },
  { number: 20, stage: 4, title: 'Note-Taking While Listening',      description: 'Student fills a note template as they listen.',                        fields: ['tts_text', 'transcript', 'note_template'] },
  { number: 21, stage: 4, title: 'Main Idea vs Details',             description: 'Student categorises heard info into main vs detail.',                  fields: ['tts_text', 'transcript', 'questions'] },
  { number: 22, stage: 4, title: 'Lecture with Signpost Words',      description: 'Signpost words highlighted — student clicks when they hear one.',      fields: ['tts_text', 'word_bank', 'transcript'] },
  { number: 23, stage: 4, title: 'Compare Two Explanations',         description: 'Two speakers explain the same concept — student finds similarities/differences.', fields: ['speakers', 'tts_text', 'transcript', 'questions'] },
  { number: 24, stage: 4, title: 'Real Tech Talk Clip',              description: 'Real-world clip, pre-taught vocabulary, then questions.',              fields: ['pre_teach_words', 'tts_text', 'transcript', 'questions'] },
];

export const STAGE_LABELS: Record<CardStage, string> = {
  1: 'Stage 1 — Hearing & Recognizing CS Words',
  2: 'Stage 2 — Following a Technical Explanation',
  3: 'Stage 3 — Understanding Technical Conversations',
  4: 'Stage 4 — Understanding CS Lectures & Talks',
};

// Shape stored in DB (mirrors the table columns)
export interface ListeningCard {
  id: string;
  lesson_id: string;
  course_id: string;
  module_id: string;
  teacher_id: string;
  card_type: number;
  card_stage: CardStage;
  title: string;
  description?: string;
  audio_source: 'tts' | 'upload';
  tts_text?: string;
  audio_url?: string;
  audio_duration?: number;
  transcript?: string;
  word_bank?: string[];
  options?: Array<{ id: string; text: string }>;
  correct_answer?: string;
  speakers?: Array<{ name: string; color: string }>;
  layers?: string[];
  questions?: Array<{ id: string; question: string; answer?: string }>;
  note_template?: { topic?: string; mainIdea?: string; example?: string; keyTerm?: string };
  pre_teach_words?: Array<{ word: string; definition: string }>;
  created_at?: string;
}

// Form state used by the teacher form
export type ListeningCardFormData = Omit<ListeningCard, 'id' | 'created_at'>;