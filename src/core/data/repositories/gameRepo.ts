import { useQuery } from '@tanstack/react-query'
import { games as seedGames } from '../seed'
import type { Game } from '../types'
import { useContentStore } from '@/core/store/contentStore'

function getSource(): Game[] {
  const stored = useContentStore.getState().games
  return stored.length > 0 ? stored : seedGames
}

export async function getGames(filters?: { courseId?: string }) {
  let result = [...getSource()]
  if (filters?.courseId)
    result = result.filter((g) => g.courseId === filters.courseId)
  return result
}

export async function getGame(id: string) {
  return getSource().find((g) => g.id === id) ?? null
}

export function useGames(filters?: { courseId?: string }) {
  return useQuery({
    queryKey: ['games', filters],
    queryFn: () => getGames(filters),
  })
}

export function useGame(id: string) {
  return useQuery({
    queryKey: ['game', id],
    queryFn: () => getGame(id),
  })
}
