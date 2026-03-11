// src/dashboard/constants.ts
import { DashboardUser, DashboardCourse, LessonType, UserRole } from '../types/dashboard';
export const MOCK_DASHBOARD_USER: DashboardUser = {
  id: 'user_1',
  name: 'Alex Rivera',
  email: 'alex@tech.cs',
  role: UserRole.STUDENT,
  avatar: 'https://picsum.photos/seed/alex/200',
  streak: 12,
  points: 450,
  level: 4,
};

export const MOCK_COURSES: DashboardCourse[] = [
  {
    id: 'c1',
    title: 'Programming Fundamentals in English',
    description: 'Master essential English vocabulary and communication skills for programming. Learn to explain code and collaborate globally.',
    level: 'Beginner',
    thumbnail: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&q=80',
    duration: '12 hours',
    enrollmentCount: 1240,
    rating: 4.8,
    progress: 35,
    modules: [
      {
        id: 'm1',
        title: 'Introduction to Programming',
        description: 'Basic concepts and the language of logic.',
        lessons: [
          {
            id: 'l1',
            title: 'What is Programming?',
            description: 'A conceptual overview of programming terminology.',
            type: LessonType.READING,
            duration: '15m',
            content: 'Programming is the process of creating a set of instructions that tell a computer how to perform a task. It requires both technical knowledge and the ability to communicate complex ideas clearly.',
            vocabulary: [
              { term: 'Syntax', definition: 'The set of rules that defines the combinations of symbols that are considered to be correctly structured programs.', example: 'Python syntax is known for its readability and clean structure.' },
              { term: 'Algorithm', definition: 'A step-by-step procedure for solving a problem or accomplishing a task.', example: 'The sorting algorithm optimized our data processing pipeline.' },
            ],
          },
          {
            id: 'l2',
            title: 'Variables Explained',
            description: 'Learn how to describe memory storage and data assignment.',
            type: LessonType.VIDEO,
            duration: '10m',
            content: '',
            videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
            vocabulary: [
              { term: 'Assignment', definition: 'The act of giving a value to a variable using an operator.', example: 'We use the equals sign for variable assignment in most languages.' },
            ],
          },
          {
            id: 'l3',
            title: 'Explain Variables',
            description: 'Describe what a variable is to a non-technical person.',
            type: LessonType.SPEAKING,
            duration: '5m',
            content: 'Explain what a variable is using a real-world analogy.',
            vocabulary: [],
          },
        ],
      },
    ],
  },
  {
    id: 'c2',
    title: 'Technical Writing for Developers',
    description: 'Write clear documentation, code comments, and README files that communicate effectively with global teams.',
    level: 'Intermediate',
    thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80',
    duration: '8 hours',
    enrollmentCount: 850,
    rating: 4.9,
    progress: 0,
    modules: [],
  },
  {
    id: 'c3',
    title: 'Data Structures Explained',
    description: 'Discuss arrays, linked lists, stacks, and trees in professional English for high-level technical meetings.',
    level: 'Advanced',
    thumbnail: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80',
    duration: '15 hours',
    enrollmentCount: 620,
    rating: 4.7,
    progress: 0,
    modules: [],
  },
];