import { useQuery } from '@tanstack/react-query'
import { courses as seedCourses } from '../seed'
import type { Subject, Grade, Course } from '../types'
import { useContentStore } from '@/core/store/contentStore'

function getSource(): Course[] {
  const stored = useContentStore.getState().courses
  return stored.length > 0 ? stored : seedCourses
}

export async function getCourses(filters?: {
  subject?: Subject
  grade?: Grade
}) {
  let result = [...getSource()]
  if (filters?.subject)
    result = result.filter((c) => c.subject === filters.subject)
  if (filters?.grade) result = result.filter((c) => c.grade === filters.grade)
  return result
}

export async function getCourse(id: string) {
  return getSource().find((c) => c.id === id) ?? null
}

export function useCourses(filters?: { subject?: Subject; grade?: Grade }) {
  return useQuery({
    queryKey: ['courses', filters],
    queryFn: () => getCourses(filters),
  })
}

export function useCourse(id: string) {
  return useQuery({
    queryKey: ['course', id],
    queryFn: () => getCourse(id),
  })
}
