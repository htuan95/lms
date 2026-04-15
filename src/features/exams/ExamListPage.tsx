import { Link } from 'react-router-dom'
import { useExams } from '@/core/data/repositories/examRepo'
import { useCourses } from '@/core/data/repositories/courseRepo'
import { useAuthStore } from '@/core/store/authStore'
import { useProgressStore } from '@/core/store/progressStore'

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
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Exams</h1>

      {!exams || exams.length === 0 ? (
        <p className="text-gray-400 text-sm">No exams available yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {exams.map((exam) => {
            const course = courseMap.get(exam.courseId)
            const best = getBestResult(exam.id)
            const pct = best ? Math.round((best.score / best.maxScore) * 100) : null
            const passed = pct !== null && pct >= exam.passingScore

            return (
              <Link
                key={exam.id}
                to={`/student/exams/${exam.id}`}
                className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 text-sm truncate">
                      {exam.title}
                    </h3>
                    {course && (
                      <div className="flex gap-1.5 mt-1.5">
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
                      {exam.questionIds.length} questions · {exam.timeLimitMinutes} min
                    </div>
                  </div>

                  {pct !== null ? (
                    <div
                      className={`text-center px-3 py-1.5 rounded-lg text-xs font-bold ${
                        passed
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      <div className="text-lg">{pct}%</div>
                      <div>{passed ? 'Passed' : 'Failed'}</div>
                    </div>
                  ) : (
                    <span className="text-xs text-gray-300 font-medium px-3 py-2">
                      Not taken
                    </span>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
