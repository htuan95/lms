import { useAuthStore } from '@/core/store/authStore'
import { useProgressStore } from '@/core/store/progressStore'
import { games as seedGames, exams as seedExams } from '@/core/data/seed'
import { motion } from 'framer-motion'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

const achievements = [
  { id: 'first-game', label: 'First Game', icon: '🎮', check: (g: number) => g >= 1 },
  { id: '5-games', label: '5 Games Played', icon: '🏅', check: (g: number) => g >= 5 },
  { id: 'first-exam', label: 'First Exam', icon: '📝', check: (_g: number, e: number) => e >= 1 },
  { id: 'perfect', label: 'Perfect Score', icon: '💯', check: (_g: number, _e: number, hasPerfect: boolean) => hasPerfect },
]

const statCards = [
  { key: 'games', label: 'Games Played', icon: '🎮', gradient: 'from-blue-500 to-cyan-500' },
  { key: 'exams', label: 'Exams Taken', icon: '📝', gradient: 'from-emerald-500 to-green-500' },
  { key: 'avg', label: 'Avg Score', icon: '⭐', gradient: 'from-purple-500 to-pink-500' },
  { key: 'total', label: 'Total Activities', icon: '🔥', gradient: 'from-amber-500 to-orange-500' },
]

const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } }
const fadeUp = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.4 } } }

export function StudentDashboard() {
  const user = useAuthStore((s) => s.currentUser)
  const gameResults = useProgressStore((s) => s.gameResults)
  const examResults = useProgressStore((s) => s.examResults)

  const myGames = gameResults.filter((r) => r.userId === user?.id)
  const myExams = examResults.filter((r) => r.userId === user?.id)

  const avgScore =
    myExams.length > 0
      ? Math.round(
          myExams.reduce((sum, r) => sum + (r.score / r.maxScore) * 100, 0) /
            myExams.length,
        )
      : 0

  const hasPerfect = [...myGames, ...myExams].some((r) => r.score === r.maxScore && r.maxScore > 0)

  const statValues: Record<string, string> = {
    games: String(myGames.length),
    exams: String(myExams.length),
    avg: `${avgScore}%`,
    total: String(myGames.length + myExams.length),
  }

  // Chart data: last 7 activities
  const allResults = [...myGames, ...myExams]
    .sort((a, b) => a.completedAt.localeCompare(b.completedAt))
    .slice(-7)
    .map((r, i) => ({
      name: `#${i + 1}`,
      score: Math.round((r.score / r.maxScore) * 100),
    }))

  // Lookup maps
  const gameMap = new Map(seedGames.map((g) => [g.id, g]))
  const examMap = new Map(seedExams.map((e) => [e.id, e]))

  return (
    <div>
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-extrabold text-white">
          Welcome back, <span className="gradient-text">{user?.name}</span>! 👋
        </h1>
        <p className="text-slate-400 mt-1">Here's your learning progress overview</p>
      </motion.div>

      {/* Stats cards */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 sm:grid-cols-4 gap-4"
      >
        {statCards.map((stat) => (
          <motion.div
            key={stat.key}
            variants={fadeUp}
            className="glass-card p-5 group"
          >
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center text-lg mb-3 group-hover:scale-110 transition-transform`}>
              {stat.icon}
            </div>
            <div className="text-3xl font-extrabold text-white">{statValues[stat.key]}</div>
            <div className="text-sm text-slate-400 mt-1">{stat.label}</div>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {/* Progress Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <span className="text-xl">📈</span> Score Progress
          </h2>
          {allResults.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={allResults}>
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(value) => [`${value}%`, 'Score']}
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                />
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#818cf8" />
                    <stop offset="100%" stopColor="#6366f1" />
                  </linearGradient>
                </defs>
                <Bar dataKey="score" fill="url(#barGrad)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-slate-500 text-sm py-8 text-center">
              Play games or take exams to see your progress chart.
            </p>
          )}
        </motion.div>

        {/* Achievements */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-6"
        >
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <span className="text-xl">🏆</span> Achievements
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {achievements.map((a) => {
              const unlocked = a.check(myGames.length, myExams.length, hasPerfect)
              return (
                <div
                  key={a.id}
                  className={`p-4 rounded-2xl border text-center transition-all duration-300 ${
                    unlocked
                      ? 'border-amber-500/30 bg-amber-500/10 shadow-sm shadow-amber-500/10'
                      : 'border-white/5 bg-white/3 opacity-40'
                  }`}
                >
                  <div className={`text-3xl ${unlocked ? 'animate-float' : ''}`} style={{ animationDuration: '4s' }}>{a.icon}</div>
                  <div className="text-xs font-semibold mt-2 text-slate-300">
                    {a.label}
                  </div>
                </div>
              )
            })}
          </div>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-6 glass-card p-6"
      >
        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <span className="text-xl">⏱️</span> Recent Activity
        </h2>
        {myGames.length === 0 && myExams.length === 0 ? (
          <p className="text-slate-500 text-sm">
            No activity yet. Start learning!
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b border-white/5">
                  <th className="pb-3 font-medium">Type</th>
                  <th className="pb-3 font-medium">Name</th>
                  <th className="pb-3 font-medium text-right">Score</th>
                  <th className="pb-3 font-medium text-right">Date</th>
                </tr>
              </thead>
              <tbody>
                {[...myGames.map((r) => ({ ...r, _type: 'game' as const })), ...myExams.map((r) => ({ ...r, _type: 'exam' as const }))]
                  .sort((a, b) => b.completedAt.localeCompare(a.completedAt))
                  .slice(0, 8)
                  .map((r) => {
                    const name =
                      r._type === 'game'
                        ? gameMap.get((r as typeof myGames[0]).gameId)?.title ?? (r as typeof myGames[0]).gameId
                        : examMap.get((r as typeof myExams[0]).examId)?.title ?? (r as typeof myExams[0]).examId
                    const pct = Math.round((r.score / r.maxScore) * 100)
                    return (
                      <tr key={r.id} className="border-b border-white/3 hover:bg-white/3 transition-colors">
                        <td className="py-3">
                          <span
                            className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                              r._type === 'game'
                                ? 'bg-blue-500/15 text-blue-300'
                                : 'bg-purple-500/15 text-purple-300'
                            }`}
                          >
                            {r._type === 'game' ? '🎮 Game' : '📝 Exam'}
                          </span>
                        </td>
                        <td className="py-3 text-slate-300">{name}</td>
                        <td className="py-3 text-right font-bold">
                          <span className={pct >= 70 ? 'text-emerald-400' : pct >= 40 ? 'text-amber-400' : 'text-red-400'}>
                            {pct}%
                          </span>
                        </td>
                        <td className="py-3 text-right text-slate-500">
                          {new Date(r.completedAt).toLocaleDateString()}
                        </td>
                      </tr>
                    )
                  })}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  )
}
