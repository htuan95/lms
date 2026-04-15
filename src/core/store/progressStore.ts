import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import localforage from 'localforage'
import type { GameResult, ExamResult } from '@/core/data/types'

interface ProgressState {
  gameResults: GameResult[]
  examResults: ExamResult[]
  addGameResult: (result: GameResult) => void
  addExamResult: (result: ExamResult) => void
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      gameResults: [],
      examResults: [],
      addGameResult: (result) =>
        set((state) => ({ gameResults: [...state.gameResults, result] })),
      addExamResult: (result) =>
        set((state) => ({ examResults: [...state.examResults, result] })),
    }),
    {
      name: 'lms-progress',
      storage: createJSONStorage(() => localforage),
    },
  ),
)
