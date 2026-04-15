import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/core/store/authStore'
import { users } from '@/core/data/seed'
import { motion } from 'framer-motion'
import type { User } from '@/core/data/types'

const roleConfig = {
  student: {
    label: 'Student',
    gradient: 'from-blue-500 to-cyan-500',
    shadow: 'shadow-blue-500/20',
    icon: '🎓',
  },
  parent: {
    label: 'Parent',
    gradient: 'from-emerald-500 to-green-500',
    shadow: 'shadow-emerald-500/20',
    icon: '👨‍👩‍👧',
  },
  admin: {
    label: 'Admin',
    gradient: 'from-purple-500 to-pink-500',
    shadow: 'shadow-purple-500/20',
    icon: '⚙️',
  },
} as const

export function LoginPage() {
  const login = useAuthStore((s) => s.login)
  const navigate = useNavigate()

  function handleLogin(user: User) {
    login(user)
    navigate(`/${user.role}`)
  }

  return (
    <div className="min-h-screen mesh-bg flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl" />
      <div className="absolute top-10 right-1/4 text-5xl animate-float opacity-10">📚</div>
      <div className="absolute bottom-20 left-1/4 text-4xl animate-float opacity-10" style={{ animationDelay: '2s' }}>🎮</div>

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="w-full max-w-md relative z-10"
      >
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold gradient-text">
            EduLearn
          </h1>
          <p className="text-slate-400 mt-2 text-lg">
            Math & Science in English
          </p>
        </div>

        <div className="glass-card p-7 space-y-5">
          <h2 className="text-lg font-bold text-white text-center">
            Choose your account
          </h2>

          <div className="space-y-3">
            {users.map((user, i) => {
              const config = roleConfig[user.role]
              return (
                <motion.button
                  key={user.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + i * 0.1 }}
                  onClick={() => handleLogin(user)}
                  className={`w-full flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r ${config.gradient} text-white transition-all duration-300 hover:shadow-lg ${config.shadow} hover:scale-[1.02] active:scale-[0.98]`}
                >
                  <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-xl">
                    {config.icon}
                  </div>
                  <div className="text-left">
                    <div className="font-bold text-[15px]">{user.name}</div>
                    <div className="text-sm text-white/70">
                      {config.label}
                    </div>
                  </div>
                  <div className="ml-auto opacity-50">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
                  </div>
                </motion.button>
              )
            })}
          </div>

          <p className="text-xs text-slate-500 text-center pt-1">
            Demo — no password required
          </p>
        </div>
      </motion.div>
    </div>
  )
}
