import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/core/store/authStore'
import type { Role } from '@/core/data/types'

export function RoleGuard({ allowedRoles }: { allowedRoles: Role[] }) {
  const currentUser = useAuthStore((s) => s.currentUser)

  if (!currentUser) {
    return <Navigate to="/login" replace />
  }

  if (!allowedRoles.includes(currentUser.role)) {
    return <Navigate to={`/${currentUser.role}`} replace />
  }

  return <Outlet />
}
