import { Link } from 'react-router-dom'
import { useExams } from '@/core/data/repositories/examRepo'
import { useCourses } from '@/core/data/repositories/courseRepo'
import { useAuthStore } from '@/core/store/authStore'
import { useProgressStore } from '@/core/store/progressStore'
import { motion } from 'framer-motion'

const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } }
const fadeUp = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.4 } } }

export function ExamListPage() {
  const { data: exams } = useExams()
  const { data: courses } = useCourses()
  const user = useAuthStore((s) => s.currentUser)
  const examResults = useProgressStore((s) => s.examResults)

  const courseMap = new Map(courses?.map((c) => [c.id, c]) ?? [])

  function getBestResult(examId: string) {
    const results = examResults.filter(
      (r) => r.examId === examId && r.userId === user?.id,
    )
    if (results.length === 0) return null
    return results.reduce((best, r) =>
      r.score / r.maxScore > best.score / best.maxScore ? r : best,
    )
  }

  return (
    <div>
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl font-extrabold text-white mb-8"
      >
        📝 Exams
      </motion.h1>

      {!exams || exams.length === 0 ? (
        <p className="text-slate-500 text-sm">No exams available yet.</p>
      ) : (
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 gap-5"
        >
          {exams.map((exam) => {
            const course = courseMap.get(exam.courseId)
            const best = getBestResult(exam.id)
            const pct = best ? Math.round((best.score / best.maxScore) * 100) : null
            const passed = pct !== null && pct >= exam.passingScore

            return (
              <motion.div key={exam.id} variants={fadeUp}>
                <Link
                  to={`/student/exams/${exam.id}`}
                  className="glass-card p-5 block group"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-white text-base truncate">
                        {exam.title}
                      </h3>
                      {course && (
                        <div className="flex gap-1.5 mt-2">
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
                      <div className="text-xs text-slate-500 mt-3 flex gap-3">
                        <span>📋 {exam.questionIds.length} questions</span>
                        <span>⏱️ {exam.timeLimitMinutes} min</span>
                      </div>
                    </div>

                    {pct !== null ? (
                      <div
                        className={`text-center px-4 py-2 rounded-2xl text-xs font-bold ${
                          passed
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-red-500/15 text-red-300'
                        }`}
                      >
                        <div className="text-xl font-extrabold">{pct}%</div>
                        <div className="mt-0.5">{passed ? '✓ Passed' : '✗ Failed'}</div>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-600 font-medium px-3 py-2">
                        Not taken
                      </span>
                    )}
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
