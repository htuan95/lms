import { useAuthStore } from '@/core/store/authStore'
import { useProgressStore } from '@/core/store/progressStore'
import { games as seedGames, exams as seedExams } from '@/core/data/seed'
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
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        Welcome back, {user?.name}!
      </h1>

      {/* Stats cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="text-3xl font-bold text-blue-600">{myGames.length}</div>
          <div className="text-sm text-gray-500 mt-1">Games Played</div>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="text-3xl font-bold text-green-600">{myExams.length}</div>
          <div className="text-sm text-gray-500 mt-1">Exams Taken</div>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="text-3xl font-bold text-purple-600">{avgScore}%</div>
          <div className="text-sm text-gray-500 mt-1">Avg Score</div>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="text-3xl font-bold text-orange-600">
            {myGames.length + myExams.length}
          </div>
          <div className="text-sm text-gray-500 mt-1">Total Activities</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {/* Progress Chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Score Progress
          </h2>
          {allResults.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={allResults}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value) => [`${value}%`, 'Score']}
                />
                <Bar dataKey="score" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-sm py-8 text-center">
              Play games or take exams to see your progress chart.
            </p>
          )}
        </div>

        {/* Achievements */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Achievements
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {achievements.map((a) => {
              const unlocked = a.check(myGames.length, myExams.length, hasPerfect)
              return (
                <div
                  key={a.id}
                  className={`p-3 rounded-xl border text-center ${
                    unlocked
                      ? 'border-yellow-300 bg-yellow-50'
                      : 'border-gray-100 bg-gray-50 opacity-40'
                  }`}
                >
                  <div className="text-2xl">{a.icon}</div>
                  <div className="text-xs font-medium mt-1 text-gray-700">
                    {a.label}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="mt-6 bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Recent Activity
        </h2>
        {myGames.length === 0 && myExams.length === 0 ? (
          <p className="text-gray-400 text-sm">
            No activity yet. Start learning!
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-400 border-b border-gray-100">
                  <th className="pb-2 font-medium">Type</th>
                  <th className="pb-2 font-medium">Name</th>
                  <th className="pb-2 font-medium text-right">Score</th>
                  <th className="pb-2 font-medium text-right">Date</th>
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
                      <tr key={r.id} className="border-b border-gray-50">
                        <td className="py-2">
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                              r._type === 'game'
                                ? 'bg-blue-100 text-blue-700'
                                : 'bg-purple-100 text-purple-700'
                            }`}
                          >
                            {r._type === 'game' ? 'Game' : 'Exam'}
                          </span>
                        </td>
                        <td className="py-2 text-gray-700">{name}</td>
                        <td className="py-2 text-right font-medium">
                          <span className={pct >= 70 ? 'text-green-600' : pct >= 40 ? 'text-orange-500' : 'text-red-500'}>
                            {pct}%
                          </span>
                        </td>
                        <td className="py-2 text-right text-gray-400">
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
    </div>
  )
}
