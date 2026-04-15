import { useCourses } from '@/core/data/repositories/courseRepo'
import { useQuestions } from '@/core/data/repositories/questionRepo'
import { useGames } from '@/core/data/repositories/gameRepo'
import { useExams } from '@/core/data/repositories/examRepo'
import { useProgressStore } from '@/core/store/progressStore'
import { users, games as seedGames, exams as seedExams } from '@/core/data/seed'
import { motion } from 'framer-motion'

const container = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } }
const fadeUp = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } }

export function AdminDashboard() {
  const { data: courses } = useCourses()
  const { data: questions } = useQuestions()
  const { data: games } = useGames()
  const { data: exams } = useExams()

  const gameResults = useProgressStore((s) => s.gameResults)
  const examResults = useProgressStore((s) => s.examResults)

  const stats = [
    { label: 'Users', value: users.length, icon: '👤', gradient: 'from-blue-500 to-cyan-500' },
    { label: 'Courses', value: courses?.length ?? 0, icon: '📚', gradient: 'from-emerald-500 to-green-500' },
    { label: 'Questions', value: questions?.length ?? 0, icon: '❓', gradient: 'from-amber-500 to-orange-500' },
    { label: 'Games', value: games?.length ?? 0, icon: '🎮', gradient: 'from-purple-500 to-pink-500' },
    { label: 'Exams', value: exams?.length ?? 0, icon: '📝', gradient: 'from-rose-500 to-pink-500' },
    { label: 'Total Results', value: gameResults.length + examResults.length, icon: '📊', gradient: 'from-indigo-500 to-violet-500' },
  ]

  // Lookup maps
  const gameMap = new Map(seedGames.map((g) => [g.id, g]))
  const examMap = new Map(seedExams.map((e) => [e.id, e]))
  const userMap = new Map(users.map((u) => [u.id, u]))

  // Recent activity
  const recentActivity = [
    ...gameResults.map((r) => ({
      id: r.id,
      type: 'game' as const,
      userName: userMap.get(r.userId)?.name ?? r.userId,
      itemName: gameMap.get(r.gameId)?.title ?? r.gameId,
      score: r.score,
      maxScore: r.maxScore,
      date: r.completedAt,
    })),
    ...examResults.map((r) => ({
      id: r.id,
      type: 'exam' as const,
      userName: userMap.get(r.userId)?.name ?? r.userId,
      itemName: examMap.get(r.examId)?.title ?? r.examId,
      score: r.score,
      maxScore: r.maxScore,
      date: r.completedAt,
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 10)

  return (
    <div>
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl font-extrabold text-white mb-8"
      >
        Admin <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">Dashboard</span>
      </motion.h1>

      {/* Stats grid */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"
      >
        {stats.map((stat) => (
          <motion.div
            key={stat.label}
            variants={fadeUp}
            className="glass-card p-5 group"
          >
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center text-lg mb-3 group-hover:scale-110 transition-transform`}>
              {stat.icon}
            </div>
            <div className="text-2xl font-extrabold text-white">{stat.value}</div>
            <div className="text-xs text-slate-400 mt-1">{stat.label}</div>
          </motion.div>
        ))}
      </motion.div>

      {/* Activity log */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-6 glass-card p-6"
      >
        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <span className="text-xl">⏱️</span> Recent Activity
        </h2>
        {recentActivity.length === 0 ? (
          <p className="text-slate-500 text-sm">No activity yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b border-white/5">
                  <th className="pb-3 font-medium">User</th>
                  <th className="pb-3 font-medium">Type</th>
                  <th className="pb-3 font-medium">Item</th>
                  <th className="pb-3 font-medium text-right">Score</th>
                  <th className="pb-3 font-medium text-right">Date</th>
                </tr>
              </thead>
              <tbody>
                {recentActivity.map((a) => (
                  <tr key={a.id} className="border-b border-white/3 hover:bg-white/3 transition-colors">
                    <td className="py-3 text-slate-300 font-semibold">{a.userName}</td>
                    <td className="py-3">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                          a.type === 'game'
                            ? 'bg-blue-500/15 text-blue-300'
                            : 'bg-purple-500/15 text-purple-300'
                        }`}
                      >
                        {a.type === 'game' ? '🎮 Game' : '📝 Exam'}
                      </span>
                    </td>
                    <td className="py-3 text-slate-400">{a.itemName}</td>
                    <td className="py-3 text-right font-bold text-white">
                      {Math.round((a.score / a.maxScore) * 100)}%
                    </td>
                    <td className="py-3 text-right text-slate-500">
                      {new Date(a.date).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  )
}
