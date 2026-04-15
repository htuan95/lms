import { useParams, Link } from 'react-router-dom'
import { useExam } from '@/core/data/repositories/examRepo'
import { useQuestionsByIds } from '@/core/data/repositories/questionRepo'
import { useProgressStore } from '@/core/store/progressStore'

export function ExamResultPage() {
  const { id, resultId } = useParams<{ id: string; resultId: string }>()
  const { data: exam } = useExam(id!)
  const examResults = useProgressStore((s) => s.examResults)
  const result = examResults.find((r) => r.id === resultId)
  const { data: questions } = useQuestionsByIds(exam?.questionIds ?? [])

  if (!exam || !result)
    return <div className="text-gray-400 text-sm">Result not found.</div>

  const pct = Math.round((result.score / result.maxScore) * 100)
  const passed = pct >= exam.passingScore
  const questionMap = new Map(questions?.map((q) => [q.id, q]) ?? [])

  const startTime = new Date(result.startedAt).getTime()
  const endTime = new Date(result.completedAt).getTime()
  const durationMin = Math.round((endTime - startTime) / 60000)

  return (
    <div className="max-w-2xl mx-auto">
      <Link to="/student/exams" className="text-sm text-blue-600 hover:underline mb-4 inline-block">
        ← Back to exams
      </Link>

      {/* Result summary */}
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 text-center mb-6">
        <div className="text-5xl mb-3">{passed ? '🎉' : '💪'}</div>
        <h1 className="text-2xl font-bold text-gray-900">{exam.title}</h1>

        <div
          className={`inline-block mt-4 px-4 py-1.5 rounded-full text-sm font-bold ${
            passed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}
        >
          {passed ? 'PASSED' : 'FAILED'}
        </div>

        <div className="mt-6 grid grid-cols-3 gap-4">
          <div>
            <div className="text-3xl font-bold text-blue-600">{pct}%</div>
            <div className="text-xs text-gray-400 mt-1">Score</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-gray-800">
              {result.score}/{result.maxScore}
            </div>
            <div className="text-xs text-gray-400 mt-1">Correct</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-gray-800">{durationMin}m</div>
            <div className="text-xs text-gray-400 mt-1">Duration</div>
          </div>
        </div>

        <div className="mt-6 flex gap-3 justify-center">
          <Link
            to={`/student/exams/${exam.id}`}
            className="px-5 py-2.5 rounded-xl text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors"
          >
            Retake Exam
          </Link>
          <Link
            to="/student/exams"
            className="px-5 py-2.5 rounded-xl text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
          >
            All Exams
          </Link>
        </div>
      </div>

      {/* Detailed review */}
      <h2 className="text-lg font-bold text-gray-900 mb-4">Answer Review</h2>
      <div className="space-y-3">
        {result.answers.map((ans, i) => {
          const q = questionMap.get(ans.questionId)
          return (
            <div
              key={ans.questionId}
              className={`bg-white rounded-xl p-5 border-2 ${
                ans.correct ? 'border-green-200' : 'border-red-200'
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                    ans.correct
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">
                    {q?.prompt ?? ans.questionId}
                  </p>
                  <div className="mt-2 space-y-1 text-sm">
                    <div className={ans.correct ? 'text-green-600' : 'text-red-500'}>
                      Your answer: <strong>{ans.answer || '(no answer)'}</strong>
                    </div>
                    {!ans.correct && (
                      <div className="text-green-600">
                        Correct answer: <strong>{q?.answer}</strong>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
