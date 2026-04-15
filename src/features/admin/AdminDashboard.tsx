import { useCourses } from '@/core/data/repositories/courseRepo'
import { useQuestions } from '@/core/data/repositories/questionRepo'
import { useGames } from '@/core/data/repositories/gameRepo'
import { useExams } from '@/core/data/repositories/examRepo'
import { useProgressStore } from '@/core/store/progressStore'
import { users, games as seedGames, exams as seedExams } from '@/core/data/seed'

export function AdminDashboard() {
  const { data: courses } = useCourses()
  const { data: questions } = useQuestions()
  const { data: games } = useGames()
  const { data: exams } = useExams()

  const gameResults = useProgressStore((s) => s.gameResults)
  const examResults = useProgressStore((s) => s.examResults)

  const stats = [
    { label: 'Users', value: users.length, color: 'text-blue-600', icon: '👤' },
    { label: 'Courses', value: courses?.length ?? 0, color: 'text-green-600', icon: '📚' },
    { label: 'Questions', value: questions?.length ?? 0, color: 'text-orange-600', icon: '❓' },
    { label: 'Games', value: games?.length ?? 0, color: 'text-purple-600', icon: '🎮' },
    { label: 'Exams', value: exams?.length ?? 0, color: 'text-pink-600', icon: '📝' },
    { label: 'Total Results', value: gameResults.length + examResults.length, color: 'text-cyan-600', icon: '📊' },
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
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-xl p-5 shadow-sm border border-gray-100"
          >
            <div className="text-xl mb-1">{stat.icon}</div>
            <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
            <div className="text-xs text-gray-500 mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Activity log */}
      <div className="mt-6 bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Recent Activity
        </h2>
        {recentActivity.length === 0 ? (
          <p className="text-gray-400 text-sm">No activity yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-400 border-b border-gray-100">
                  <th className="pb-2 font-medium">User</th>
                  <th className="pb-2 font-medium">Type</th>
                  <th className="pb-2 font-medium">Item</th>
                  <th className="pb-2 font-medium text-right">Score</th>
                  <th className="pb-2 font-medium text-right">Date</th>
                </tr>
              </thead>
              <tbody>
                {recentActivity.map((a) => (
                  <tr key={a.id} className="border-b border-gray-50">
                    <td className="py-2.5 text-gray-700 font-medium">{a.userName}</td>
                    <td className="py-2.5">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          a.type === 'game'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-purple-100 text-purple-700'
                        }`}
                      >
                        {a.type === 'game' ? 'Game' : 'Exam'}
                      </span>
                    </td>
                    <td className="py-2.5 text-gray-600">{a.itemName}</td>
                    <td className="py-2.5 text-right font-medium">
                      {Math.round((a.score / a.maxScore) * 100)}%
                    </td>
                    <td className="py-2.5 text-right text-gray-400">
                      {new Date(a.date).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
