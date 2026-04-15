import { useAuthStore } from '@/core/store/authStore'
import { useProgressStore } from '@/core/store/progressStore'
import { users, exams as seedExams } from '@/core/data/seed'
import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

export function ParentDashboard() {
  const parent = useAuthStore((s) => s.currentUser)
  const childIds = parent?.parentOf ?? []
  const children = users.filter((u) => childIds.includes(u.id))
  const [selectedChild, setSelectedChild] = useState(childIds[0] ?? '')

  const gameResults = useProgressStore((s) => s.gameResults)
  const examResults = useProgressStore((s) => s.examResults)

  const childGames = gameResults.filter((r) => r.userId === selectedChild)
  const childExams = examResults.filter((r) => r.userId === selectedChild)

  const childName = children.find((c) => c.id === selectedChild)?.name ?? ''

  const avgScore =
    childExams.length > 0
      ? Math.round(
          childExams.reduce((sum, r) => sum + (r.score / r.maxScore) * 100, 0) /
            childExams.length,
        )
      : 0

  // Weekly comparison
  const now = Date.now()
  const weekMs = 7 * 24 * 60 * 60 * 1000
  const thisWeek = [...childGames, ...childExams].filter(
    (r) => now - new Date(r.completedAt).getTime() < weekMs,
  )
  const lastWeek = [...childGames, ...childExams].filter((r) => {
    const diff = now - new Date(r.completedAt).getTime()
    return diff >= weekMs && diff < weekMs * 2
  })

  // Chart data
  const chartData = childExams
    .sort((a, b) => a.completedAt.localeCompare(b.completedAt))
    .slice(-7)
    .map((r, i) => ({
      name: `#${i + 1}`,
      score: Math.round((r.score / r.maxScore) * 100),
    }))

  const examMap = new Map(seedExams.map((e) => [e.id, e]))

  const stats = [
    { label: 'Games Played', value: childGames.length, icon: '🎮', gradient: 'from-blue-500 to-cyan-500' },
    { label: 'Exams Taken', value: childExams.length, icon: '📝', gradient: 'from-emerald-500 to-green-500' },
    { label: 'Avg Score', value: `${avgScore}%`, icon: '⭐', gradient: 'from-purple-500 to-pink-500' },
    { label: 'This Week', value: thisWeek.length, icon: '📅', gradient: 'from-amber-500 to-orange-500' },
  ]

  return (
    <div>
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl font-extrabold text-white mb-8"
      >
        Parent <span className="bg-gradient-to-r from-emerald-400 to-green-400 bg-clip-text text-transparent">Dashboard</span>
      </motion.h1>

      {children.length === 0 ? (
        <p className="text-slate-500">No children linked to this account.</p>
      ) : (
        <>
          {/* Child selector */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-8 flex items-center gap-3"
          >
            <span className="text-sm font-medium text-slate-400">Viewing:</span>
            <div className="flex gap-2">
              {children.map((child) => (
                <button
                  key={child.id}
                  onClick={() => setSelectedChild(child.id)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 ${
                    selectedChild === child.id
                      ? 'bg-emerald-500/20 text-emerald-300 shadow-sm shadow-emerald-500/10'
                      : 'text-slate-400 bg-white/5 hover:bg-white/8'
                  }`}
                >
                  {child.name}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-4"
          >
            {stats.map((stat) => (
              <div key={stat.label} className="glass-card p-5 group">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center text-lg mb-3 group-hover:scale-110 transition-transform`}>
                  {stat.icon}
                </div>
                <div className="text-3xl font-extrabold text-white">{stat.value}</div>
                <div className="text-sm text-slate-400 mt-1">{stat.label}</div>
              </div>
            ))}
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            {/* Weekly comparison */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="glass-card p-6"
            >
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <span className="text-xl">📊</span> Weekly Report — {childName}
              </h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">Activities this week</span>
                  <span className="font-bold text-white text-lg">{thisWeek.length}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">Activities last week</span>
                  <span className="font-bold text-white text-lg">{lastWeek.length}</span>
                </div>
                <div className="h-px bg-white/5" />
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">Trend</span>
                  <span
                    className={`font-bold text-lg ${
                      thisWeek.length > lastWeek.length
                        ? 'text-emerald-400'
                        : thisWeek.length < lastWeek.length
                          ? 'text-red-400'
                          : 'text-slate-400'
                    }`}
                  >
                    {thisWeek.length > lastWeek.length
                      ? `↑ +${thisWeek.length - lastWeek.length}`
                      : thisWeek.length < lastWeek.length
                        ? `↓ ${lastWeek.length - thisWeek.length}`
                        : '→ Same'}
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Score chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-card p-6"
            >
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <span className="text-xl">📈</span> Exam Scores
              </h2>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={chartData}>
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                    <Tooltip formatter={(v) => [`${v}%`, 'Score']} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                    <defs>
                      <linearGradient id="parentBarGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#34d399" />
                        <stop offset="100%" stopColor="#10b981" />
                      </linearGradient>
                    </defs>
                    <Bar dataKey="score" fill="url(#parentBarGrad)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-slate-500 text-sm py-8 text-center">
                  No exam data yet.
                </p>
              )}
            </motion.div>
          </div>

          {/* Exam history table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="mt-6 glass-card p-6"
          >
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <span className="text-xl">📋</span> Exam History
            </h2>
            {childExams.length === 0 ? (
              <p className="text-slate-500 text-sm">No exams taken yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-slate-500 border-b border-white/5">
                      <th className="pb-3 font-medium">Exam</th>
                      <th className="pb-3 font-medium text-right">Score</th>
                      <th className="pb-3 font-medium text-right">Result</th>
                      <th className="pb-3 font-medium text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {childExams
                      .sort((a, b) => b.completedAt.localeCompare(a.completedAt))
                      .map((r) => {
                        const exam = examMap.get(r.examId)
                        const pct = Math.round((r.score / r.maxScore) * 100)
                        const passed = exam ? pct >= exam.passingScore : pct >= 60
                        return (
                          <tr key={r.id} className="border-b border-white/3 hover:bg-white/3 transition-colors">
                            <td className="py-3 text-slate-300">
                              {exam?.title ?? r.examId}
                            </td>
                            <td className="py-3 text-right font-bold text-white">
                              {r.score}/{r.maxScore} ({pct}%)
                            </td>
                            <td className="py-3 text-right">
                              <span
                                className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                                  passed
                                    ? 'bg-emerald-500/15 text-emerald-300'
                                    : 'bg-red-500/15 text-red-300'
                                }`}
                              >
                                {passed ? '✓ Pass' : '✗ Fail'}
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
        </>
      )}
    </div>
  )
}
