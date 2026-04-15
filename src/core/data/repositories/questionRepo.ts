import { useQuery } from '@tanstack/react-query'
import { questions as seedQuestions } from '../seed'
import type { Question, Subject, Grade, QuestionType, Difficulty } from '../types'
import { useContentStore } from '@/core/store/contentStore'

function getSource(): Question[] {
  const stored = useContentStore.getState().questions
  return stored.length > 0 ? stored : seedQuestions
}

export async function getQuestions(filters?: {
  subject?: Subject
  grade?: Grade
  type?: QuestionType
  difficulty?: Difficulty
}) {
  let result = [...getSource()]
  if (filters?.subject)
    result = result.filter((q) => q.subject === filters.subject)
  if (filters?.grade) result = result.filter((q) => q.grade === filters.grade)
  if (filters?.type) result = result.filter((q) => q.type === filters.type)
  if (filters?.difficulty)
    result = result.filter((q) => q.difficulty === filters.difficulty)
  return result
}

export async function getQuestion(id: string) {
  return getSource().find((q) => q.id === id) ?? null
}

export async function getQuestionsByIds(ids: string[]) {
  const all = getSource()
  return ids.map((id) => all.find((q) => q.id === id)).filter(Boolean) as Question[]
}

export function useQuestions(filters?: {
  subject?: Subject
  grade?: Grade
  type?: QuestionType
  difficulty?: Difficulty
}) {
  return useQuery({
    queryKey: ['questions', filters],
    queryFn: () => getQuestions(filters),
  })
}

export function useQuestionsByIds(ids: string[]) {
  return useQuery({
    queryKey: ['questions', 'byIds', ids],
    queryFn: () => getQuestionsByIds(ids),
    enabled: ids.length > 0,
  })
}
