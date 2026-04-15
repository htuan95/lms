import { users as seedUsers } from '../seed'
import type { Role } from '../types'

export async function getUsers(filters?: { role?: Role }) {
  let result = [...seedUsers]
  if (filters?.role) result = result.filter((u) => u.role === filters.role)
  return result
}

export async function getUser(id: string) {
  return seedUsers.find((u) => u.id === id) ?? null
}
