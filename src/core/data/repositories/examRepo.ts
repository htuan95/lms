import { useQuery } from '@tanstack/react-query'
import { exams as seedExams } from '../seed'
import type { Exam } from '../types'
import { useContentStore } from '@/core/store/contentStore'

function getSource(): Exam[] {
  const stored = useContentStore.getState().exams
  return stored.length > 0 ? stored : seedExams
}

export async function getExams(filters?: { courseId?: string }) {
  let result = [...getSource()]
  if (filters?.courseId)
    result = result.filter((e) => e.courseId === filters.courseId)
  return result
}

export async function getExam(id: string) {
  return getSource().find((e) => e.id === id) ?? null
}

export function useExams(filters?: { courseId?: string }) {
  return useQuery({
    queryKey: ['exams', filters],
    queryFn: () => getExams(filters),
  })
}

export function useExam(id: string) {
  return useQuery({
    queryKey: ['exam', id],
    queryFn: () => getExam(id),
  })
}
