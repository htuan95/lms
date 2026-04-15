// === USERS ===
export type Role = 'student' | 'parent' | 'admin'

export interface User {
  id: string
  name: string
  role: Role
  avatarUrl?: string
  parentOf?: string[] // parent → student IDs
  createdAt: string
}

// === CONTENT ===
export type Subject = 'math' | 'science'
export type Grade = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9

export interface Slide {
  id: string
  type: 'image' | 'video' | 'text'
  content: string // URL or markdown
  order: number
}

export interface Course {
  id: string
  title: string
  subject: Subject
  grade: Grade
  topic: string
  description: string
  slides: Slide[]
  gameIds: string[]
  examIds: string[]
  thumbnailUrl: string
}

// === QUESTIONS ===
export type QuestionType = 'multiple_choice' | 'missing_letters' | 'fill_blank'
export type Difficulty = 'easy' | 'medium' | 'hard'

export interface Question {
  id: string
  type: QuestionType
  subject: Subject
  grade: Grade
  topic: string
  difficulty: Difficulty
  prompt: string
  imageUrl?: string
  options?: string[] // for multiple_choice
  answer: string
  hint?: string
}

// === GAMES & EXAMS ===
export type GameType = 'flip' | 'drag' | 'quiz' | 'fill' | 'match' | 'whack'

export interface Game {
  id: string
  title: string
  type: GameType
  courseId: string
  questionIds: string[]
  config: Record<string, unknown>
}

export interface Exam {
  id: string
  title: string
  courseId: string
  questionIds: string[]
  timeLimitMinutes: number
  passingScore: number
}

// === PROGRESS ===
export interface GameResult {
  id: string
  userId: string
  gameId: string
  score: number
  maxScore: number
  completedAt: string
}

export interface ExamAnswer {
  questionId: string
  answer: string
  correct: boolean
}

export interface ExamResult {
  id: string
  userId: string
  examId: string
  score: number
  maxScore: number
  answers: ExamAnswer[]
  startedAt: string
  completedAt: string
}
