import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import localforage from 'localforage'
import type { User, Role } from '@/core/data/types'

interface AuthState {
  currentUser: User | null
  login: (user: User) => void
  logout: () => void
  switchRole: (role: Role) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      currentUser: null,
      login: (user) => set({ currentUser: user }),
      logout: () => set({ currentUser: null }),
      switchRole: (role) =>
        set((state) => {
          if (!state.currentUser) return state
          return { currentUser: { ...state.currentUser, role } }
        }),
    }),
    {
      name: 'lms-auth',
      storage: createJSONStorage(() => localforage),
    },
  ),
)
