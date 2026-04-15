import { Link } from 'react-router-dom'
import { useGames } from '@/core/data/repositories/gameRepo'
import { useCourses } from '@/core/data/repositories/courseRepo'

const typeIcons: Record<string, string> = {
  quiz: '❓',
  fill: '✏️',
  flip: '🃏',
  drag: '🖐️',
  match: '🔗',
  whack: '🔨',
}

const typeLabels: Record<string, string> = {
  quiz: 'Quiz',
  fill: 'Fill in the Blank',
  flip: 'Flip Cards',
  drag: 'Drag & Drop',
  match: 'Matching',
  whack: 'Whack-a-Mole',
}

export function GamesPage() {
  const { data: games } = useGames()
  const { data: courses } = useCourses()

  const courseMap = new Map(courses?.map((c) => [c.id, c]) ?? [])

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Games</h1>

      {!games || games.length === 0 ? (
        <p className="text-gray-400 text-sm">No games available yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {games.map((game) => {
            const course = courseMap.get(game.courseId)
            return (
              <Link
                key={game.id}
                to={`/student/games/${game.id}`}
                className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start gap-4">
                  <div className="text-3xl">{typeIcons[game.type] ?? '🎮'}</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 text-sm truncate">
                      {game.title}
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {typeLabels[game.type] ?? game.type}
                    </p>
                    {course && (
                      <div className="flex gap-1.5 mt-2">
                        <span
                          className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${
                            course.subject === 'math'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-green-100 text-green-700'
                          }`}
                        >
                          {course.subject === 'math' ? 'Math' : 'Science'}
                        </span>
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-600">
                          G{course.grade}
                        </span>
                      </div>
                    )}
                    <div className="text-xs text-gray-400 mt-2">
                      {game.questionIds.length} questions
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
