import { useAuthStore } from '@/core/store/authStore'
import { useProgressStore } from '@/core/store/progressStore'
import { users, exams as seedExams } from '@/core/data/seed'
import { useState } from 'react'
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

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        Parent Dashboard
      </h1>

      {children.length === 0 ? (
        <p className="text-gray-400">No children linked to this account.</p>
      ) : (
        <>
          {/* Child selector */}
          <div className="mb-6">
            <label className="text-sm font-medium text-gray-700 mr-2">
              Viewing:
            </label>
            <select
              value={selectedChild}
              onChange={(e) => setSelectedChild(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
            >
              {children.map((child) => (
                <option key={child.id} value={child.id}>
                  {child.name}
                </option>
              ))}
            </select>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <div className="text-3xl font-bold text-blue-600">{childGames.length}</div>
              <div className="text-sm text-gray-500 mt-1">Games Played</div>
            </div>
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <div className="text-3xl font-bold text-green-600">{childExams.length}</div>
              <div className="text-sm text-gray-500 mt-1">Exams Taken</div>
            </div>
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <div className="text-3xl font-bold text-purple-600">{avgScore}%</div>
              <div className="text-sm text-gray-500 mt-1">Avg Score</div>
            </div>
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <div className="text-3xl font-bold text-orange-600">{thisWeek.length}</div>
              <div className="text-sm text-gray-500 mt-1">This Week</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            {/* Weekly comparison */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">
                Weekly Report — {childName}
              </h2>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Activities this week</span>
                  <span className="font-medium text-gray-800">{thisWeek.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Activities last week</span>
                  <span className="font-medium text-gray-800">{lastWeek.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Trend</span>
                  <span
                    className={`font-medium ${
                      thisWeek.length > lastWeek.length
                        ? 'text-green-600'
                        : thisWeek.length < lastWeek.length
                          ? 'text-red-500'
                          : 'text-gray-500'
                    }`}
                  >
                    {thisWeek.length > lastWeek.length
                      ? `+${thisWeek.length - lastWeek.length} more`
                      : thisWeek.length < lastWeek.length
                        ? `${lastWeek.length - thisWeek.length} fewer`
                        : 'Same'}
                  </span>
                </div>
              </div>
            </div>

            {/* Score chart */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">
                Exam Scores
              </h2>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={chartData}>
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(v) => [`${v}%`, 'Score']} />
                    <Bar dataKey="score" fill="#22c55e" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-gray-400 text-sm py-8 text-center">
                  No exam data yet.
                </p>
              )}
            </div>
          </div>

          {/* Exam history table */}
          <div className="mt-6 bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Exam History
            </h2>
            {childExams.length === 0 ? (
              <p className="text-gray-400 text-sm">No exams taken yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-gray-400 border-b border-gray-100">
                      <th className="pb-2 font-medium">Exam</th>
                      <th className="pb-2 font-medium text-right">Score</th>
                      <th className="pb-2 font-medium text-right">Result</th>
                      <th className="pb-2 font-medium text-right">Date</th>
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
                          <tr key={r.id} className="border-b border-gray-50">
                            <td className="py-2.5 text-gray-700">
                              {exam?.title ?? r.examId}
                            </td>
                            <td className="py-2.5 text-right font-medium">
                              {r.score}/{r.maxScore} ({pct}%)
                            </td>
                            <td className="py-2.5 text-right">
                              <span
                                className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                                  passed
                                    ? 'bg-green-100 text-green-700'
                                    : 'bg-red-100 text-red-700'
                                }`}
                              >
                                {passed ? 'Pass' : 'Fail'}
                              </span>
                            </td>
                            <td className="py-2.5 text-right text-gray-400">
                              {new Date(r.completedAt).toLocaleDateString()}
                            </td>
                          </tr>
                        )
                      })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
