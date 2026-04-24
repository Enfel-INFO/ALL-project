// src/types/dashboard.ts
export enum UserRole {
  STUDENT = 'STUDENT',
  TEACHER = 'TEACHER',
}

export interface DashboardUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  streak: number;
  points: number;
  level: number;
  

}

export enum LessonType {
  READING   = 'Reading',
  VIDEO     = 'Video',
  LISTENING = 'Listening',
  SPEAKING  = 'Speaking',
  EXERCISE  = 'Exercise',
}

export interface VocabularyTerm {
  term: string;
  definition: string;
  example: string;
}

export interface QuizOption {
  id: string;
  text: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: QuizOption[];
  correctOptionId: string;
  explanation: string;
}

export interface AudioData {
  title: string;
  subtitle: string;
  transcript: string;
  durationSeconds: number;
  // In production this will be a real URL like /audio/lesson-l2.mp3
  audioUrl?: string;
}

export interface CodeSnippet {
  language: string;   // e.g. "javascript", "python"
  code: string;
  comment?: string;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  type: LessonType;
  duration: string;

  // Reading / Speaking
  content?: string;

  // Reading — optional code block
  codeSnippet?: CodeSnippet;

  // Video
  videoUrl?: string;

  // Listening
  audio?: AudioData;

  // Speaking
  prompt?: string;
  hints?: string[];

  // Exercise / Quiz
  questions?: QuizQuestion[];
  

  vocabulary: VocabularyTerm[];
  completed?: boolean;
   assessmentDone?: boolean;
}

export interface Module {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
}

export interface DashboardCourse {
  id: string;
  title: string;
  description: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  thumbnail: string;
  duration: string;
  enrollmentCount: number;
  rating: number;
  modules: Module[];
  progress?: number;
}

export interface EvaluationResult {
  transcript: string;
  overallScore: number;
  breakdown: {
    accuracy: number;
    clarity: number;
    vocabulary: number;
    fluency: number;
  };
  feedback: string;
  strengths: string[];
  improvements: string[];
}