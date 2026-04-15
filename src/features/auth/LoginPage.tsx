import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/core/store/authStore'
import { users } from '@/core/data/seed'
import type { User } from '@/core/data/types'

const roleLabels = {
  student: 'Student',
  parent: 'Parent',
  admin: 'Admin',
} as const

const roleColors = {
  student: 'bg-blue-500 hover:bg-blue-600',
  parent: 'bg-green-500 hover:bg-green-600',
  admin: 'bg-purple-500 hover:bg-purple-600',
} as const

export function LoginPage() {
  const login = useAuthStore((s) => s.login)
  const navigate = useNavigate()

  function handleLogin(user: User) {
    login(user)
    navigate(`/${user.role}`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            EduLearn
          </h1>
          <p className="text-gray-600 mt-2">
            Math & Science in English
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-800 text-center">
            Choose your account
          </h2>

          <div className="space-y-3">
            {users.map((user) => (
              <button
                key={user.id}
                onClick={() => handleLogin(user)}
                className={`w-full flex items-center gap-4 p-4 rounded-xl text-white transition-colors ${roleColors[user.role]}`}
              >
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-lg font-bold">
                  {user.name[0]}
                </div>
                <div className="text-left">
                  <div className="font-medium">{user.name}</div>
                  <div className="text-sm opacity-80">
                    {roleLabels[user.role]}
                  </div>
                </div>
              </button>
            ))}
          </div>

          <p className="text-xs text-gray-400 text-center pt-2">
            MVP — no password required
          </p>
        </div>
      </div>
    </div>
  )
}
