import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import localforage from 'localforage'
import type { Course, Question, Game, Exam } from '@/core/data/types'

interface ContentState {
  courses: Course[]
  questions: Question[]
  games: Game[]
  exams: Exam[]
  // Set all
  setCourses: (courses: Course[]) => void
  setQuestions: (questions: Question[]) => void
  setGames: (games: Game[]) => void
  setExams: (exams: Exam[]) => void
  // Add
  addCourse: (course: Course) => void
  addQuestion: (question: Question) => void
  addGame: (game: Game) => void
  addExam: (exam: Exam) => void
  // Update
  updateCourse: (id: string, data: Partial<Course>) => void
  updateQuestion: (id: string, data: Partial<Question>) => void
  updateGame: (id: string, data: Partial<Game>) => void
  updateExam: (id: string, data: Partial<Exam>) => void
  // Delete
  deleteCourse: (id: string) => void
  deleteQuestion: (id: string) => void
  deleteQuestions: (ids: string[]) => void
  deleteGame: (id: string) => void
  deleteExam: (id: string) => void
}

export const useContentStore = create<ContentState>()(
  persist(
    (set) => ({
      courses: [],
      questions: [],
      games: [],
      exams: [],
      setCourses: (courses) => set({ courses }),
      setQuestions: (questions) => set({ questions }),
      setGames: (games) => set({ games }),
      setExams: (exams) => set({ exams }),
      addCourse: (c) => set((s) => ({ courses: [...s.courses, c] })),
      addQuestion: (q) => set((s) => ({ questions: [...s.questions, q] })),
      addGame: (g) => set((s) => ({ games: [...s.games, g] })),
      addExam: (e) => set((s) => ({ exams: [...s.exams, e] })),
      updateCourse: (id, data) =>
        set((s) => ({ courses: s.courses.map((c) => (c.id === id ? { ...c, ...data } : c)) })),
      updateQuestion: (id, data) =>
        set((s) => ({ questions: s.questions.map((q) => (q.id === id ? { ...q, ...data } : q)) })),
      updateGame: (id, data) =>
        set((s) => ({ games: s.games.map((g) => (g.id === id ? { ...g, ...data } : g)) })),
      updateExam: (id, data) =>
        set((s) => ({ exams: s.exams.map((e) => (e.id === id ? { ...e, ...data } : e)) })),
      deleteCourse: (id) => set((s) => ({ courses: s.courses.filter((c) => c.id !== id) })),
      deleteQuestion: (id) => set((s) => ({ questions: s.questions.filter((q) => q.id !== id) })),
      deleteQuestions: (ids) => set((s) => ({ questions: s.questions.filter((q) => !ids.includes(q.id)) })),
      deleteGame: (id) => set((s) => ({ games: s.games.filter((g) => g.id !== id) })),
      deleteExam: (id) => set((s) => ({ exams: s.exams.filter((e) => e.id !== id) })),
    }),
    {
      name: 'lms-content',
      storage: createJSONStorage(() => localforage),
    },
  ),
)
