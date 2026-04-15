import { NavLink, useNavigate } from 'react-router-dom'
import { AnimatedOutlet } from './AnimatedOutlet'
import { useAuthStore } from '@/core/store/authStore'

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: '📊', end: true },
  { to: '/admin/courses', label: 'Courses', icon: '📚' },
  { to: '/admin/questions', label: 'Questions', icon: '❓' },
  { to: '/admin/games', label: 'Games', icon: '🎮' },
  { to: '/admin/exams', label: 'Exams', icon: '📝' },
  { to: '/admin/data', label: 'Data', icon: '💾' },
]

export function AdminLayout() {
  const currentUser = useAuthStore((s) => s.currentUser)
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen mesh-bg">
      <header className="glass border-b border-white/5 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <span className="font-extrabold text-xl bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              EduLearn Admin
            </span>
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
                      isActive
                        ? 'bg-purple-500/15 text-purple-300 shadow-sm shadow-purple-500/10'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                    }`
                  }
                >
                  <span className="text-base">{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-xs font-bold text-white">
                {currentUser?.name?.[0]}
              </div>
              <span className="text-sm text-slate-300 hidden sm:block">{currentUser?.name}</span>
            </div>
            <button
              onClick={handleLogout}
              className="text-sm text-slate-500 hover:text-slate-300 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 glass border-t border-white/5 z-20">
        <div className="flex justify-around py-2 overflow-x-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center px-2 py-1.5 rounded-xl text-[10px] transition-all duration-300 shrink-0 ${
                  isActive ? 'text-purple-400' : 'text-slate-500'
                }`
              }
            >
              <span className="text-lg mb-0.5">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8 pb-24 md:pb-8">
        <AnimatedOutlet />
      </main>
    </div>
  )
}
