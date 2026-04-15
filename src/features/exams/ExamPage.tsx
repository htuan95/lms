import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useExam } from '@/core/data/repositories/examRepo'
import { useQuestionsByIds } from '@/core/data/repositories/questionRepo'
import { useAuthStore } from '@/core/store/authStore'
import { useProgressStore } from '@/core/store/progressStore'
import type { Question } from '@/core/data/types'

export function ExamPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: exam, isLoading: le } = useExam(id!)
  const { data: questions, isLoading: lq } = useQuestionsByIds(exam?.questionIds ?? [])
  const user = useAuthStore((s) => s.currentUser)
  const addExamResult = useProgressStore((s) => s.addExamResult)

  const [started, setStarted] = useState(false)
  const [currentQ, setCurrentQ] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [flagged, setFlagged] = useState<Set<string>>(new Set())
  const [timeLeft, setTimeLeft] = useState(0)
  const [showConfirm, setShowConfirm] = useState(false)
  const startedAtRef = useRef('')

  // Timer
  useEffect(() => {
    if (!started || !exam) return
    setTimeLeft(exam.timeLimitMinutes * 60)
    startedAtRef.current = new Date().toISOString()
  }, [started, exam])

  const submitExam = useCallback(() => {
    if (!exam || !questions || !user) return
    const examAnswers = questions.map((q) => {
      const userAns = answers[q.id] ?? ''
      return {
        questionId: q.id,
        answer: userAns,
        correct: userAns.trim().toLowerCase() === q.answer.trim().toLowerCase(),
      }
    })
    const score = examAnswers.filter((a) => a.correct).length
    const resultId = `er-${Date.now()}`
    addExamResult({
      id: resultId,
      userId: user.id,
      examId: exam.id,
      score,
      maxScore: questions.length,
      answers: examAnswers,
      startedAt: startedAtRef.current,
      completedAt: new Date().toISOString(),
    })
    navigate(`/student/exams/${exam.id}/result/${resultId}`, { replace: true })
  }, [exam, questions, user, answers, addExamResult, navigate])

  // Countdown
  useEffect(() => {
    if (!started) return
    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          submitExam()
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [started, submitExam])

  if (le || lq) return <div className="text-gray-400 text-sm">Loading...</div>
  if (!exam) return <div className="text-gray-400 text-sm">Exam not found.</div>
  if (!questions || questions.length === 0)
    return <div className="text-gray-400 text-sm">No questions in this exam.</div>

  // Start screen
  if (!started) {
    return (
      <div className="max-w-md mx-auto text-center py-12">
        <div className="text-5xl mb-4">📝</div>
        <h1 className="text-xl font-bold text-gray-900 mb-2">{exam.title}</h1>
        <div className="text-sm text-gray-500 space-y-1 mb-6">
          <p>{questions.length} questions</p>
          <p>Time limit: {exam.timeLimitMinutes} minutes</p>
          <p>Passing score: {exam.passingScore}%</p>
        </div>
        <button
          onClick={() => setStarted(true)}
          className="px-6 py-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors"
        >
          Start Exam
        </button>
      </div>
    )
  }

  const q: Question = questions[currentQ]
  const mins = Math.floor(timeLeft / 60)
  const secs = timeLeft % 60
  const answeredCount = Object.keys(answers).length

  function setAnswer(qId: string, value: string) {
    setAnswers((prev) => ({ ...prev, [qId]: value }))
  }

  function toggleFlag(qId: string) {
    setFlagged((prev) => {
      const next = new Set(prev)
      if (next.has(qId)) next.delete(qId)
      else next.add(qId)
      return next
    })
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Sticky header with timer */}
      <div className="sticky top-14 z-10 bg-white border-b border-gray-200 -mx-4 px-4 py-3 mb-6">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">
            {answeredCount}/{questions.length} answered
          </span>
          <span
            className={`text-lg font-mono font-bold ${
              timeLeft <= 60 ? 'text-red-500 animate-pulse' : 'text-gray-700'
            }`}
          >
            {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
          </span>
          <button
            onClick={() => setShowConfirm(true)}
            className="px-4 py-1.5 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors"
          >
            Submit
          </button>
        </div>

        {/* Question navigation grid */}
        <div className="flex flex-wrap gap-1.5 mt-3">
          {questions.map((qq, i) => {
            const answered = !!answers[qq.id]
            const isFlagged = flagged.has(qq.id)
            const isCurrent = i === currentQ
            return (
              <button
                key={qq.id}
                onClick={() => setCurrentQ(i)}
                className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors relative ${
                  isCurrent
                    ? 'bg-blue-600 text-white'
                    : answered
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                {i + 1}
                {isFlagged && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-orange-400 rounded-full" />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Question */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-4">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm text-gray-400">
            Question {currentQ + 1} of {questions.length}
          </span>
          <button
            onClick={() => toggleFlag(q.id)}
            className={`text-xs px-2 py-1 rounded-lg transition-colors ${
              flagged.has(q.id)
                ? 'bg-orange-100 text-orange-600'
                : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
            }`}
          >
            {flagged.has(q.id) ? 'Flagged' : 'Flag for review'}
          </button>
        </div>

        {q.imageUrl && (
          <img src={q.imageUrl} alt="" className="w-full h-40 object-contain rounded-lg mb-4" />
        )}
        <p className="text-lg font-medium text-gray-900 mb-4">{q.prompt}</p>

        {/* Answer input based on type */}
        {q.type === 'multiple_choice' && q.options ? (
          <div className="space-y-2">
            {q.options.map((opt) => (
              <button
                key={opt}
                onClick={() => setAnswer(q.id, opt)}
                className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-colors ${
                  answers[q.id] === opt
                    ? 'bg-blue-50 border-blue-400 text-blue-700'
                    : 'bg-white border-gray-200 hover:border-gray-300'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        ) : (
          <input
            type="text"
            value={answers[q.id] ?? ''}
            onChange={(e) => setAnswer(q.id, e.target.value)}
            placeholder="Type your answer..."
            className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:border-blue-400 outline-none"
          />
        )}
      </div>

      {/* Prev/Next */}
      <div className="flex justify-between">
        <button
          onClick={() => setCurrentQ((i) => Math.max(0, i - 1))}
          disabled={currentQ === 0}
          className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors disabled:opacity-30"
        >
          Previous
        </button>
        <button
          onClick={() => setCurrentQ((i) => Math.min(questions.length - 1, i + 1))}
          disabled={currentQ === questions.length - 1}
          className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors disabled:opacity-30"
        >
          Next
        </button>
      </div>

      {/* Confirm dialog */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Submit Exam?</h3>
            <p className="text-sm text-gray-500 mb-1">
              Answered: {answeredCount}/{questions.length}
            </p>
            {answeredCount < questions.length && (
              <p className="text-sm text-orange-500 mb-4">
                You have {questions.length - answeredCount} unanswered question(s).
              </p>
            )}
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={submitExam}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-blue-600 text-white hover:bg-blue-700"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
