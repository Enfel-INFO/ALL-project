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
  READING = 'Reading',
  VIDEO = 'Video',
  LISTENING = 'Listening',
  SPEAKING = 'Speaking',
  EXERCISE = 'Exercise',
}

export interface VocabularyTerm {
  term: string;
  definition: string;
  example: string;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  type: LessonType;
  duration: string;
  content: string;
  videoUrl?: string;
  vocabulary: VocabularyTerm[];
  completed?: boolean;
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