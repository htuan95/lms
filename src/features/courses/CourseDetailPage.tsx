import { useParams, Link } from 'react-router-dom'
import { useCourse } from '@/core/data/repositories/courseRepo'
import { useGames } from '@/core/data/repositories/gameRepo'
import { useExams } from '@/core/data/repositories/examRepo'
import { motion } from 'framer-motion'

const gameTypeLabels: Record<string, string> = {
  flip: 'Flip Cards',
  drag: 'Drag & Drop',
  quiz: 'Quiz',
  fill: 'Fill in the Blank',
  match: 'Matching',
  whack: 'Whack-a-Mole',
}

const gameTypeIcons: Record<string, string> = {
  flip: '🃏',
  drag: '🖐️',
  quiz: '❓',
  fill: '✏️',
  match: '🔗',
  whack: '🔨',
}

export function CourseDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: course, isLoading } = useCourse(id!)
  const { data: allGames } = useGames({ courseId: id })
  const { data: allExams } = useExams({ courseId: id })

  if (isLoading) return (
    <div className="flex items-center justify-center py-20">
      <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )
  if (!course) return <div className="text-slate-500 text-sm">Course not found.</div>

  return (
    <div>
      {/* Back link */}
      <Link
        to="/student/courses"
        className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors mb-6 inline-flex items-center gap-1"
      >
        ← Back to courses
      </Link>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card overflow-hidden mb-8"
      >
        <div className="relative">
          <img
            src={course.thumbnailUrl}
            alt={course.title}
            className="w-full h-56 object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-card)] via-transparent to-transparent" />
        </div>
        <div className="p-6 -mt-12 relative z-10">
          <div className="flex gap-2 mb-3">
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                course.subject === 'math'
                  ? 'bg-blue-500/20 text-blue-300'
                  : 'bg-emerald-500/20 text-emerald-300'
              }`}
            >
              {course.subject === 'math' ? '🔢 Math' : '🧪 Science'}
            </span>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white/5 text-slate-400">
              Grade {course.grade}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-white">{course.title}</h1>
          <p className="text-slate-400 mt-2 leading-relaxed">{course.description}</p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Slides */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6"
        >
          <h2 className="font-bold text-white mb-4 flex items-center gap-2">
            <span>📄</span> Slides ({course.slides.length})
          </h2>
          {course.slides.length > 0 ? (
            <>
              <ul className="space-y-2 mb-5">
                {course.slides.map((slide, i) => (
                  <li key={slide.id} className="text-sm text-slate-400 flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-white/5 text-slate-500 text-xs flex items-center justify-center font-semibold">
                      {i + 1}
                    </span>
                    <span className="capitalize">{slide.type}</span>
                  </li>
                ))}
              </ul>
              <Link
                to={`/student/courses/${course.id}/slides`}
                className="btn-primary block w-full text-center !py-2.5 text-sm"
              >
                ▶ Start Lesson
              </Link>
            </>
          ) : (
            <p className="text-sm text-slate-500">No slides yet.</p>
          )}
        </motion.div>

        {/* Games */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6"
        >
          <h2 className="font-bold text-white mb-4 flex items-center gap-2">
            <span>🎮</span> Games ({allGames?.length ?? 0})
          </h2>
          {allGames && allGames.length > 0 ? (
            <ul className="space-y-2">
              {allGames.map((game) => (
                <li key={game.id}>
                  <Link
                    to={`/student/games/${game.id}`}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-all duration-300 group"
                  >
                    <span className="text-xl group-hover:scale-110 transition-transform">
                      {gameTypeIcons[game.type] ?? '🎮'}
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-white">
                        {game.title}
                      </div>
                      <div className="text-xs text-slate-500">
                        {gameTypeLabels[game.type] ?? game.type} · {game.questionIds.length} questions
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">No games yet.</p>
          )}
        </motion.div>

        {/* Exams */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <h2 className="font-bold text-white mb-4 flex items-center gap-2">
            <span>📝</span> Exams ({allExams?.length ?? 0})
          </h2>
          {allExams && allExams.length > 0 ? (
            <ul className="space-y-2">
              {allExams.map((exam) => (
                <li key={exam.id}>
                  <Link
                    to={`/student/exams/${exam.id}`}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-all duration-300 group"
                  >
                    <span className="text-xl group-hover:scale-110 transition-transform">📝</span>
                    <div>
                      <div className="text-sm font-semibold text-white">
                        {exam.title}
                      </div>
                      <div className="text-xs text-slate-500">
                        {exam.questionIds.length} questions · {exam.timeLimitMinutes} min
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">No exams yet.</p>
          )}
        </motion.div>
      </div>
    </div>
  )
}
