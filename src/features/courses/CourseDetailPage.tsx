import { useParams, Link } from 'react-router-dom'
import { useCourse } from '@/core/data/repositories/courseRepo'
import { useGames } from '@/core/data/repositories/gameRepo'
import { useExams } from '@/core/data/repositories/examRepo'

const gameTypeLabels: Record<string, string> = {
  flip: 'Flip Cards',
  drag: 'Drag & Drop',
  quiz: 'Quiz',
  fill: 'Fill in the Blank',
  match: 'Matching',
  whack: 'Whack-a-Mole',
}

export function CourseDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: course, isLoading } = useCourse(id!)
  const { data: allGames } = useGames({ courseId: id })
  const { data: allExams } = useExams({ courseId: id })

  if (isLoading) return <div className="text-gray-400 text-sm">Loading...</div>
  if (!course) return <div className="text-gray-400 text-sm">Course not found.</div>

  return (
    <div>
      {/* Back link */}
      <Link
        to="/student/courses"
        className="text-sm text-blue-600 hover:underline mb-4 inline-block"
      >
        ← Back to courses
      </Link>

      {/* Header */}
      <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 mb-6">
        <img
          src={course.thumbnailUrl}
          alt={course.title}
          className="w-full h-48 object-cover"
        />
        <div className="p-6">
          <div className="flex gap-2 mb-3">
            <span
              className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                course.subject === 'math'
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-green-100 text-green-700'
              }`}
            >
              {course.subject === 'math' ? 'Math' : 'Science'}
            </span>
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
              Grade {course.grade}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{course.title}</h1>
          <p className="text-gray-500 mt-2">{course.description}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Slides */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-semibold text-gray-900 mb-3">
            Slides ({course.slides.length})
          </h2>
          {course.slides.length > 0 ? (
            <>
              <ul className="space-y-2 mb-4">
                {course.slides.map((slide, i) => (
                  <li key={slide.id} className="text-sm text-gray-600 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-gray-100 text-gray-500 text-xs flex items-center justify-center">
                      {i + 1}
                    </span>
                    <span className="capitalize">{slide.type}</span>
                  </li>
                ))}
              </ul>
              <Link
                to={`/student/courses/${course.id}/slides`}
                className="block w-full text-center bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                Start Lesson
              </Link>
            </>
          ) : (
            <p className="text-sm text-gray-400">No slides yet.</p>
          )}
        </div>

        {/* Games */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-semibold text-gray-900 mb-3">
            Games ({allGames?.length ?? 0})
          </h2>
          {allGames && allGames.length > 0 ? (
            <ul className="space-y-2">
              {allGames.map((game) => (
                <li key={game.id}>
                  <Link
                    to={`/student/games/${game.id}`}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <span className="text-lg">🎮</span>
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {game.title}
                      </div>
                      <div className="text-xs text-gray-500">
                        {gameTypeLabels[game.type] ?? game.type} ·{' '}
                        {game.questionIds.length} questions
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-400">No games yet.</p>
          )}
        </div>

        {/* Exams */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-semibold text-gray-900 mb-3">
            Exams ({allExams?.length ?? 0})
          </h2>
          {allExams && allExams.length > 0 ? (
            <ul className="space-y-2">
              {allExams.map((exam) => (
                <li key={exam.id}>
                  <Link
                    to={`/student/exams/${exam.id}`}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <span className="text-lg">📝</span>
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {exam.title}
                      </div>
                      <div className="text-xs text-gray-500">
                        {exam.questionIds.length} questions ·{' '}
                        {exam.timeLimitMinutes} min
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-400">No exams yet.</p>
          )}
        </div>
      </div>
    </div>
  )
}
