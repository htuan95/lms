import { Link } from 'react-router-dom'
import { useGames } from '@/core/data/repositories/gameRepo'
import { useCourses } from '@/core/data/repositories/courseRepo'
import { motion } from 'framer-motion'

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

const typeGradients: Record<string, string> = {
  quiz: 'from-blue-500 to-cyan-500',
  fill: 'from-amber-500 to-orange-500',
  flip: 'from-purple-500 to-pink-500',
  drag: 'from-emerald-500 to-green-500',
  match: 'from-indigo-500 to-violet-500',
  whack: 'from-rose-500 to-red-500',
}

const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } }
const fadeUp = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.4 } } }

export function GamesPage() {
  const { data: games } = useGames()
  const { data: courses } = useCourses()

  const courseMap = new Map(courses?.map((c) => [c.id, c]) ?? [])

  return (
    <div>
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl font-extrabold text-white mb-8"
      >
        🎮 Games
      </motion.h1>

      {!games || games.length === 0 ? (
        <p className="text-slate-500 text-sm">No games available yet.</p>
      ) : (
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {games.map((game) => {
            const course = courseMap.get(game.courseId)
            const gradient = typeGradients[game.type] ?? 'from-slate-500 to-slate-600'
            return (
              <motion.div key={game.id} variants={fadeUp}>
                <Link
                  to={`/student/games/${game.id}`}
                  className="glass-card p-5 block group"
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center text-2xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      {typeIcons[game.type] ?? '🎮'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-white text-sm truncate">
                        {game.title}
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {typeLabels[game.type] ?? game.type}
                      </p>
                      {course && (
                        <div className="flex gap-1.5 mt-2.5">
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                              course.subject === 'math'
                                ? 'bg-blue-500/15 text-blue-300'
                                : 'bg-emerald-500/15 text-emerald-300'
                            }`}
                          >
                            {course.subject === 'math' ? 'Math' : 'Science'}
                          </span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/5 text-slate-500">
                            G{course.grade}
                          </span>
                        </div>
                      )}
                      <div className="text-xs text-slate-500 mt-2.5">
                        {game.questionIds.length} questions
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </motion.div>
      )}
    </div>
  )
}
