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
  // ─────────────────────────────────────────────────
  // COURSE 1 — Programming Fundamentals in English
  // ─────────────────────────────────────────────────
  {
    id: 'c1',
    title: 'Programming Fundamentals in English',
    description: 'Master essential English vocabulary for programming. Learn to explain code clearly and collaborate globally.',
    level: 'Beginner',
    thumbnail: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&q=80',
    duration: '12 hours',
    enrollmentCount: 1240,
    rating: 4.8,
    progress: 35,
    modules: [
      {
        id: 'm1',
        title: 'Module 1 — Variables & Memory',
        description: 'Understand how to describe memory, assignment, and data types in professional English.',
        lessons: [
          {
            id: 'l1',
            title: 'What is a Variable?',
            description: 'Understand how to describe memory, assignment, and data types in professional English.',
            type: LessonType.READING,
            duration: '8m',
            content: `A variable is a named storage location in a program's memory. In technical English, we say a variable "holds" or "stores" a value. When we assign a value, we use the phrase "the variable is set to" or "the variable references."

In code review discussions, you might say: "This variable stores the user ID and is scoped to the function."`,
            codeSnippet: {
              language: 'javascript',
              code: 'const userId = "u_42";',
              comment: '// scoped to function — holds the user identifier',
            },
            vocabulary: [
              {
                term: 'Variable',
                definition: 'A named container that holds a value in memory.',
                example: 'The variable "count" stores the number of iterations.',
              },
              {
                term: 'Assignment',
                definition: 'The act of giving a value to a variable.',
                example: 'We assign the result of the API call to "data".',
              },
              {
                term: 'Scope',
                definition: 'The region of code where a variable is accessible.',
                example: 'This variable is out of scope in the global context.',
              },
            ],
          },
          {
            id: 'l2',
            title: 'Listening: Code Review Discussion',
            description: 'Listen to a senior developer explain a code review comment. Focus on how technical feedback is delivered professionally.',
            type: LessonType.LISTENING,
            duration: '6m',
            audio: {
              title: 'Code Review Discussion',
              subtitle: 'Senior Dev × Junior Dev — 5:42',
              transcript: `Hello everyone, welcome to this code review session. Today we're going to walk through some common patterns I noticed in the pull request. First, let's talk about variable naming. I see you used single letter variables like x and y throughout the function. In professional code, we prefer descriptive names that communicate intent. Instead of x, consider using userCount or totalResults. This makes the code self-documenting and much easier for your teammates to understand. Next, I noticed the function is doing too many things at once. This violates the single responsibility principle. In technical English, we say a function should do one thing and do it well. Let's discuss how we can refactor this into smaller, focused helper functions.`,
              durationSeconds: 342,
            },
            vocabulary: [
              {
                term: 'Pull Request',
                definition: 'A proposed change submitted for review before merging into the main codebase.',
                example: 'Please submit a pull request with your changes.',
              },
              {
                term: 'Refactor',
                definition: 'Restructuring existing code without changing its external behavior.',
                example: 'We should refactor this module to improve readability.',
              },
              {
                term: 'Self-documenting',
                definition: 'Code that is clear enough to explain its own purpose without comments.',
                example: 'Using descriptive variable names makes code self-documenting.',
              },
            ],
          },
          {
            id: 'l3',
            title: 'Speaking: Explain a Variable',
            description: 'Practice explaining what a variable is using a clear analogy. You\'ll be evaluated on vocabulary, clarity, and fluency.',
            type: LessonType.SPEAKING,
            duration: '5m',
            content: 'Explain what a variable is to a non-technical person using a real-world analogy.',
            prompt: 'Explain what a variable is to a non-technical person using a real-world analogy.',
            hints: ['container', 'memory', 'assignment', 'holds a value'],
            vocabulary: [],
          },
          {
            id: 'l4',
            title: 'Quiz: Variables & Scope',
            description: 'Test your understanding of variable terminology with these multiple-choice questions.',
            type: LessonType.EXERCISE,
            duration: '5m',
            questions: [
              {
                id: 'q1',
                question: 'Which phrase best describes "assigning a value to a variable" in a code review context?',
                options: [
                  { id: 'a', text: 'The variable is deleted.' },
                  { id: 'b', text: 'The variable is set to a value.' },
                  { id: 'c', text: 'The variable is compiled.' },
                  { id: 'd', text: 'The variable is exported.' },
                ],
                correctOptionId: 'b',
                explanation: 'In professional technical English, "set to" is the standard phrasing for assignment operations.',
              },
              {
                id: 'q2',
                question: 'What does "scope" refer to in programming English?',
                options: [
                  { id: 'a', text: 'The size of a variable in memory.' },
                  { id: 'b', text: 'The speed of a function.' },
                  { id: 'c', text: 'The region where a variable is accessible.' },
                  { id: 'd', text: 'The type of a variable.' },
                ],
                correctOptionId: 'c',
                explanation: 'Scope defines the part of the code where a variable can be accessed or referenced.',
              },
            ],
            vocabulary: [],
          },
        ],
      },
      {
        id: 'm2',
        title: 'Module 2 — Functions & Algorithms',
        description: 'Learn to discuss functions, return values, and algorithms in professional technical English.',
        lessons: [
          {
            id: 'l5',
            title: 'Functions: The Language of Logic',
            description: 'How to describe what a function does, its parameters, and its return value.',
            type: LessonType.READING,
            duration: '10m',
            content: `A function is a reusable block of code that performs a specific task. In technical English, we say a function "takes" parameters, "processes" data, and "returns" a result. When documenting a function, use phrases like "accepts", "receives", or "expects" for inputs and "returns" or "yields" for outputs.`,
            codeSnippet: {
              language: 'javascript',
              code: `function calculateTotal(price, taxRate) {
  return price * (1 + taxRate);
}`,
              comment: '// accepts price and taxRate, returns the total with tax',
            },
            vocabulary: [
              {
                term: 'Parameter',
                definition: 'A variable defined in a function signature that receives a passed value.',
                example: 'The function expects two parameters: userId and role.',
              },
              {
                term: 'Return value',
                definition: 'The output a function produces after execution.',
                example: 'This method returns a boolean indicating success.',
              },
            ],
          },
          {
            id: 'l6',
            title: 'Video: Explaining Algorithms',
            description: 'Watch how a senior engineer explains algorithm complexity in a presentation.',
            type: LessonType.VIDEO,
            duration: '8m',
            videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
            vocabulary: [
              {
                term: 'Algorithm',
                definition: 'A step-by-step procedure for solving a problem.',
                example: 'The sorting algorithm optimized our data processing pipeline.',
              },
            ],
          },
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────────
  // COURSE 2 — Technical Writing for Developers
  // ─────────────────────────────────────────────────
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
    modules: [
      {
        id: 'm3',
        title: 'Module 1 — Communication Patterns',
        description: 'Daily standups, code reviews, and async communication.',
        lessons: [
          {
            id: 'l7',
            title: 'Listening: Daily Stand-up Meeting',
            description: 'Listen to a real-world stand-up meeting and identify key phrases for daily status updates.',
            type: LessonType.LISTENING,
            duration: '5m',
            audio: {
              title: 'Daily Stand-up Meeting',
              subtitle: 'Dev Team — Morning Sync',
              transcript: `Alright everyone, let's keep this quick. Yesterday I finished implementing the authentication middleware and wrote unit tests for the login endpoint. All tests are passing. Today I'm planning to work on the password reset flow and integrate with the email service. No blockers on my end. Next, Sarah, you're up. Thanks. Yesterday I reviewed three pull requests and left detailed feedback. The main issue I flagged was a potential race condition in the async handler. Today I'll be pairing with Tom to debug the database connection timeout errors we've been seeing in staging. My blocker is I need access to the staging logs, can someone help me with that after the standup? Perfect. Tom, you're last. Yesterday I traced the connection timeout to a misconfigured connection pool. We had the maximum connections set too low. Today I'll deploy the fix to staging and monitor it. No blockers.`,
              durationSeconds: 298,
            },
            vocabulary: [
              {
                term: 'Blocker',
                definition: 'An issue preventing progress on a task.',
                example: 'The missing API key is my current blocker.',
              },
              {
                term: 'Race condition',
                definition: 'A bug where behavior depends on timing between concurrent operations.',
                example: 'We found a race condition in the payment handler.',
              },
              {
                term: 'Connection pool',
                definition: 'A cache of database connections maintained for reuse.',
                example: 'We increased the connection pool size to fix the timeout.',
              },
            ],
          },
          {
            id: 'l8',
            title: 'Speaking: Daily Stand-up',
            description: 'Practice giving a professional stand-up update. Cover what you did yesterday, today\'s plan, and any blockers.',
            type: LessonType.SPEAKING,
            duration: '5m',
            content: 'Give a 30-second stand-up update as if you\'re reporting to your team on a feature you\'re building.',
            prompt: 'Give a 30-second stand-up update as if you\'re reporting to your team on a feature you\'re building.',
            hints: ["yesterday I", "today I'm planning to", "my blocker is", "no blockers"],
            vocabulary: [],
          },
          {
            id: 'l9',
            title: 'Listening: Technical Interview',
            description: 'Listen to a mock technical interview. Pay attention to how the candidate structures answers.',
            type: LessonType.LISTENING,
            duration: '7m',
            audio: {
              title: 'Mock Technical Interview',
              subtitle: 'Software Engineer Interview',
              transcript: `Can you explain the difference between a stack and a queue? Sure. A stack is a linear data structure that follows the Last In First Out principle, or LIFO. Think of it like a stack of plates. The last plate you put on top is the first one you remove. Common operations are push, which adds to the top, and pop, which removes from the top. A queue, on the other hand, follows the First In First Out principle, or FIFO. Imagine a line at a coffee shop. The first person in line is the first to be served. The main operations are enqueue, which adds to the back, and dequeue, which removes from the front. In terms of applications, stacks are great for function call management, that's actually how the call stack in your browser works, and for undo operations in text editors. Queues are commonly used in task scheduling, message brokers like RabbitMQ, and handling asynchronous requests in web servers.`,
              durationSeconds: 420,
            },
            vocabulary: [
              {
                term: 'LIFO',
                definition: 'Last In First Out — the ordering principle of a stack.',
                example: 'The call stack operates on LIFO: the most recent function returns first.',
              },
              {
                term: 'FIFO',
                definition: 'First In First Out — the ordering principle of a queue.',
                example: 'Message queues use FIFO to process tasks in order.',
              },
              {
                term: 'Enqueue / Dequeue',
                definition: 'Operations to add to / remove from a queue.',
                example: 'We enqueue jobs from the API and dequeue them in the worker.',
              },
            ],
          },
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────────
  // COURSE 3 — Data Structures Explained
  // ─────────────────────────────────────────────────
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
    modules: [
      {
        id: 'm4',
        title: 'Module 1 — Arrays & Linked Lists',
        description: 'Learn to describe sequential data structures in technical English.',
        lessons: [
          {
            id: 'l10',
            title: 'Reading: Arrays in Technical English',
            description: 'How to professionally describe array operations, indices, and traversal.',
            type: LessonType.READING,
            duration: '10m',
            content: `An array is a contiguous block of memory that stores elements of the same type. In technical English, we say an array "holds" multiple values and we "access" them by index. When discussing arrays in interviews or code reviews, use phrases like "zero-indexed", "iterate over", "traverse", and "random access".`,
            codeSnippet: {
              language: 'javascript',
              code: `const scores = [92, 87, 95, 78];
const highest = scores[2]; // index-based access`,
              comment: '// zero-indexed array — element at index 2 is 95',
            },
            vocabulary: [
              {
                term: 'Index',
                definition: 'The numerical position of an element in an array, starting from 0.',
                example: 'Access the first element using index zero.',
              },
              {
                term: 'Traverse',
                definition: 'To visit each element of a data structure in a systematic order.',
                example: 'We traverse the array to find the maximum value.',
              },
              {
                term: 'Random access',
                definition: 'The ability to access any element directly in constant time.',
                example: 'Arrays support random access, unlike linked lists.',
              },
            ],
          },
          {
            id: 'l11',
            title: 'Speaking: Explain Arrays vs Linked Lists',
            description: 'Explain the trade-offs between arrays and linked lists to an interviewer.',
            type: LessonType.SPEAKING,
            duration: '5m',
            content: 'Explain the key differences between arrays and linked lists, including time complexity trade-offs.',
            prompt: 'Explain the key differences between arrays and linked lists, including when you would use each one.',
            hints: ['contiguous memory', 'dynamic size', 'O(1) access', 'pointer traversal'],
            vocabulary: [],
          },
          {
            id: 'l12',
            title: 'Quiz: Data Structure Terminology',
            description: 'Test your ability to use correct terminology when discussing data structures.',
            type: LessonType.EXERCISE,
            duration: '5m',
            questions: [
              {
                id: 'q3',
                question: 'How do we correctly describe accessing the 3rd element of an array?',
                options: [
                  { id: 'a', text: 'Access element at index 3.' },
                  { id: 'b', text: 'Access element at index 2.' },
                  { id: 'c', text: 'Access the 3rd pointer.' },
                  { id: 'd', text: 'Dequeue the 3rd item.' },
                ],
                correctOptionId: 'b',
                explanation: 'Arrays are zero-indexed, so the 3rd element is at index 2.',
              },
              {
                id: 'q4',
                question: 'Which phrase correctly describes linked list traversal?',
                options: [
                  { id: 'a', text: 'We randomly access each node.' },
                  { id: 'b', text: 'We follow pointers from node to node.' },
                  { id: 'c', text: 'We index directly into the list.' },
                  { id: 'd', text: 'We pop elements from the list.' },
                ],
                correctOptionId: 'b',
                explanation: 'Linked lists require sequential traversal by following the next pointer of each node.',
              },
            ],
            vocabulary: [],
          },
        ],
      },
    ],
  },
];